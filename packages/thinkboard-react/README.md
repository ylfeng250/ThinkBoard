# thinkboard-react

Drop-in React infinite thinking whiteboard component powered by [`thinkboard-core`](https://www.npmjs.com/package/thinkboard-core).

- **Dual-Mode**: Infinite Canvas + Linear Document
- **Rich Primitives**: Notes, Frames, Mindmaps, Connectors, Bookmarks, Sandboxed HTML Prototypes
- **10 Built-in Thinking Paradigm Templates** (EN / 中文 bilingual)
- **Scoped Studio CSS**: Zero pollution of host `html`, `body`, or global styles
- **Lossless Local Save & Restore** (`.thinkboard.json`) + **WebMCP** for Coding Agents

## Install

```bash
npm install thinkboard-react
```

## Quick Start

```tsx
import 'thinkboard-react/style.css';
import { ThinkBoard } from 'thinkboard-react';

export default function App() {
  return (
    <div style={{ width: '100%', height: '100vh' }}>
      <ThinkBoard
        dbName="my-app-boards"
        defaultTheme="light"
        defaultLocale="en-US"
        onReady={api => {
          console.log('Board outline:', api.getOutline());
        }}
      />
    </div>
  );
}
```

## Embedded Single-Board Mode

```tsx
<div style={{ height: 680, borderRadius: 12, overflow: 'hidden' }}>
  <ThinkBoard
    dbName="embedded-canvas"
    showSidebar={false}
    seedParadigms={false}
    onGraphChange={graph => console.log(graph.nodes.length)}
  />
</div>
```

## Next.js App Router (Client-Only)

`thinkboard-react` includes the `'use client'` directive and relies on browser DOM / IndexedDB. In Next.js, load it with `dynamic(..., { ssr: false })`:

```tsx
'use client';
import dynamic from 'next/dynamic';
import 'thinkboard-react/style.css';

const ThinkBoard = dynamic(
  () => import('thinkboard-react').then(m => m.ThinkBoard),
  { ssr: false }
);
```

## License

Apache-2.0 — see [LICENSE](./LICENSE) and [NOTICE](./NOTICE).
