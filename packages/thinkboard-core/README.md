# thinkboard-core

Framework-agnostic, local-first, AI-friendly infinite thinking whiteboard engine.

- Dual-mode **Infinite Canvas + Linear Document** editing
- Built-in **Mindmaps**, **Frames**, **Connectors**, **Bookmarks**, and **Sandboxed HTML Prototypes**
- **10 Built-in Thinking Paradigm Templates** (First Principles, 5 Whys, SCQA, SWOT, Trade-off, Six Hats, Double Diamond, Lean Canvas, GRAI Retro, Research Synthesis)
- **Local-first IndexedDB persistence** + lossless `.thinkboard.json` export & restore
- **AI Semantic Graph & Markdown Outline** (`buildBoardGraph`, `graphToMarkdownOutline`)
- **WebMCP Tool Registry** (`document.modelContext` + `window.thinkboardWebMCP`)
- **Zero runtime dependencies** (pre-bundled ESM + CSS + TypeScript declarations)

> Using React? Install [`thinkboard-react`](https://www.npmjs.com/package/thinkboard-react) for a drop-in `<ThinkBoard />` component.

## Install

```bash
npm install thinkboard-core
```

## Quick Start (Vanilla JS / Vue / Svelte)

```ts
import 'thinkboard-core/style.css';
import {
  ThinkBoardWorkspace,
  mountThinkBoardEditor,
  buildParadigmBoard,
} from 'thinkboard-core';

const ws = new ThinkBoardWorkspace('my-thinkboard-db');
await ws.init();

const { meta, store } = await ws.createBoard('Product Strategy');
const editor = mountThinkBoardEditor(document.getElementById('canvas')!, {
  workspace: ws.collection,
  store,
  mode: 'edgeless',
  theme: 'light',
  onGraphChange: graph => {
    console.log('Live AI nodes:', graph.nodes.length);
  },
});

buildParadigmBoard(editor.ops, 'first-principles', 'example');
editor.fitToScreen();
```

## Client-Side Only Note

`thinkboard-core` relies on browser DOM, Custom Elements, and IndexedDB. In SSR frameworks (Next.js / Nuxt), import it dynamically on the client.

## License

Apache-2.0 — see [LICENSE](./LICENSE) and [NOTICE](./NOTICE).
