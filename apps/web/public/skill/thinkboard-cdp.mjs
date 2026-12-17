#!/usr/bin/env node
/**
 * ThinkBoard WebMCP CDP CLI v2 (Zero-Dependency, Node.js 22+)
 *
 * Uses a lightweight persistent local daemon so Chrome's "Allow remote debugging?"
 * prompt (Chrome 144+ `chrome://inspect/#remote-debugging`) is shown ONLY ONCE
 * per session instead of on every CLI invocation.
 *
 * Automatically supports BOTH:
 *   1. Your daily Chrome with `chrome://inspect/#remote-debugging` enabled
 *      (auto-reads `DevToolsActivePort` — no Chrome restart needed!)
 *   2. Chrome launched with `--remote-debugging-port=9222`
 *
 * Usage:
 *   node thinkboard-cdp.mjs status
 *   node thinkboard-cdp.mjs list
 *   node thinkboard-cdp.mjs call get_board_outline
 *   node thinkboard-cdp.mjs call add_thought '{"title":"Idea","bullets":["A","B"]}'
 *   cat batch.json | node thinkboard-cdp.mjs call batch_apply --stdin
 *   node thinkboard-cdp.mjs screenshot ./board.png
 *   node thinkboard-cdp.mjs disconnect
 *
 * Options:
 *   --cdp <url>        Explicit Chrome CDP HTTP/WS URL (optional; auto-detects if omitted)
 *   --match <text>     Tab URL/title match hint (default: thinkboard)
 *   --stdin            Read JSON arguments for `call` from stdin
 *   --no-daemon        Run one-shot direct connection without background daemon
 */
import { spawn } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SCRIPT_PATH = fileURLToPath(import.meta.url);
const STATE_FILE = path.join(os.tmpdir(), 'thinkboard-cdp-daemon.json');
const IDLE_TTL_MS = 30 * 60 * 1000; // Auto-exit daemon after 30m idle
const APPROVAL_TIMEOUT_MS = 60_000; // Wait up to 60s for user to click "Allow" on first connect

function parseArgs(argv) {
  const flags = {
    cdp: process.env.THINKBOARD_CDP_URL || '',
    match: process.env.THINKBOARD_TAB_MATCH || 'thinkboard',
    stdin: false,
    noDaemon: false,
  };
  const positional = [];
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--cdp' && argv[i + 1]) {
      flags.cdp = argv[++i];
    } else if (a === '--match' && argv[i + 1]) {
      flags.match = argv[++i];
    } else if (a === '--stdin') {
      flags.stdin = true;
    } else if (a === '--no-daemon') {
      flags.noDaemon = true;
    } else {
      positional.push(a);
    }
  }
  return { flags, positional };
}

async function readStdin() {
  const chunks = [];
  for await (const chunk of process.stdin) chunks.push(chunk);
  return Buffer.concat(chunks).toString('utf8').trim();
}

function getDevToolsActivePortCandidates() {
  const home = os.homedir();
  const candidates = [];
  if (process.platform === 'darwin') {
    const base = path.join(home, 'Library', 'Application Support');
    candidates.push(
      path.join(base, 'Google', 'Chrome', 'DevToolsActivePort'),
      path.join(base, 'Google', 'Chrome Canary', 'DevToolsActivePort'),
      path.join(base, 'Google', 'Chrome Beta', 'DevToolsActivePort'),
      path.join(base, 'Chromium', 'DevToolsActivePort'),
      path.join(base, 'Microsoft Edge', 'DevToolsActivePort'),
      path.join(base, 'BraveSoftware', 'Brave-Browser', 'DevToolsActivePort'),
      path.join(base, 'Arc', 'User Data', 'DevToolsActivePort')
    );
  } else if (process.platform === 'win32') {
    const local = process.env.LOCALAPPDATA || path.join(home, 'AppData', 'Local');
    candidates.push(
      path.join(local, 'Google', 'Chrome', 'User Data', 'DevToolsActivePort'),
      path.join(local, 'Google', 'Chrome SxS', 'User Data', 'DevToolsActivePort'),
      path.join(local, 'Microsoft', 'Edge', 'User Data', 'DevToolsActivePort'),
      path.join(local, 'Chromium', 'User Data', 'DevToolsActivePort')
    );
  } else {
    const cfg = process.env.XDG_CONFIG_HOME || path.join(home, '.config');
    candidates.push(
      path.join(cfg, 'google-chrome', 'DevToolsActivePort'),
      path.join(cfg, 'google-chrome-beta', 'DevToolsActivePort'),
      path.join(cfg, 'chromium', 'DevToolsActivePort'),
      path.join(cfg, 'microsoft-edge', 'DevToolsActivePort'),
      path.join(cfg, 'BraveSoftware', 'Brave-Browser', 'DevToolsActivePort')
    );
  }
  return candidates;
}

