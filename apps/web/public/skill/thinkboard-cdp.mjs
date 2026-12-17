#!/usr/bin/env node
/**
 * ThinkBoard WebMCP CDP CLI (Zero-Dependency, Node.js 22+)
 *
 * Connects to an open ThinkBoard tab via Chrome DevTools Protocol (CDP)
 * and invokes ThinkBoard's WebMCP tools (`window.thinkboardWebMCP`).
 *
 * Usage:
 *   node thinkboard-cdp.mjs status
 *   node thinkboard-cdp.mjs list
 *   node thinkboard-cdp.mjs call get_board_outline
 *   node thinkboard-cdp.mjs call add_thought '{"title":"Idea","bullets":["A","B"]}'
 *   cat batch.json | node thinkboard-cdp.mjs call batch_apply --stdin
 *   node thinkboard-cdp.mjs screenshot ./board.png
 *
 * Environment / Flags:
 *   THINKBOARD_CDP_URL / --cdp <url>   Default: http://127.0.0.1:9222
 *   --match <substring>                Match tab URL/title (default: thinkboard)
 */
import fs from 'node:fs';

function parseArgs(argv) {
  const flags = {
    cdp: process.env.THINKBOARD_CDP_URL || 'http://127.0.0.1:9222',
    match: process.env.THINKBOARD_TAB_MATCH || 'thinkboard',
    stdin: false,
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

async function findThinkBoardTarget(cdpBase, matchHint) {
  const listUrl = `${cdpBase.replace(/\/$/, '')}/json/list`;
  let res;
  try {
    res = await fetch(listUrl);
  } catch (err) {
    throw new Error(
      `Cannot reach Chrome CDP at ${listUrl}. Start Chrome with --remote-debugging-port=9222 and open ThinkBoard first. (${err.message})`
    );
  }
  if (!res.ok) {
    throw new Error(`CDP ${listUrl} returned HTTP ${res.status}`);
  }
  const targets = await res.json();
  const pages = targets.filter(
    t => t.type === 'page' && t.webSocketDebuggerUrl
  );
  const hint = matchHint.toLowerCase();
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
      `No open browser tab found at ${cdpBase}. Open https://thinkboard-e2p.pages.dev in Chrome first.`
    );
  }
  return matched;
}

class CdpSession {
  constructor(wsUrl) {
    this.wsUrl = wsUrl;
    this.nextId = 1;
    this.pending = new Map();
  }

  connect() {
    return new Promise((resolve, reject) => {
      if (typeof WebSocket === 'undefined') {
        reject(new Error('Node.js 22+ with global WebSocket is required.'));
        return;
      }
      const ws = new WebSocket(this.wsUrl);
      this.ws = ws;
      ws.addEventListener('open', () => resolve());
      ws.addEventListener('error', err =>
        reject(new Error(`CDP WebSocket error: ${err.message || err}`))
      );
      ws.addEventListener('message', ev => {
        const msg = JSON.parse(String(ev.data));
        if (msg.id && this.pending.has(msg.id)) {
          const { resolve: res, reject: rej } = this.pending.get(msg.id);
          this.pending.delete(msg.id);
          if (msg.error) rej(new Error(msg.error.message || JSON.stringify(msg.error)));
          else res(msg.result);
        }
      });
    });
  }

  send(method, params = {}) {
    return new Promise((resolve, reject) => {
      const id = this.nextId++;
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }

  async evalJson(expression) {
    const res = await this.send('Runtime.evaluate', {
      expression,
      awaitPromise: true,
      returnByValue: true,
    });
    if (res.exceptionDetails) {
      const desc =
        res.exceptionDetails.exception?.description ||
        res.exceptionDetails.text ||
        'Evaluation failed';
      throw new Error(desc);
    }
    return res.result?.value;
  }

  close() {
    try {
      this.ws?.close();
    } catch {
      // ignore
    }
  }
}

async function main() {
  const { flags, positional } = parseArgs(process.argv.slice(2));
  const [cmd, arg1, arg2] = positional;

  if (!cmd || cmd === '-h' || cmd === '--help') {
    console.log(`ThinkBoard WebMCP CDP CLI
Usage:
  node thinkboard-cdp.mjs status
  node thinkboard-cdp.mjs list
  node thinkboard-cdp.mjs call <toolName> ['<jsonArgs>']
  node thinkboard-cdp.mjs call <toolName> --stdin
  node thinkboard-cdp.mjs screenshot [output.png]

Options:
  --cdp <url>       Chrome CDP URL (default: http://127.0.0.1:9222)
  --match <text>    Tab URL/title match hint (default: thinkboard)`);
    process.exit(0);
  }

  const target = await findThinkBoardTarget(flags.cdp, flags.match);
  const cdp = new CdpSession(target.webSocketDebuggerUrl);
  await cdp.connect();

  try {
    if (cmd === 'screenshot') {
      const outPath = arg1 || 'thinkboard-screenshot.png';
      const shot = await cdp.send('Page.captureScreenshot', { format: 'png' });
      fs.writeFileSync(outPath, Buffer.from(shot.data, 'base64'));
      console.log(JSON.stringify({ ok: true, path: outPath, tab: target.url }));
      return;
    }

    const ready = await cdp.evalJson(`Boolean(window.thinkboardWebMCP)`);
    if (!ready) {
      throw new Error(
        `Tab "${target.title}" (${target.url}) does not expose window.thinkboardWebMCP. Make sure ThinkBoard has finished loading.`
      );
    }

    if (cmd === 'status') {
      const status = await cdp.evalJson(`window.thinkboardWebMCP.status()`);
      console.log(JSON.stringify({ tab: target.url, ...status }, null, 2));
      return;
    }

    if (cmd === 'list') {
      const tools = await cdp.evalJson(`window.thinkboardWebMCP.listTools()`);
      console.log(JSON.stringify(tools, null, 2));
      return;
    }

    if (cmd === 'call') {
      if (!arg1) throw new Error('Missing <toolName>. Example: call get_board_outline');
      let rawArgs = arg2;
      if (flags.stdin) {
        rawArgs = await readStdin();
      }
      const parsedArgs = rawArgs ? JSON.parse(rawArgs) : {};
      const expr = `window.thinkboardWebMCP.callTool(${JSON.stringify(arg1)}, ${JSON.stringify(parsedArgs)})`;
      const response = await cdp.evalJson(expr);
      console.log(JSON.stringify(response, null, 2));
      if (!response?.ok) process.exitCode = 1;
      return;
    }

    throw new Error(`Unknown command "${cmd}". Use status | list | call | screenshot.`);
  } finally {
    cdp.close();
  }
}

main().catch(err => {
  console.error(JSON.stringify({ ok: false, error: err.message }, null, 2));
  process.exit(1);
});
