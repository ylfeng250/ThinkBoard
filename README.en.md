# ThinkBoard

<p>
  <a href="./README.md">简体中文</a> · <strong>English</strong>
</p>

> A local-first, AI-friendly infinite thinking whiteboard built for visual thinking and Coding Agent collaboration — available as both a standalone web app and embeddable NPM packages.

[![Live Demo](https://img.shields.io/badge/Live%20Demo-thinkboard--e2p.pages.dev-4F46E5?style=for-the-badge&logo=cloudflarepages&logoColor=white)](https://thinkboard-e2p.pages.dev/?lang=en)
[![thinkboard-react](https://img.shields.io/npm/v/thinkboard-react?style=for-the-badge&label=thinkboard-react&color=0EA5E9)](https://www.npmjs.com/package/thinkboard-react)
[![thinkboard-core](https://img.shields.io/npm/v/thinkboard-core?style=for-the-badge&label=thinkboard-core&color=10B981)](https://www.npmjs.com/package/thinkboard-core)
[![License: Apache-2.0](https://img.shields.io/badge/License-Apache%202.0-22C55E?style=for-the-badge)](LICENSE)

- **Live Demo**: [**https://thinkboard-e2p.pages.dev**](https://thinkboard-e2p.pages.dev/?lang=en) (100% client-side, local-first in browser IndexedDB — open and start thinking immediately)
- **WebMCP Agent Skill**: [**https://thinkboard-e2p.pages.dev/skill/SKILL.md**](https://thinkboard-e2p.pages.dev/skill/SKILL.md) (connect Claude Code, Codex, Cursor, or any Coding Agent via Chrome CDP)
- **NPM Packages**: [`thinkboard-react`](https://www.npmjs.com/package/thinkboard-react) (React component) / [`thinkboard-core`](https://www.npmjs.com/package/thinkboard-core) (framework-agnostic engine)

---

## Preview

### Light Studio Canvas · Double Diamond (Idea → Mindmap → Live HTML Prototype)

![ThinkBoard Light Studio Canvas](docs/assets/preview-main-en.png)

### Dark Mode · Six Thinking Hats (Theme-Adaptive Frames + Interactive Minimap)

![ThinkBoard Dark Mode](docs/assets/preview-dark-en.png)

### Built-in Panels

| 10 Thinking Paradigm Templates (Example & Blank) | WebMCP · Coding Agent Skill Modal |
|---|---|
| ![Thinking Paradigm Templates](docs/assets/preview-templates-en.png) | ![WebMCP Coding Agent Skill](docs/assets/preview-webmcp-en.png) |

### Live AI Semantic Outline (Structure / Markdown / JSON)

![Live AI Semantic Outline](docs/assets/preview-outline-en.png)

---

## Key Features

- **Dual-Mode Infinite Canvas + Linear Doc**: Switch seamlessly between spatial whiteboarding (`Canvas`) and linear writing (`Doc`) over the exact same underlying document.
- **10 Built-in Thinking Paradigm Boards**: Independent, editable reference boards for **First Principles**, **Root Cause (5 Whys / Fishbone)**, **Pyramid & SCQA**, **2×2 SWOT Matrix**, **Trade-off Decision Matrix**, **Six Thinking Hats**, **Double Diamond → Prototype**, **Lean Canvas**, **Retrospective (GRAI)**, and **Research Synthesis** — plus a template gallery to spin up worked examples or blank guided frames in one click.
- **WebMCP + Coding Agent Skill (Zero Backend)**:
  - Registers **19 semantic canvas tools** natively via W3C `document.modelContext.registerTool` and mirrors them on `window.thinkboardWebMCP` (including atomic `batch_apply` with `$tempId` references and auto-wrapping frames).
  - Ships a zero-dependency Node.js 22+ CDP CLI ([thinkboard-cdp.mjs](skills/thinkboard-webmcp/scripts/thinkboard-cdp.mjs)) with a persistent local session daemon — connects directly to your daily Chrome (`chrome://inspect/#remote-debugging`) with **only one approval prompt per session**.
- **Idea → Sandboxed HTML Prototype**: Insert interactive single-file HTML/CSS/JS prototypes inside `sandbox="allow-scripts"` iframes, editable live from the outline drawer or hot-updated by Coding Agents via WebMCP.
- **Lossless Local Save & Restore**: Save any single board or back up the entire workspace to portable `.thinkboard.json` files (full Yjs CRDT state + embedded image/attachment blobs) and restore non-destructively across browsers or devices.
- **Studio UI & Engineered EN / 中文 i18n**:
  - Minimalist floating tool dock with bidirectional keyboard shortcuts + collapsible bottom-right interactive minimap.
  - Light / Dark themes synced across the UI shell, canvas, and adaptive frame tints.
  - Instant `EN / 中` switching covering outer chrome, internal editor menus, and all 10 paradigm templates (verified by `pnpm check:i18n` across 259 keys).
- **High-Scale Canvas Performance**: Eliminated O(N²)/O(N³) mount and reflow bottlenecks — holds **59.5 FPS at 5,000 pure canvas nodes** at bird's-eye overview zoom and mounts **500 rich-text DOM note cards in 0.90s** (see [Stress Test Report](docs/stress-test.md) and [Perf Playbook](docs/perf-playbook.md)).

---

## Use as NPM Packages

### React / Next.js

```bash
npm install thinkboard-react
```

```tsx
import 'thinkboard-react/style.css';
import { ThinkBoard } from 'thinkboard-react';

export function App() {
  return (
    <div style={{ width: '100%', height: '100vh' }}>
      <ThinkBoard
        dbName="my-app-boards"
        defaultTheme="light"
        defaultLocale="en-US"
        onReady={api => {
          console.log('AI Outline:', api.getOutline());
        }}
      />
    </div>
  );
}
```

> Pass `showSidebar={false}` for embedded single-board widgets. All styles are strictly scoped inside `.tb-shell` with zero host CSS pollution. See [packages/thinkboard-react/README.md](packages/thinkboard-react/README.md) for Next.js App Router and full prop docs.

### Vue / Svelte / Vanilla JS

```bash
npm install thinkboard-core
```

```ts
import 'thinkboard-core/style.css';
import { ThinkBoardWorkspace, mountThinkBoardEditor } from 'thinkboard-core';
```

See [packages/thinkboard-core/README.md](packages/thinkboard-core/README.md) for complete usage.

---

## Local Development & Deployment

```bash
pnpm install
pnpm dev            # Build core packages & start dev server at http://localhost:5180
pnpm build:packages # Build thinkboard-core and thinkboard-react only
pnpm build          # Build all packages and web app into dist/
pnpm preview        # Preview production build at http://localhost:4173
pnpm check:i18n     # Validate EN/ZH dictionary parity & zero hardcoded CJK
pnpm pack:check     # Validate publishable npm tarballs & types
pnpm deploy         # Validate, build, and deploy to Cloudflare Pages via cf CLI
```

Run local performance stress benchmarks:

```bash
pnpm preview
node scripts/stress-test.mjs
```

---

## Repository Layout

- `packages/thinkboard-core/` — Publishable framework-agnostic engine (`thinkboard-core`, zero runtime deps)
- `packages/thinkboard-react/` — Publishable React component library (`thinkboard-react`)
- `packages/i18n/` — Typed EN/ZH dictionaries & bilingual content for all 10 thinking paradigms
- `apps/web/` — Standalone ThinkBoard web app (thin consumer of `thinkboard-react` + hosted WebMCP Skill files)
- `skills/thinkboard-webmcp/` — Coding Agent WebMCP Skill ([SKILL.md](skills/thinkboard-webmcp/SKILL.md) & [thinkboard-cdp.mjs](skills/thinkboard-webmcp/scripts/thinkboard-cdp.mjs))
- `vendor/blocksuite/` — Curated, performance-tuned standalone core packages (MIT, patches logged in [PATCHES.md](vendor/blocksuite/PATCHES.md))
- `scripts/` — Cloudflare Pages deploy (`deploy-pages.mjs`), stress tests (`stress-test.mjs`), i18n & tarball checks
- `docs/` & [TODO.md](TODO.md) — [Plan](PLAN.md), [Stress Test Report](docs/stress-test.md), [Perf Playbook](docs/perf-playbook.md), [v0.2.0 Roadmap](TODO.md)

## License

[Apache-2.0](LICENSE) — see [NOTICE](NOTICE) for third-party attributions.