function readDevToolsActivePortFile() {
  for (const filePath of getDevToolsActivePortCandidates()) {
    try {
      if (!fs.existsSync(filePath)) continue;
      const lines = fs
        .readFileSync(filePath, 'utf8')
        .split(/\r?\n/)
        .map(s => s.trim())
        .filter(Boolean);
      if (lines.length >= 2 && /^\d+$/.test(lines[0]) && lines[1].startsWith('/')) {
        return `ws://127.0.0.1:${lines[0]}${lines[1]}`;
      }
    } catch {
      // ignore unreadable file
    }
  }
  return null;
}

async function resolveBrowserWsUrl(explicitCdp) {
  if (explicitCdp && (explicitCdp.startsWith('ws://') || explicitCdp.startsWith('wss://'))) {
    return explicitCdp;
  }

  const httpCandidates = explicitCdp
    ? [explicitCdp]
    : ['http://127.0.0.1:9222'];

  for (const base of httpCandidates) {
    try {
      const res = await fetch(`${base.replace(/\/$/, '')}/json/version`, {
        signal: AbortSignal.timeout(1500),
      });
      if (res.ok) {
        const info = await res.json();
        if (info?.webSocketDebuggerUrl) {
          return info.webSocketDebuggerUrl;
        }
      }
    } catch {
      // fall through
    }
  }

  if (!explicitCdp) {
    const fromActivePort = readDevToolsActivePortFile();
    if (fromActivePort) return fromActivePort;
  }

  throw new Error(
    explicitCdp
      ? `Cannot reach Chrome CDP at ${explicitCdp}. Make sure Chrome is running with remote debugging enabled.`
      : 'Cannot find an active Chrome remote debugging endpoint. Either enable chrome://inspect/#remote-debugging in your browser, or start Chrome with --remote-debugging-port=9222.'
  );
}

/**
 * Single persistent Browser-level CDP WebSocket client.
 * Attaches to the ThinkBoard page target with `flatten: true`, so Chrome asks
 * "Allow remote debugging?" at most ONCE for the entire session.
 */
class BrowserCdpClient {
  constructor(wsUrl) {
    this.wsUrl = wsUrl;
    this.nextId = 1;
    this.pending = new Map();
    this.sessions = new Map(); // targetId -> sessionId
    this.closed = false;
    this.onCloseCallbacks = [];
  }

  connect(timeoutMs = APPROVAL_TIMEOUT_MS) {
    return new Promise((resolve, reject) => {
      if (typeof WebSocket === 'undefined') {
        reject(new Error('Node.js 22+ with global WebSocket is required.'));
        return;
      }
      const ws = new WebSocket(this.wsUrl);
      this.ws = ws;
      let settled = false;

      const timer = setTimeout(() => {
        if (!settled) {
          settled = true;
          try {
            ws.close();
          } catch {
            // ignore
          }
          reject(
            new Error(
              'Timed out waiting for Chrome CDP approval. Click "Allow" on Chrome\'s remote debugging prompt and retry.'
            )
          );
        }
      }, timeoutMs);

      ws.addEventListener('open', () => {
        if (!settled) {
          settled = true;
          clearTimeout(timer);
          resolve();
        }
      });

      ws.addEventListener('error', err => {
        if (!settled) {
          settled = true;
          clearTimeout(timer);
          reject(new Error(`CDP WebSocket error: ${err.message || 'connection refused'}`));
        }
      });

      ws.addEventListener('close', () => {
        this.closed = true;
        clearTimeout(timer);
        for (const [, { reject: rej }] of this.pending) {
          rej(new Error('CDP WebSocket closed by browser'));
        }
        this.pending.clear();
        this.sessions.clear();
        for (const cb of this.onCloseCallbacks) cb();
      });

      ws.addEventListener('message', ev => {
        const msg = JSON.parse(String(ev.data));
        if (msg.method === 'Target.detachedFromTarget' && msg.params?.sessionId) {
          for (const [tid, sid] of this.sessions) {
            if (sid === msg.params.sessionId) this.sessions.delete(tid);
          }
          return;
        }
        if (msg.id && this.pending.has(msg.id)) {
          const { resolve: res, reject: rej } = this.pending.get(msg.id);
          this.pending.delete(msg.id);
          if (msg.error) {
            rej(new Error(msg.error.message || JSON.stringify(msg.error)));
          } else {
            res(msg.result);
          }
        }
      });
    });
  }

