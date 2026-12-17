import { ConnectorMode, LayoutType, MindmapStyle } from '@blocksuite/affine-model';
import {
  type CardContent,
  getLocale,
  getParadigmContent,
  type Locale,
  type ParadigmId,
  type ParadigmMode,
  type TranslationKey,
} from '@thinkboard/i18n';

import { BOARD_TINTS, type BoardOps } from '../ops.js';

export type { ParadigmId, ParadigmMode };

export type ParadigmCategory = 'analysis' | 'decision' | 'product' | 'review';

export type ParadigmPrimitive =
  | 'frame'
  | 'note'
  | 'mindmap'
  | 'connector'
  | 'prototype'
  | 'bookmark';

export interface ParadigmMeta {
  id: ParadigmId;
  boardId: string;
  category: ParadigmCategory;
  accent: string;
  titleKey: TranslationKey;
  descKey: TranslationKey;
  useCaseKey: TranslationKey;
  primitives: ParadigmPrimitive[];
}

export const PARADIGM_BOARD_PREFIX = 'board:paradigm-';

export const PARADIGM_CATALOG: readonly ParadigmMeta[] = [
  {
    id: 'first-principles',
    boardId: `${PARADIGM_BOARD_PREFIX}first-principles`,
    category: 'analysis',
    accent: '#4F46E5',
    titleKey: 'templates.firstPrinciplesTitle',
    descKey: 'templates.firstPrinciplesDesc',
    useCaseKey: 'templates.firstPrinciplesUse',
    primitives: ['frame', 'note', 'connector'],
  },
  {
    id: 'root-cause',
    boardId: `${PARADIGM_BOARD_PREFIX}root-cause`,
    category: 'analysis',
    accent: '#E11D48',
    titleKey: 'templates.rootCauseTitle',
    descKey: 'templates.rootCauseDesc',
    useCaseKey: 'templates.rootCauseUse',
    primitives: ['frame', 'note', 'mindmap', 'connector'],
  },
  {
    id: 'pyramid-scqa',
    boardId: `${PARADIGM_BOARD_PREFIX}pyramid-scqa`,
    category: 'analysis',
    accent: '#7C3AED',
    titleKey: 'templates.pyramidScqaTitle',
    descKey: 'templates.pyramidScqaDesc',
    useCaseKey: 'templates.pyramidScqaUse',
    primitives: ['frame', 'note', 'mindmap', 'connector'],
  },
  {
    id: 'four-quadrant',
    boardId: `${PARADIGM_BOARD_PREFIX}four-quadrant`,
    category: 'decision',
    accent: '#059669',
    titleKey: 'templates.fourQuadrantTitle',
    descKey: 'templates.fourQuadrantDesc',
    useCaseKey: 'templates.fourQuadrantUse',
    primitives: ['frame', 'note', 'connector'],
  },
  {
    id: 'decision-matrix',
    boardId: `${PARADIGM_BOARD_PREFIX}decision-matrix`,
    category: 'decision',
    accent: '#0284C7',
    titleKey: 'templates.decisionMatrixTitle',
    descKey: 'templates.decisionMatrixDesc',
    useCaseKey: 'templates.decisionMatrixUse',
    primitives: ['frame', 'note', 'connector'],
  },
  {
    id: 'six-hats',
    boardId: `${PARADIGM_BOARD_PREFIX}six-hats`,
    category: 'decision',
    accent: '#D97706',
    titleKey: 'templates.sixHatsTitle',
    descKey: 'templates.sixHatsDesc',
    useCaseKey: 'templates.sixHatsUse',
    primitives: ['frame', 'note', 'connector'],
  },
  {
    id: 'double-diamond',
    boardId: `${PARADIGM_BOARD_PREFIX}double-diamond`,
    category: 'product',
    accent: '#6366F1',
    titleKey: 'templates.doubleDiamondTitle',
    descKey: 'templates.doubleDiamondDesc',
    useCaseKey: 'templates.doubleDiamondUse',
    primitives: ['frame', 'note', 'mindmap', 'prototype', 'connector'],
  },
  {
    id: 'lean-canvas',
    boardId: `${PARADIGM_BOARD_PREFIX}lean-canvas`,
    category: 'product',
    accent: '#10B981',
    titleKey: 'templates.leanCanvasTitle',
    descKey: 'templates.leanCanvasDesc',
    useCaseKey: 'templates.leanCanvasUse',
    primitives: ['frame', 'note'],
  },
  {
    id: 'retrospective',
    boardId: `${PARADIGM_BOARD_PREFIX}retrospective`,
    category: 'review',
    accent: '#2563EB',
    titleKey: 'templates.retrospectiveTitle',
    descKey: 'templates.retrospectiveDesc',
    useCaseKey: 'templates.retrospectiveUse',
    primitives: ['frame', 'note', 'connector'],
  },
  {
    id: 'research-synthesis',
    boardId: `${PARADIGM_BOARD_PREFIX}research-synthesis`,
    category: 'review',
    accent: '#0D9488',
    titleKey: 'templates.researchSynthesisTitle',
    descKey: 'templates.researchSynthesisDesc',
    useCaseKey: 'templates.researchSynthesisUse',
    primitives: ['frame', 'note', 'bookmark', 'connector'],
  },
];

