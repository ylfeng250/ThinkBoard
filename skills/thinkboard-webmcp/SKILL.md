---
name: thinkboard-webmcp
description: Operate a live ThinkBoard infinite thinking whiteboard via Chrome DevTools Protocol (CDP) and WebMCP (`document.modelContext` / `window.thinkboardWebMCP`). Use when asked to read, organize, brainstorm, diagram, create thinking paradigm boards, edit mindmaps, or build live HTML prototypes on ThinkBoard (`thinkboard-e2p.pages.dev` or localhost).
---

# ThinkBoard WebMCP Skill (CDP Edition)

Operate an open **ThinkBoard** whiteboard directly from any Coding Agent (Claude Code, Codex, Cursor, Antigravity, Windsurf, OpenCode) over **Chrome DevTools Protocol (CDP)** — zero backend server, zero plugins, real-time visual updates in the user's browser, and full single-step `⌘Z` undo support.

- **Live App**: `https://thinkboard-e2p.pages.dev`
- **Skill URL**: `https://thinkboard-e2p.pages.dev/skill/SKILL.md`
- **Zero-Dep CDP CLI**: `https://thinkboard-e2p.pages.dev/skill/thinkboard-cdp.mjs` (Node.js 22+)

---

## 1. Installation & Connection

> **Installing this skill**: Save this file as `SKILL.md` and `https://thinkboard-e2p.pages.dev/skill/thinkboard-cdp.mjs` as `scripts/thinkboard-cdp.mjs` inside the skills directory used by your current Coding Agent (let the agent choose its own standard global or project skills folder).

1. Open ThinkBoard in Chrome started with a CDP debugging port (default `9222`):

```bash
# macOS
/Applications/Google\ Chrome.app/Contents/MacOS/Google\ Chrome \
  --remote-debugging-port=9222 \
  --user-data-dir=/tmp/thinkboard-cdp \
  https://thinkboard-e2p.pages.dev

# Linux
google-chrome --remote-debugging-port=9222 --user-data-dir=/tmp/thinkboard-cdp https://thinkboard-e2p.pages.dev
```

2. Download the zero-dependency helper script (once) or keep it next to this skill:

```bash
curl -fsSL https://thinkboard-e2p.pages.dev/skill/thinkboard-cdp.mjs -o thinkboard-cdp.mjs
```

3. Verify the connection and discover all registered WebMCP tools:

```bash
node thinkboard-cdp.mjs status
node thinkboard-cdp.mjs list
```

> **Alternative (Playwright / Browser Eval)**: If your agent already controls a browser tab via Playwright or a built-in browser tool, call `window.thinkboardWebMCP.listTools()` and `await window.thinkboardWebMCP.callTool(name, args)` directly inside `page.evaluate(...)`. ThinkBoard also registers every tool natively via W3C `document.modelContext.registerTool(...)` when supported by the browser.

---

## 2. Standard Workflow for Agents

Always follow this 4-step loop to produce clean, non-overlapping whiteboards:

1. **Inspect First**: Call `get_board_graph` (`detail: "summary"`) or `get_board_outline`, plus `get_selection_and_viewport` if the user refers to "these selected cards".
2. **Batch Write**: Prefer `batch_apply` to create multi-node structures (notes + frames + mindmaps + connectors) in **one atomic call**, using `tempId` and `$tempId` references.
3. **Never Guess Coordinates When Semantic Placement Works**:
   - Use `placement: "auto"` or `{ "near": "$n1", "side": "right", "gap": 72 }`
   - Use `add_frame` with `childIds: ["$n1", "$n2"]` (omitting `xywh`) to auto-wrap nodes cleanly with padding!
4. **Fit & Verify Visually**: Pass `"fitViewport": true` to `batch_apply` (or call `focus_viewport({ "target": "fit_all" })`), then optionally run `node thinkboard-cdp.mjs screenshot board.png` to visually inspect your layout.

---

## 3. WebMCP Tool Reference (19 Tools)