  send(method, params = {}, sessionId, timeoutMs = APPROVAL_TIMEOUT_MS) {
    if (this.closed) {
      return Promise.reject(new Error('CDP connection is closed'));
    }
    return new Promise((resolve, reject) => {
      const id = this.nextId++;
      const timer = setTimeout(() => {
        if (this.pending.has(id)) {
          this.pending.delete(id);
          reject(new Error(`CDP command "${method}" timed out`));
        }
      }, timeoutMs);
      this.pending.set(id, {
        resolve: val => {
          clearTimeout(timer);
          resolve(val);
        },
        reject: err => {
          clearTimeout(timer);
          reject(err);
        },
      });
      const payload = sessionId ? { id, method, params, sessionId } : { id, method, params };
      this.ws.send(JSON.stringify(payload));
    });
  }

  async findThinkBoardTarget(matchHint) {
    const { targetInfos } = await this.send('Target.getTargets');
    const pages = (targetInfos || []).filter(t => t.type === 'page');
    const hint = (matchHint || 'thinkboard').toLowerCase();
    const matched =
      pages.find(
        t =>
          (t.url || '').toLowerCase().includes(hint) ||
          (t.title || '').toLowerCase().includes(hint)
      ) ||
      pages.find(t => (t.url || '').includes('localhost:5180')) ||
      pages[0];

    if (!matched) {
      throw new Error(
        'No open browser tab found. Open https://thinkboard-e2p.pages.dev in Chrome first.'
      );
    }
    return matched;
  }

  async ensureSession(targetId) {
    const existing = this.sessions.get(targetId);
    if (existing) return existing;
    const { sessionId } = await this.send('Target.attachToTarget', {
      targetId,
      flatten: true,
    });
    this.sessions.set(targetId, sessionId);
    return sessionId;
  }

  async evalInTab(matchHint, expression) {
    const target = await this.findThinkBoardTarget(matchHint);
    let sessionId = await this.ensureSession(target.targetId);
    let res;
    try {
      res = await this.send(
        'Runtime.evaluate',
        { expression, awaitPromise: true, returnByValue: true },
        sessionId
      );
    } catch {
      // Session might have become stale after reload; re-attach once
      this.sessions.delete(target.targetId);
      sessionId = await this.ensureSession(target.targetId);
      res = await this.send(
        'Runtime.evaluate',
        { expression, awaitPromise: true, returnByValue: true },
        sessionId
      );
    }
    if (res.exceptionDetails) {
      const desc =
        res.exceptionDetails.exception?.description ||
        res.exceptionDetails.text ||
        'Evaluation failed';
      throw new Error(desc);
    }
    return { target, value: res.result?.value };
  }

  async captureScreenshot(matchHint) {
    const target = await this.findThinkBoardTarget(matchHint);
    const sessionId = await this.ensureSession(target.targetId);
    const shot = await this.send(
      'Page.captureScreenshot',
      { format: 'png' },
      sessionId
    );
    return { target, data: shot.data };
  }

  close() {
    this.closed = true;
    try {
      this.ws?.close();
    } catch {
      // ignore
    }
  }
}

async function executeRequest(client, req) {
  const { cmd, match, tool, args, outPath } = req;

  if (cmd === 'screenshot') {
    const { target, data } = await client.captureScreenshot(match);
    const dest = outPath || 'thinkboard-screenshot.png';
    fs.writeFileSync(dest, Buffer.from(data, 'base64'));
    return { ok: true, path: dest, tab: target.url };
  }

  const { target, value: ready } = await client.evalInTab(
    match,
    'Boolean(window.thinkboardWebMCP)'
  );
  if (!ready) {
    throw new Error(
      `Tab "${target.title}" (${target.url}) does not expose window.thinkboardWebMCP. Make sure ThinkBoard has finished loading.`
    );
  }

  if (cmd === 'status') {
    const { value } = await client.evalInTab(match, 'window.thinkboardWebMCP.status()');
    return { tab: target.url, ...value };
  }

  if (cmd === 'list') {
    const { value } = await client.evalInTab(match, 'window.thinkboardWebMCP.listTools()');
    return value;
  }

  if (cmd === 'call') {
    if (!tool) throw new Error('Missing <toolName>. Example: call get_board_outline');
    const expr = `window.thinkboardWebMCP.callTool(${JSON.stringify(tool)}, ${JSON.stringify(args ?? {})})`;
    const { value } = await client.evalInTab(match, expr);
    return value;
  }

  throw new Error(`Unknown command "${cmd}". Use status | list | call | screenshot | disconnect.`);
}