export function getParadigmById(id: ParadigmId): ParadigmMeta | undefined {
  return PARADIGM_CATALOG.find(item => item.id === id);
}

export function getParadigmByBoardId(boardId: string): ParadigmMeta | undefined {
  return PARADIGM_CATALOG.find(item => item.boardId === boardId);
}

export function isParadigmBoardId(boardId: string): boolean {
  return boardId.startsWith(PARADIGM_BOARD_PREFIX);
}

function addFramedCard(
  ops: BoardOps,
  opts: {
    frameTitle: string;
    card: CardContent;
    xywh: [number, number, number, number];
    tint: { light: string; dark: string };
    padX?: number;
    padTop?: number;
    padBottom?: number;
  }
) {
  const [x, y, w, h] = opts.xywh;
  const padX = opts.padX ?? 24;
  const padTop = opts.padTop ?? 48;
  const padBottom = opts.padBottom ?? 24;

  const noteId = ops.addThought({
    title: opts.card.title,
    body: opts.card.body,
    bullets: opts.card.bullets,
    xywh: [x + padX, y + padTop, w - padX * 2, h - padTop - padBottom],
    background: BOARD_TINTS.cardWhite,
  });

  const frameId = ops.addFrame({
    title: opts.frameTitle,
    xywh: [x, y, w, h],
    background: opts.tint,
    childIds: [noteId],
  });

  return { frameId, noteId };
}