### Workspace & Boards
- `list_boards` — List all boards (`id`, `title`, `isParadigm`, `active`).
- `create_board` — `{ title?, paradigmId?, mode?: "example" | "blank" }`
  - Supported `paradigmId` values: `first-principles`, `root-cause`, `pyramid-scqa`, `four-quadrant`, `decision-matrix`, `six-hats`, `double-diamond`, `lean-canvas`, `retrospective`, `research-synthesis`.
- `switch_board` — `{ boardId }`
- `rename_board` — `{ boardId?, title }`

### Read & Inspect
- `get_board_graph` — `{ detail?: "summary" | "full", kinds?: string[] }`
- `get_board_outline` — `{}` → returns clean Markdown outline of the active board.
- `get_selection_and_viewport` — `{}` → returns currently selected element IDs and viewport bounds/zoom.
- `search_nodes` — `{ query, kind? }`

### Canvas Primitives
- `add_thought` — `{ title?, body?, bullets?, tint?, width?, height?, placement? }`
  - `tint`: `cardWhite` | `slate` | `indigo` | `blue` | `emerald` | `amber` | `rose` | `violet` | `charcoal`
- `update_thought` — `{ nodeId, title?, body?, bullets?, appendBullets? }`
- `add_frame` — `{ title, tint?, childIds?, xywh?, placement? }`
- `add_mindmap` — `{ tree: { text, children?: [...] }, layoutType?: "right" | "left" | "balance", placement? }`
- `add_prototype` — `{ title?, html, width?, height?, placement? }` (runs in `sandbox="allow-scripts"` iframe)
- `update_prototype` — `{ embedId, html }` (hot-updates live interactive prototype)
- `add_bookmark` — `{ url, title?, description?, placement? }`
- `link_nodes` — `{ fromId, toId, label?, style?: "curve" | "orthogonal" | "straight" }`
- `delete_elements` — `{ ids: string[] }`

### Atomic Batch & Camera
- `batch_apply` — `{ operations: [{ op, tempId?, args }], fitViewport?: boolean }`
  - Reference previously created items in the same batch via `"$tempId"`, mindmap root via `"$tempId.root"`, or prototype embed block via `"$tempId.embed"`.
- `focus_viewport` — `{ target: "fit_all" | nodeId | nodeId[] }`

---

## 4. End-to-End Examples

### Read current board outline
```bash
node thinkboard-cdp.mjs call get_board_outline
```

### Spin up a Lean Canvas board
```bash
node thinkboard-cdp.mjs call create_board '{"title":"AI Code Reviewer","paradigmId":"lean-canvas","mode":"blank"}'
```

### Build a 2-stage flow with auto-wrapped frames & arrow in 1 call
```bash
node thinkboard-cdp.mjs call batch_apply --stdin <<'JSON'
{
  "fitViewport": true,
  "operations": [
    {
      "op": "add_thought",
      "tempId": "n1",
      "args": {
        "title": "Core Bottleneck",
        "bullets": ["Manual handoff between whiteboard and coding agent", "Lost spatial structure"],
        "placement": [0, 0, 360, 220]
      }
    },
    {
      "op": "add_frame",
      "tempId": "f1",
      "args": { "title": "01 · Problem", "tint": "rose", "childIds": ["$n1"] }
    },
    {
      "op": "add_thought",
      "tempId": "n2",
      "args": {
        "title": "WebMCP + CDP Bridge",
        "bullets": ["Direct browser tool invocation", "Zero backend server required"],
        "placement": { "near": "$n1", "side": "right", "gap": 120 }
      }
    },
    {
      "op": "add_frame",
      "tempId": "f2",
      "args": { "title": "02 · Solution", "tint": "emerald", "childIds": ["$n2"] }
    },
    {
      "op": "link_nodes",
      "args": { "fromId": "$f1", "toId": "$f2", "label": "solved by", "style": "curve" }
    }
  ]
}
JSON
```

### Capture a visual screenshot to verify layout
```bash
node thinkboard-cdp.mjs screenshot /tmp/thinkboard-check.png
```
