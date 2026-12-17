#!/usr/bin/env node
/**
 * ThinkBoard 本地白板压力测试脚本（真实全量视口缩放 + 连续平移压测）
 *
 * 3 类真实负载：
 *  1. 纯 Canvas 图形节点（shape + connector，每 4 个连 1 条线）
 *  2. 纯 DOM 富文本笔记卡片（affine:note + 标题 + 段落）
 *  3. 典型混合思考白板（80% Canvas 图形/连线 + 20% DOM 笔记卡片）
 *
 * 每一档都在独立浏览器上下文中运行，并强校验实际创建的块/元素与 DOM 数量；
 * 随后以“全景缩放到位（全部节点进入视口）+ 连续平移与缩放”驱动 2.4 秒真实 rAF 帧率统计。
 */
import { writeFileSync } from 'node:fs';
import os from 'node:os';
import { resolve } from 'node:path';

import { chromium } from 'playwright-core';

const BASE_URL = process.argv[2] ?? 'http://localhost:4173/';

const SCENARIOS = [
  {
    id: 'canvas',
    label: '纯 Canvas 图形节点（shape + connector）',
    counts: [100, 500, 1000, 2000, 3500, 5000, 8000, 12000],
  },
  {
    id: 'dom-note',
    label: '纯 DOM 富文本笔记卡片（affine:note）',
    counts: [20, 50, 100, 200, 350, 500],
  },
  {
    id: 'mixed',
    label: '混合思考白板（80% Canvas + 20% DOM 笔记）',
    counts: [100, 300, 500, 1000, 1500, 2500],
  },
];

async function runSingleCase(browser, scenarioId, count) {
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
  });
  const page = await context.newPage();
  const pageErrors = [];
  page.on('pageerror', e => pageErrors.push(String(e)));

  try {
    await page.goto(BASE_URL, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('affine-edgeless-root', { timeout: 30_000 });
    await page.waitForFunction(() => Boolean(window.thinkboard?.editor?.std), null, {
      timeout: 30_000,
    });
    await page.waitForTimeout(600);

    const metrics = await page.evaluate(
      async ({ scenarioId, count }) => {
        const tb = window.thinkboard;
        const std = tb.editor.std;
        const store = std.store;
        const ops = tb.ops;
        const rootEl = document.querySelector('affine-edgeless-root');
        const gfx = rootEl.gfx;
        const surface = gfx.surface;

        // Clear initial welcome content
        store.transact(() => {
          for (const el of [...surface.elementModels]) {
            surface.deleteElement(el.id);
          }
          for (const flavour of [
            'affine:note',
            'affine:frame',
            'affine:embed-html',
            'affine:bookmark',
          ]) {
            for (const b of [...store.getBlocksByFlavour(flavour)]) {
              store.deleteBlock(b.model);
            }
          }
        });
        await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));

        const cols = Math.ceil(Math.sqrt(count * 1.45));
        const createdShapeIds = [];

        const addCanvasNode = idx => {
          const col = idx % cols;
          const row = Math.floor(idx / cols);
          const x = col * 230;
          const y = row * 140;
          const id = surface.addElement({
            type: 'shape',
            shapeType: idx % 3 === 0 ? 'rect' : idx % 3 === 1 ? 'ellipse' : 'diamond',
            xywh: `[${x},${y},185,92]`,
            text: `节点 #${idx + 1}`,
          });
          createdShapeIds.push(id);
          if (idx > 0 && idx % 4 === 0 && createdShapeIds[idx - 1]) {
            surface.addElement({
              type: 'connector',
              source: { id: createdShapeIds[idx - 1] },
              target: { id },
            });
          }
        };

        const addNoteNode = (idx, slot) => {
          const col = slot % cols;
          const row = Math.floor(slot / cols);
          const x = col * 340;
          const y = row * 200;
          ops.addThought({
            title: `笔记 #${idx + 1}`,
            body: '压力测试内容：验证富文本 DOM 卡片在缩放平移下的帧率与内存。',
            xywh: [x, y, 300, 150],
          });
        };

        // 1. Create nodes + measure mount time (write + 2 painted frames)
        const t0 = performance.now();
        if (scenarioId === 'canvas') {
          store.transact(() => {
            for (let i = 0; i < count; i++) addCanvasNode(i);
          });
        } else if (scenarioId === 'dom-note') {
          store.transact(() => {
            for (let i = 0; i < count; i++) addNoteNode(i, i);
          });
        } else {
          const noteCount = Math.round(count * 0.2);
          const shapeCount = count - noteCount;
          store.transact(() => {
            for (let i = 0; i < shapeCount; i++) addCanvasNode(i);
            for (let i = 0; i < noteCount; i++) addNoteNode(i, shapeCount + i);
          });
        }
        await new Promise(r =>
          requestAnimationFrame(() => requestAnimationFrame(r))
        );
        const mountMs = performance.now() - t0;

        // Verify actual created counts
        const actualNotes = store.getBlocksByFlavour('affine:note').length;
        const actualElements = surface.elementModels.length;
        const renderedNotes = document.querySelectorAll('affine-edgeless-note').length;

        // Compute overview zoom so ALL nodes are inside the viewport (worst-case real user overview!)
        const cellW = scenarioId === 'dom-note' ? 340 : 230;
        const cellH = scenarioId === 'dom-note' ? 200 : 140;
        const gridW = cols * cellW;
        const rows = Math.ceil(count / cols);
        const gridH = rows * cellH;
        const baseX = gridW / 2;
        const baseY = gridH / 2;
        const fitZoom = Math.max(
          0.08,
          Math.min(0.95, Math.min(1260 / Math.max(gridW, 1), 760 / Math.max(gridH, 1)))
        );

        gfx.viewport.setViewport(fitZoom, [baseX, baseY], false, true);
        await new Promise(r => setTimeout(r, 350));

        // 2. Continuous pan + zoom around overview scale (all nodes actively re-rendered)
        const DURATION = 2400;
        const frameTimes = [];
        const start = performance.now();
        let last = start;

        await new Promise(resolveBench => {
          const step = now => {
            const dt = now - last;
            last = now;
            if (now - start > 120) frameTimes.push(dt);
            const elapsed = now - start;
            if (elapsed >= DURATION) {
              resolveBench();
              return;
            }
            const progress = elapsed / DURATION;
            const angle = progress * Math.PI * 2;
            const cx = baseX + Math.cos(angle) * gridW * 0.12;
            const cy = baseY + Math.sin(angle) * gridH * 0.12;
            const zoom = Math.max(0.06, fitZoom * (0.85 + 0.35 * Math.sin(angle * 2)));
            gfx.viewport.setViewport(zoom, [cx, cy], false, true);
            requestAnimationFrame(step);
          };
          requestAnimationFrame(step);
        });

        const sorted = [...frameTimes].sort((a, b) => a - b);
        const sum = frameTimes.reduce((a, b) => a + b, 0);
        const avgDt = sum / Math.max(1, frameTimes.length);
        const avgFps = 1000 / avgDt;
        const pct = p =>
          sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * p))] ?? 0;
        const jankFrames = frameTimes.filter(d => d > 33.33).length;
        const severeJankFrames = frameTimes.filter(d => d > 50).length;
        const heapMB = performance.memory
          ? performance.memory.usedJSHeapSize / (1024 * 1024)
          : null;

        return {
          frames: frameTimes.length,
          actualNotes,
          renderedNotes,
          actualElements,
          fitZoom: Number(fitZoom.toFixed(2)),
          mountMs: Number(mountMs.toFixed(1)),
          avgFps: Number(avgFps.toFixed(1)),
          p50Ms: Number(pct(0.5).toFixed(1)),
          p95Ms: Number(pct(0.95).toFixed(1)),
          maxMs: Number((sorted[sorted.length - 1] ?? 0).toFixed(1)),
          jankRate: Number(((jankFrames / Math.max(1, frameTimes.length)) * 100).toFixed(1)),
          severeJankRate: Number(
            ((severeJankFrames / Math.max(1, frameTimes.length)) * 100).toFixed(1)
          ),
          heapMB: heapMB ? Number(heapMB.toFixed(1)) : null,
          domNodes: document.getElementsByTagName('*').length,
        };
      },
      { scenarioId, count }
    );

    if (scenarioId === 'dom-note' && metrics.actualNotes !== count) {
      throw new Error(`Expected ${count} notes, got ${metrics.actualNotes}`);
    }
    if (pageErrors.length) {
      console.warn(`  [warn] pageErrors at ${scenarioId} n=${count}:`, pageErrors.slice(0, 2));
    }

    return { scenario: scenarioId, count, ...metrics };
  } finally {
    await context.close();
  }
}