function buildFocusTimerHtml(
  copy: {
    badge: string;
    heading: string;
    sub: string;
    taskPlaceholder: string;
    startBtn: string;
    pauseBtn: string;
    resetBtn: string;
    doneLabel: string;
    presetTask: string;
  },
  locale: Locale
): string {
  return `<!doctype html>
<html lang="${locale}">
<head>
  <meta charset="utf-8" />
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", "Inter", sans-serif;
      background: linear-gradient(145deg, #f5f7ff 0%, #eef2ff 55%, #f8fafc 100%);
      color: #181a20;
      padding: 20px;
      height: 100vh;
      display: flex;
      flex-direction: column;
      gap: 14px;
    }
    .badge {
      display: inline-flex; align-items: center; gap: 6px;
      font-size: 11px; font-weight: 600; color: #4f46e5;
      background: rgba(79,70,229,0.11); padding: 4px 10px;
      border-radius: 999px; width: fit-content;
    }
    h2 { font-size: 18px; font-weight: 700; letter-spacing: -0.02em; }
    .sub { font-size: 12.5px; color: #5c6270; line-height: 1.45; margin-top: 3px; }
    .card {
      background: #fff; border-radius: 14px; padding: 16px;
      border: 1px solid rgba(15,23,42,0.08);
      box-shadow: 0 6px 20px rgba(15,23,42,0.06);
      display: flex; flex-direction: column; gap: 14px;
    }
    input {
      width: 100%; padding: 9px 12px; border-radius: 9px;
      border: 1px solid #d9dde6; font-size: 13px; color: #181a20; outline: none;
    }
    input:focus { border-color: #4f46e5; box-shadow: 0 0 0 3px rgba(79,70,229,0.12); }
    .timer {
      text-align: center;
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 46px; font-weight: 700; letter-spacing: 0.04em;
      color: #181a20; padding: 4px 0;
    }
    .bar { height: 6px; border-radius: 999px; background: #eef0f6; overflow: hidden; }
    .bar-fill {
      height: 100%; width: 0%; background: linear-gradient(90deg, #4f46e5, #7c3aed);
      transition: width 0.4s ease;
    }
    .actions { display: flex; gap: 8px; }
    button {
      flex: 1; padding: 9px 14px; border-radius: 9px; border: none;
      font-size: 13px; font-weight: 600; cursor: pointer;
      transition: transform 0.1s, opacity 0.15s;
    }
    button:active { transform: scale(0.98); }
    .primary { background: #4f46e5; color: #fff; }
    .primary:hover { opacity: 0.92; }
    .ghost { background: #f1f3f8; color: #3f4654; flex: 0 0 84px; }
    .ghost:hover { background: #e6e9f2; }
    .footer {
      display: flex; align-items: center; justify-content: space-between;
      font-size: 12px; color: #5c6270; padding-top: 2px;
    }
    .pill {
      font-weight: 700; color: #059669; background: #ecfdf5;
      padding: 3px 9px; border-radius: 999px;
    }
  </style>
</head>
<body>
  <div class="badge">${copy.badge}</div>
  <div>
    <h2>${copy.heading}</h2>
    <p class="sub">${copy.sub}</p>
  </div>
  <div class="card">
    <input id="task" value="${copy.presetTask.replace(/"/g, '&quot;')}" placeholder="${copy.taskPlaceholder.replace(/"/g, '&quot;')}" />
    <div id="clock" class="timer">25:00</div>
    <div class="bar"><div id="fill" class="bar-fill"></div></div>
    <div class="actions">
      <button id="toggle" class="primary">${copy.startBtn}</button>
      <button id="reset" class="ghost">${copy.resetBtn}</button>
    </div>
    <div class="footer">
      <span>${copy.doneLabel}</span>
      <span id="done" class="pill">0</span>
    </div>
  </div>
  <script>
    const TOTAL = 25 * 60;
    let left = TOTAL, running = false, timer = null, done = 0;
    const clock = document.getElementById('clock');
    const fill = document.getElementById('fill');
    const btn = document.getElementById('toggle');
    const doneEl = document.getElementById('done');
    const startTxt = ${JSON.stringify(copy.startBtn)};
    const pauseTxt = ${JSON.stringify(copy.pauseBtn)};
    function render() {
      const m = String(Math.floor(left / 60)).padStart(2, '0');
      const s = String(left % 60).padStart(2, '0');
      clock.textContent = m + ':' + s;
      fill.style.width = ((TOTAL - left) / TOTAL * 100).toFixed(1) + '%';
    }
    btn.onclick = () => {
      running = !running;
      btn.textContent = running ? pauseTxt : startTxt;
      if (running) {
        timer = setInterval(() => {
          if (left > 0) { left -= 1; render(); }
          else {
            clearInterval(timer); running = false; done += 1;
            doneEl.textContent = String(done);
            left = TOTAL; btn.textContent = startTxt; render();
          }
        }, 1000);
      } else { clearInterval(timer); }
    };
    document.getElementById('reset').onclick = () => {
      clearInterval(timer); running = false; left = TOTAL;
      btn.textContent = startTxt; render();
    };
    render();
  </script>
</body>
</html>`;
}