// ---------------------------------------------------------------------------
// Persistent Local Daemon (keeps ONE browser WebSocket open across CLI calls)
// ---------------------------------------------------------------------------
function readDaemonState() {
  try {
    if (!fs.existsSync(STATE_FILE)) return null;
    return JSON.parse(fs.readFileSync(STATE_FILE, 'utf8'));
  } catch {
    return null;
  }
}

function removeDaemonState(expectedPid) {
  try {
    const cur = readDaemonState();
    if (!cur || (expectedPid && cur.pid !== expectedPid)) return;
    fs.unlinkSync(STATE_FILE);
  } catch {
    // ignore
  }
}

async function runDaemonProcess(explicitCdp) {
  const browserWsUrl = await resolveBrowserWsUrl(explicitCdp);
  const client = new BrowserCdpClient(browserWsUrl);
  await client.connect();
  // Trigger initial Target.getTargets right away so any browser approval prompt resolves once up front
  await client.send('Target.getTargets');

  const token = crypto.randomBytes(24).toString('hex');
  let idleTimer = null;

  const shutdown = () => {
    clearTimeout(idleTimer);
    removeDaemonState(process.pid);
    client.close();
    server.close(() => process.exit(0));
    setTimeout(() => process.exit(0), 300).unref();
  };

  const bumpIdle = () => {
    clearTimeout(idleTimer);
    idleTimer = setTimeout(shutdown, IDLE_TTL_MS);
  };
  bumpIdle();

  client.onCloseCallbacks.push(shutdown);

  const server = http.createServer(async (req, res) => {
    bumpIdle();
    if (req.headers['x-tb-token'] !== token) {
      res.writeHead(403, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ ok: false, error: 'Unauthorized' }));
      return;
    }

    if (req.method === 'GET' && req.url === '/health') {
      res.writeHead(200, { 'content-type': 'application/json' });
      res.end(
        JSON.stringify({
          ok: !client.closed,
          pid: process.pid,
          browserWsUrl,
          cdpKey: explicitCdp || 'auto',
          attachedSessions: client.sessions.size,
        })
      );
      return;
    }

    if (req.method === 'POST' && req.url === '/shutdown') {
      res.writeHead(200, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ ok: true, disconnected: true }));
      setImmediate(shutdown);
      return;
    }

    if (req.method === 'POST' && req.url === '/exec') {
      const chunks = [];
      for await (const c of req) chunks.push(c);
      try {
        const body = JSON.parse(Buffer.concat(chunks).toString('utf8'));
        const result = await executeRequest(client, body);
        res.writeHead(200, { 'content-type': 'application/json' });
        res.end(JSON.stringify({ ok: true, data: result }));
      } catch (err) {
        res.writeHead(200, { 'content-type': 'application/json' });
        res.end(
          JSON.stringify({
            ok: false,
            error: err instanceof Error ? err.message : String(err),
          })
        );
      }
      return;
    }

    res.writeHead(404);
    res.end();
  });

  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', resolve);
  });

  const addr = server.address();
  const state = {
    pid: process.pid,
    port: addr.port,
    token,
    cdpKey: explicitCdp || 'auto',
    browserWsUrl,
    startedAt: new Date().toISOString(),
  };
  fs.writeFileSync(STATE_FILE, JSON.stringify(state, null, 2), { mode: 0o600 });
}

async function probeDaemon(state) {
  if (!state?.port || !state?.token) return null;
  try {
    const res = await fetch(`http://127.0.0.1:${state.port}/health`, {
      headers: { 'x-tb-token': state.token },
      signal: AbortSignal.timeout(1000),
    });
    if (!res.ok) return null;
    const info = await res.json();
    return info?.ok ? info : null;
  } catch {
    return null;
  }
}

async function stopExistingDaemon() {
  const state = readDaemonState();
  if (!state) return false;
  try {
    await fetch(`http://127.0.0.1:${state.port}/shutdown`, {
      method: 'POST',
      headers: { 'x-tb-token': state.token },
      signal: AbortSignal.timeout(1000),
    });
  } catch {
    try {
      process.kill(state.pid, 'SIGTERM');
    } catch {
      // ignore
    }
  }
  removeDaemonState(state.pid);
  return true;
}