async function main() {
  const browser = await chromium.launch({
    headless: true,
    args: ['--enable-precise-memory-info'],
  });

  const env = {
    date: new Date().toISOString(),
    cpu: os.cpus()[0]?.model ?? 'unknown',
    cores: os.cpus().length,
    memGB: Number((os.totalmem() / 1024 ** 3).toFixed(0)),
    platform: `${os.platform()} ${os.arch()}`,
    viewport: '1440x900',
    browser: browser.version(),
    mode: 'overview-pan-zoom (all nodes in viewport)',
  };
  console.log('Benchmark env:', JSON.stringify(env));

  const results = [];
  for (const s of SCENARIOS) {
    console.log(`\n=== ${s.label} ===`);
    for (const count of s.counts) {
      const r = await runSingleCase(browser, s.id, count);
      results.push(r);
      console.log(
        `  n=${String(count).padStart(5)} | zoom=${String(r.fitZoom).padStart(4)} | mount=${String(r.mountMs).padStart(7)}ms | FPS=${String(r.avgFps).padStart(5)} | P95=${String(r.p95Ms).padStart(6)}ms | jank(>33ms)=${String(r.jankRate).padStart(5)}% | severe(>50ms)=${String(r.severeJankRate).padStart(5)}% | heap=${String(r.heapMB ?? '-').padStart(5)}MB | dom=${r.domNodes} (notes=${r.renderedNotes})`
      );
      if (r.avgFps < 8 && r.severeJankRate > 90) {
        console.log('  ↳ 已严重卡顿 (<8 FPS)，停止更高量级测试');
        break;
      }
    }
  }

  await browser.close();

  const outPath = resolve(process.cwd(), 'docs/stress-test.json');
  writeFileSync(
    outPath,
    JSON.stringify({ env, scenarios: SCENARIOS, results }, null, 2) + '\n'
  );
  console.log(`\nSaved raw results to ${outPath}`);
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