export function buildParadigmBoard(
  ops: BoardOps,
  id: ParadigmId,
  mode: ParadigmMode = 'example',
  locale: Locale = getLocale()
): void {
  switch (id) {
    case 'first-principles': {
      const c = getParadigmContent('first-principles', mode, locale);
      const tints = [
        BOARD_TINTS.slate,
        BOARD_TINTS.amber,
        BOARD_TINTS.blue,
        BOARD_TINTS.emerald,
      ];
      const frames: string[] = [];
      for (let i = 0; i < 4; i++) {
        const { frameId } = addFramedCard(ops, {
          frameTitle: c.frames[i],
          card: c.cards[i],
          xywh: [i * 470, 0, 390, 440],
          tint: tints[i],
        });
        frames.push(frameId);
      }
      ops.linkNodes(frames[0], frames[1], c.links[0], ConnectorMode.Curve);
      ops.linkNodes(frames[1], frames[2], c.links[1], ConnectorMode.Curve);
      ops.linkNodes(frames[2], frames[3], c.links[2], ConnectorMode.Curve);
      return;
    }

    case 'root-cause': {
      const c = getParadigmContent('root-cause', mode, locale);
      const { frameId: leftFrameId } = addFramedCard(ops, {
        frameTitle: c.leftFrame,
        card: c.leftCard,
        xywh: [0, 0, 420, 580],
        tint: BOARD_TINTS.rose,
      });

      const mmId = ops.addMindmap({
        xywh: [520, 266, 0, 0],
        layoutType: LayoutType.RIGHT,
        style: MindmapStyle.ONE,
        tree: c.mindmap,
      });

      const shortId = ops.addThought({
        title: c.shortTerm.title,
        body: c.shortTerm.body,
        bullets: c.shortTerm.bullets,
        xywh: [1584, 48, 382, 232],
        background: BOARD_TINTS.cardWhite,
      });
      const longId = ops.addThought({
        title: c.longTerm.title,
        body: c.longTerm.body,
        bullets: c.longTerm.bullets,
        xywh: [1584, 308, 382, 236],
        background: BOARD_TINTS.cardWhite,
      });
      ops.addFrame({
        title: c.rightFrame,
        xywh: [1560, 0, 430, 580],
        background: BOARD_TINTS.emerald,
        childIds: [shortId, longId],
      });

      const mmRootId = ops.getMindmapRootId(mmId) ?? mmId;
      ops.linkNodes(leftFrameId, mmRootId, c.links[0], ConnectorMode.Curve);
      return;
    }

    case 'pyramid-scqa': {
      const c = getParadigmContent('pyramid-scqa', mode, locale);
      const scqaIds: string[] = [];
      for (let i = 0; i < 4; i++) {
        const noteId = ops.addThought({
          title: c.scqa[i].title,
          body: c.scqa[i].body,
          bullets: c.scqa[i].bullets,
          xywh: [24 + i * 408, 48, 384, 196],
          background: BOARD_TINTS.cardWhite,
        });
        scqaIds.push(noteId);
      }
      ops.addFrame({
        title: c.topFrame,
        xywh: [0, 0, 1656, 272],
        background: BOARD_TINTS.indigo,
        childIds: scqaIds,
      });

      ops.addMindmap({
        xywh: [20, 540, 0, 0],
        layoutType: LayoutType.RIGHT,
        style: MindmapStyle.ONE,
        tree: c.mindmap,
      });

      addFramedCard(ops, {
        frameTitle: c.evidenceFrame,
        card: c.evidenceCard,
        xywh: [1156, 356, 500, 430],
        tint: BOARD_TINTS.slate,
      });
      return;
    }

    case 'four-quadrant': {
      const c = getParadigmContent('four-quadrant', mode, locale);
      const qSpecs: Array<{
        xywh: [number, number, number, number];
        tint: { light: string; dark: string };
      }> = [
        { xywh: [0, 0, 456, 350], tint: BOARD_TINTS.emerald },
        { xywh: [488, 0, 456, 350], tint: BOARD_TINTS.amber },
        { xywh: [0, 414, 456, 350], tint: BOARD_TINTS.blue },
        { xywh: [488, 414, 456, 350], tint: BOARD_TINTS.rose },
      ];
      const qFrameIds: string[] = [];
      for (let i = 0; i < 4; i++) {
        const { frameId } = addFramedCard(ops, {
          frameTitle: c.quadrantFrames[i],
          card: c.quadrantCards[i],
          xywh: qSpecs[i].xywh,
          tint: qSpecs[i].tint,
        });
        qFrameIds.push(frameId);
      }

      const attackId = ops.addThought({
        title: c.attackCard.title,
        body: c.attackCard.body,
        bullets: c.attackCard.bullets,
        xywh: [1068, 48, 392, 324],
        background: BOARD_TINTS.cardWhite,
      });
      const defendId = ops.addThought({
        title: c.defendCard.title,
        body: c.defendCard.body,
        bullets: c.defendCard.bullets,
        xywh: [1068, 404, 392, 324],
        background: BOARD_TINTS.cardWhite,
      });
      const decisionFrameId = ops.addFrame({
        title: c.decisionFrame,
        xywh: [1044, 0, 440, 764],
        background: BOARD_TINTS.indigo,
        childIds: [attackId, defendId],
      });

      ops.linkNodes(qFrameIds[1], decisionFrameId, c.links[0], ConnectorMode.Curve);
      ops.linkNodes(qFrameIds[3], decisionFrameId, c.links[1], ConnectorMode.Curve);
      return;
    }

    case 'decision-matrix': {
      const c = getParadigmContent('decision-matrix', mode, locale);
      addFramedCard(ops, {
        frameTitle: c.goalFrame,
        card: c.goalCard,
        xywh: [0, 0, 1320, 224],
        tint: BOARD_TINTS.slate,
      });

      const optTints = [BOARD_TINTS.blue, BOARD_TINTS.emerald, BOARD_TINTS.amber];
      const optFrames: string[] = [];
      for (let i = 0; i < 3; i++) {
        const { frameId } = addFramedCard(ops, {
          frameTitle: c.optionFrames[i],
          card: c.optionCards[i],
          xywh: [i * 456, 296, 408, 412],
          tint: optTints[i],
        });
        optFrames.push(frameId);
      }

      const { frameId: verdictId } = addFramedCard(ops, {
        frameTitle: c.verdictFrame,
        card: c.verdictCard,
        xywh: [0, 780, 1320, 290],
        tint: BOARD_TINTS.indigo,
      });

      ops.linkNodes(optFrames[1], verdictId, c.links[0], ConnectorMode.Straight);
      return;
    }

    case 'six-hats': {
      const c = getParadigmContent('six-hats', mode, locale);
      addFramedCard(ops, {
        frameTitle: c.topicFrame,
        card: c.topicCard,
        xywh: [284, 0, 792, 206],
        tint: BOARD_TINTS.indigo,
      });

      const hatTints = [
        BOARD_TINTS.slate,
        BOARD_TINTS.rose,
        BOARD_TINTS.charcoal,
        BOARD_TINTS.amber,
        BOARD_TINTS.emerald,
        BOARD_TINTS.blue,
      ];
      for (let i = 0; i < 6; i++) {
        const col = i % 3;
        const row = Math.floor(i / 3);
        addFramedCard(ops, {
          frameTitle: c.hatFrames[i],
          card: c.hatCards[i],
          xywh: [col * 468, 280 + row * 404, 424, 336],
          tint: hatTints[i],
        });
      }
      return;
    }

    case 'double-diamond': {
      const c = getParadigmContent('double-diamond', mode, locale);
      const { frameId: discoverId } = addFramedCard(ops, {
        frameTitle: c.discoverFrame,
        card: c.discoverCard,
        xywh: [0, 0, 390, 500],
        tint: BOARD_TINTS.blue,
      });

      const { frameId: defineId } = addFramedCard(ops, {
        frameTitle: c.defineFrame,
        card: c.defineCard,
        xywh: [462, 0, 390, 500],
        tint: BOARD_TINTS.indigo,
      });

      const mmId = ops.addMindmap({
        xywh: [950, 232, 0, 0],
        layoutType: LayoutType.RIGHT,
        style: MindmapStyle.ONE,
        tree: c.mindmap,
      });

      ops.addPrototypeFrame({
        title: c.protoFrameTitle,
        html: buildFocusTimerHtml(c.protoHtml, locale),
        xywh: [1760, 0, 480, 500],
      });

      const mmRootId = ops.getMindmapRootId(mmId) ?? mmId;
      ops.linkNodes(discoverId, defineId, c.links[0], ConnectorMode.Curve);
      ops.linkNodes(defineId, mmRootId, c.links[1], ConnectorMode.Curve);
      return;
    }

    case 'lean-canvas': {
      const c = getParadigmContent('lean-canvas', mode, locale);
      const colW = 350;
      const gap = 24;
      const rowGap = 62;
      const halfH = 264;
      const tallH = halfH * 2 + rowGap; // 590
      const colX = (idx: number) => idx * (colW + gap);
      const totalW = colW * 5 + gap * 4;
      const halfW = Math.floor((totalW - gap) / 2);

      // Row 1: Classic 5-column Ash Maurya Lean Canvas
      addFramedCard(ops, {
        frameTitle: c.frames.problem,
        card: c.cards.problem,
        xywh: [colX(0), 0, colW, tallH],
        tint: BOARD_TINTS.rose,
        padX: 20,
      });
      addFramedCard(ops, {
        frameTitle: c.frames.solution,
        card: c.cards.solution,
        xywh: [colX(1), 0, colW, halfH],
        tint: BOARD_TINTS.emerald,
        padX: 20,
      });
      addFramedCard(ops, {
        frameTitle: c.frames.metrics,
        card: c.cards.metrics,
        xywh: [colX(1), halfH + rowGap, colW, halfH],
        tint: BOARD_TINTS.slate,
        padX: 20,
      });
      addFramedCard(ops, {
        frameTitle: c.frames.uvp,
        card: c.cards.uvp,
        xywh: [colX(2), 0, colW, tallH],
        tint: BOARD_TINTS.indigo,
        padX: 20,
      });
      addFramedCard(ops, {
        frameTitle: c.frames.unfair,
        card: c.cards.unfair,
        xywh: [colX(3), 0, colW, halfH],
        tint: BOARD_TINTS.amber,
        padX: 20,
      });
      addFramedCard(ops, {
        frameTitle: c.frames.channels,
        card: c.cards.channels,
        xywh: [colX(3), halfH + rowGap, colW, halfH],
        tint: BOARD_TINTS.blue,
        padX: 20,
      });
      addFramedCard(ops, {
        frameTitle: c.frames.segments,
        card: c.cards.segments,
        xywh: [colX(4), 0, colW, tallH],
        tint: BOARD_TINTS.violet,
        padX: 20,
      });

      // Row 2: Cost Structure + Revenue Streams
      addFramedCard(ops, {
        frameTitle: c.frames.cost,
        card: c.cards.cost,
        xywh: [0, tallH + rowGap, halfW, 240],
        tint: BOARD_TINTS.slate,
        padX: 24,
      });
      addFramedCard(ops, {
        frameTitle: c.frames.revenue,
        card: c.cards.revenue,
        xywh: [halfW + gap, tallH + rowGap, totalW - halfW - gap, 240],
        tint: BOARD_TINTS.emerald,
        padX: 24,
      });
      return;
    }

    case 'retrospective': {
      const c = getParadigmContent('retrospective', mode, locale);
      const tints = [
        BOARD_TINTS.blue,
        BOARD_TINTS.amber,
        BOARD_TINTS.rose,
        BOARD_TINTS.emerald,
      ];
      const frames: string[] = [];
      for (let i = 0; i < 4; i++) {
        const { frameId } = addFramedCard(ops, {
          frameTitle: c.frames[i],
          card: c.cards[i],
          xywh: [i * 460, 0, 390, 460],
          tint: tints[i],
        });
        frames.push(frameId);
      }
      ops.linkNodes(frames[0], frames[1], c.links[0], ConnectorMode.Curve);
      ops.linkNodes(frames[1], frames[2], c.links[1], ConnectorMode.Curve);
      ops.linkNodes(frames[2], frames[3], c.links[2], ConnectorMode.Curve);
      return;
    }

    case 'research-synthesis': {
      const c = getParadigmContent('research-synthesis', mode, locale);
      const { frameId: qFrameId } = addFramedCard(ops, {
        frameTitle: c.questionFrame,
        card: c.questionCard,
        xywh: [0, 0, 476, 300],
        tint: BOARD_TINTS.indigo,
      });

      const bmIds: string[] = [];
      for (let i = 0; i < 3; i++) {
        const bm = c.bookmarks[i];
        const bmId = ops.addBookmark({
          url: bm.url,
          title: bm.title,
          description: bm.description,
          xywh: [24, 412 + i * 128, 428, 114],
        });
        bmIds.push(bmId);
      }
      const sourcesFrameId = ops.addFrame({
        title: c.sourcesFrame,
        xywh: [0, 364, 476, 444],
        background: BOARD_TINTS.slate,
        childIds: bmIds,
      });

      const consensusId = ops.addThought({
        title: c.consensusCard.title,
        body: c.consensusCard.body,
        bullets: c.consensusCard.bullets,
        xywh: [580, 48, 412, 350],
        background: BOARD_TINTS.cardWhite,
      });
      const tradeoffId = ops.addThought({
        title: c.tradeoffCard.title,
        body: c.tradeoffCard.body,
        bullets: c.tradeoffCard.bullets,
        xywh: [580, 428, 412, 350],
        background: BOARD_TINTS.cardWhite,
      });
      const synthesisFrameId = ops.addFrame({
        title: c.synthesisFrame,
        xywh: [556, 0, 460, 808],
        background: BOARD_TINTS.blue,
        childIds: [consensusId, tradeoffId],
      });

      const { frameId: insightFrameId } = addFramedCard(ops, {
        frameTitle: c.insightFrame,
        card: c.insightCard,
        xywh: [1096, 0, 440, 808],
        tint: BOARD_TINTS.emerald,
      });

      ops.linkNodes(qFrameId, synthesisFrameId, c.links[0], ConnectorMode.Curve);
      ops.linkNodes(sourcesFrameId, synthesisFrameId, c.links[1], ConnectorMode.Curve);
      ops.linkNodes(synthesisFrameId, insightFrameId, c.links[2], ConnectorMode.Curve);
      return;
    }
  }
}