async function ensureDaemon(explicitCdp) {
  const desiredKey = explicitCdp || 'auto';
  const existing = readDaemonState();
  if (existing) {
    const health = await probeDaemon(existing);
    if (health && health.cdpKey === desiredKey) {
      return existing;
    }
    await stopExistingDaemon();
  }

  const errLogPath = path.join(os.tmpdir(), `thinkboard-cdp-daemon-${process.pid}.err`);
  const errFd = fs.openSync(errLogPath, 'w');
  const spawnArgs = [SCRIPT_PATH, '_daemon'];
  if (explicitCdp) spawnArgs.push('--cdp', explicitCdp);

  const child = spawn(process.execPath, spawnArgs, {
    detached: true,
    stdio: ['ignore', 'ignore', errFd],
  });
  child.unref();
  fs.closeSync(errFd);

  const deadline = Date.now() + APPROVAL_TIMEOUT_MS + 2000;
  while (Date.now() < deadline) {
    await new Promise(r => setTimeout(r, 120));
    const st = readDaemonState();
    if (st && st.pid === child.pid) {
      const health = await probeDaemon(st);
      if (health) {
        try {
          fs.unlinkSync(errLogPath);
        } catch {
          // ignore
        }
        return st;
      }
    }
    // Check if child exited early with an error
    let alive = true;
    try {
      process.kill(child.pid, 0);
    } catch {
      alive = false;
    }
    if (!alive) {
      let detail = '';
      try {
        detail = fs.readFileSync(errLogPath, 'utf8').trim();
        fs.unlinkSync(errLogPath);
      } catch {
        // ignore
      }
      throw new Error(detail || 'Failed to start ThinkBoard CDP session daemon.');
    }
  }
  throw new Error('Timed out waiting for ThinkBoard CDP daemon to connect to Chrome.');
}

async function main() {
  const { flags, positional } = parseArgs(process.argv.slice(2));
  const [cmd, arg1, arg2] = positional;

  if (cmd === '_daemon') {
    try {
      await runDaemonProcess(flags.cdp);
    } catch (err) {
      console.error(err instanceof Error ? err.message : String(err));
      process.exit(1);
    }
    return;
  }

  if (!cmd || cmd === '-h' || cmd === '--help') {
    console.log(`ThinkBoard WebMCP CDP CLI v2 (Persistent Session Daemon)
Usage:
  node thinkboard-cdp.mjs status
  node thinkboard-cdp.mjs list
  node thinkboard-cdp.mjs call <toolName> ['<jsonArgs>']
  node thinkboard-cdp.mjs call <toolName> --stdin
  node thinkboard-cdp.mjs screenshot [output.png]
  node thinkboard-cdp.mjs disconnect

Options:
  --cdp <url>       Chrome CDP HTTP/WS URL (optional; auto-detects chrome://inspect/#remote-debugging)
  --match <text>    Tab URL/title match hint (default: thinkboard)
  --no-daemon       One-shot direct connection without persistent daemon`);
    process.exit(0);
  }

  if (cmd === 'disconnect') {
    const stopped = await stopExistingDaemon();
    console.log(JSON.stringify({ ok: true, disconnected: stopped }, null, 2));
    return;
  }

  let parsedArgs = {};
  if (cmd === 'call') {
    let rawArgs = arg2;
    if (flags.stdin) rawArgs = await readStdin();
    if (rawArgs) parsedArgs = JSON.parse(rawArgs);
  }

  const reqBody = {
    cmd,
    match: flags.match,
    tool: cmd === 'call' ? arg1 : undefined,
    args: parsedArgs,
    outPath: cmd === 'screenshot' ? arg1 : undefined,
  };

  if (flags.noDaemon) {
    const browserWsUrl = await resolveBrowserWsUrl(flags.cdp);
    const client = new BrowserCdpClient(browserWsUrl);
    await client.connect();
    try {
      const result = await executeRequest(client, reqBody);
      console.log(JSON.stringify(result, null, 2));
      if (cmd === 'call' && !result?.ok) process.exitCode = 1;
    } finally {
      client.close();
    }
    return;
  }

  const state = await ensureDaemon(flags.cdp);
  const res = await fetch(`http://127.0.0.1:${state.port}/exec`, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-tb-token': state.token,
    },
    body: JSON.stringify(reqBody),
  });
  const payload = await res.json();
  if (!payload.ok) {
    throw new Error(payload.error || 'Daemon execution failed');
  }

  const result = payload.data;
  if (cmd === 'status' && result && typeof result === 'object') {
    result.daemonPid = state.pid;
    result.sessionReused = true;
  }
  console.log(JSON.stringify(result, null, 2));
  if (cmd === 'call' && !result?.ok) process.exitCode = 1;
}

main().catch(err => {
  console.error(JSON.stringify({ ok: false, error: err.message }, null, 2));
  process.exit(1);
});
