/**
 * ThinkBoard dep-graph analyzer.
 *
 * Usage (Node >= 22.6, native TS type stripping):
 *   node tools/dep-graph/analyze.ts <blocksuite-root> [outDir]
 *
 * Scans every package.json under <blocksuite-root> (excluding node_modules),
 * builds the workspace dependency graph, computes the closure of keep.json,
 * and writes:
 *   <outDir>/dep-graph.md       Mermaid graph + tables
 *   <outDir>/dep-graph.dot      Graphviz
 *   <outDir>/packages.csv       one row per workspace package
 *   <outDir>/third-party.csv    third-party deps with usage count
 */
import { readdirSync, readFileSync, statSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join, relative, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

type Pkg = {
  name: string;
  dir: string; // relative to root
  version: string;
  license: string;
  ws: string[]; // workspace deps (deps + peer)
  wsDev: string[]; // workspace devDeps
  ext: Record<string, string>; // third-party deps (deps + peer)
  srcFiles: number;
  srcBytes: number;
};

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(process.argv[2] ?? '.cache/affine-upstream/blocksuite');
const outDir = resolve(process.argv[3] ?? 'docs');
const cfg = JSON.parse(readFileSync(join(here, 'keep.json'), 'utf8')) as {
  keep: string[];
  dropCandidates: string[];
};

const SKIP_DIRS = new Set(['node_modules', 'dist', '.git', '__tests__', 'docs-site']);

function walk(dir: string, onPkg: (p: string) => void) {
  for (const ent of readdirSync(dir, { withFileTypes: true })) {
    if (!ent.isDirectory()) continue;
    if (SKIP_DIRS.has(ent.name) || ent.name.startsWith('.')) continue;
    const full = join(dir, ent.name);
    if (existsSync(join(full, 'package.json'))) onPkg(full);
    walk(full, onPkg);
  }
}

function srcStats(dir: string): { files: number; bytes: number } {
  let files = 0;
  let bytes = 0;
  const rec = (d: string) => {
    if (!existsSync(d)) return;
    for (const ent of readdirSync(d, { withFileTypes: true })) {
      const f = join(d, ent.name);
      if (ent.isDirectory()) {
        if (ent.name === 'node_modules' || ent.name === '__tests__') continue;
        rec(f);
      } else if (/\.(ts|tsx|css|js)$/.test(ent.name) && !/\.(spec|test)\./.test(ent.name)) {
        files++;
        bytes += statSync(f).size;
      }
    }
  };
  rec(join(dir, 'src'));
  return { files, bytes };
}

const pkgs = new Map<string, Pkg>();
walk(root, dir => {
  const j = JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8'));
  if (!j.name) return;
  const isWs = (v: unknown) => String(v).startsWith('workspace:');
  const deps = { ...(j.dependencies ?? {}), ...(j.peerDependencies ?? {}) } as Record<string, string>;
  const dev = (j.devDependencies ?? {}) as Record<string, string>;
  const s = srcStats(dir);
  pkgs.set(j.name, {
    name: j.name,
    dir: relative(root, dir),
    version: j.version ?? '',
    license: j.license ?? '',
    ws: Object.keys(deps).filter(k => isWs(deps[k])).sort(),
    wsDev: Object.keys(dev).filter(k => isWs(dev[k])).sort(),
    ext: Object.fromEntries(Object.entries(deps).filter(([, v]) => !isWs(v))),
    srcFiles: s.files,
    srcBytes: s.bytes,
  });
});

// ---- closure ---------------------------------------------------------------
const unknown = cfg.keep.filter(n => !pkgs.has(n));
const closure = new Set<string>();
const via = new Map<string, string>(); // first parent that pulled a package in
const queue = cfg.keep.filter(n => pkgs.has(n));
for (const n of queue) closure.add(n);
while (queue.length) {
  const n = queue.shift()!;
  for (const d of pkgs.get(n)!.ws) {
    if (!pkgs.has(d) || closure.has(d)) continue;
    closure.add(d);
    via.set(d, n);
    queue.push(d);
  }
}
const pulledIn = [...closure].filter(n => !cfg.keep.includes(n)).sort();
const dropped = [...pkgs.keys()].filter(n => !closure.has(n)).sort();
const chain = (n: string) => {
  const c = [n];
  let cur = n;
  while (via.has(cur)) {
    cur = via.get(cur)!;
    c.unshift(cur);
  }
  return c.join(' → ');
};

// reverse deps (within whole workspace)
const rdeps = new Map<string, string[]>();
for (const p of pkgs.values())
  for (const d of p.ws) rdeps.set(d, [...(rdeps.get(d) ?? []), p.name]);

// third-party usage within closure vs whole
const extUsage = new Map<string, { all: number; closure: number; range: string }>();
for (const p of pkgs.values())
  for (const [k, v] of Object.entries(p.ext)) {
    const e = extUsage.get(k) ?? { all: 0, closure: 0, range: v };
    e.all++;
    if (closure.has(p.name)) e.closure++;
    extUsage.set(k, e);
  }

// ---- output ----------------------------------------------------------------
mkdirSync(outDir, { recursive: true });
const short = (n: string) => n.replace('@blocksuite/', '').replace(/^affine-/, '');
const id = (n: string) => short(n).replace(/[^a-zA-Z0-9]/g, '_');
const kb = (b: number) => (b / 1024).toFixed(0);
const sum = (names: Iterable<string>) => {
  let f = 0, b = 0;
  for (const n of names) { f += pkgs.get(n)!.srcFiles; b += pkgs.get(n)!.srcBytes; }
  return { f, b };
};
const all = sum(pkgs.keys());
const cl = sum(closure);

// DOT
let dot = 'digraph blocksuite {\n  rankdir=LR; node [shape=box, fontsize=10];\n';
for (const p of pkgs.values()) {
  const color = cfg.keep.includes(p.name) ? 'palegreen' : closure.has(p.name) ? 'khaki' : 'lightgray';
  dot += `  "${short(p.name)}" [style=filled, fillcolor=${color}];\n`;
  for (const d of p.ws) dot += `  "${short(p.name)}" -> "${short(d)}";\n`;
}
dot += '}\n';
writeFileSync(join(outDir, 'dep-graph.dot'), dot);

// CSV
const csv = [
  'name,dir,license,status,ws_deps,ws_rdeps,third_party,src_files,src_kb',
  ...[...pkgs.values()].sort((a, b) => a.name.localeCompare(b.name)).map(p =>
    [
      p.name, p.dir, p.license,
      cfg.keep.includes(p.name) ? 'keep' : closure.has(p.name) ? 'pulled-in' : 'drop',
      p.ws.length, (rdeps.get(p.name) ?? []).length,
      `"${Object.keys(p.ext).join(' ')}"`, p.srcFiles, kb(p.srcBytes),
    ].join(',')
  ),
].join('\n');
writeFileSync(join(outDir, 'packages.csv'), csv + '\n');
writeFileSync(
  join(outDir, 'third-party.csv'),
  ['package,range,used_by_all,used_by_closure',
    ...[...extUsage.entries()].sort((a, b) => b[1].all - a[1].all).map(([k, v]) => `${k},${v.range},${v.all},${v.closure}`),
  ].join('\n') + '\n'
);

// Markdown
const layer = (n: string) => pkgs.get(n)!.dir.split('/').slice(0, 2).join('/');
const groups = new Map<string, string[]>();
for (const n of pkgs.keys()) groups.set(layer(n), [...(groups.get(layer(n)) ?? []), n]);
let mm = 'flowchart LR\n';
for (const [g, ns] of [...groups.entries()].sort()) {
  mm += `  subgraph ${g.replace(/[^a-zA-Z0-9]/g, '_')}["${g}"]\n`;
  for (const n of ns.sort()) mm += `    ${id(n)}["${short(n)}"]\n`;
  mm += '  end\n';
}
for (const p of pkgs.values()) for (const d of p.ws) if (pkgs.has(d)) mm += `  ${id(p.name)} --> ${id(d)}\n`;
mm += '  classDef keep fill:#c8f7c5\n  classDef pulled fill:#fff3b0\n  classDef drop fill:#e5e5e5\n';
mm += `  class ${cfg.keep.filter(n => pkgs.has(n)).map(id).join(',')} keep\n`;
if (pulledIn.length) mm += `  class ${pulledIn.map(id).join(',')} pulled\n`;
if (dropped.length) mm += `  class ${dropped.map(id).join(',')} drop\n`;

const md = `# BlockSuite 包依赖图

> 由 \`node tools/dep-graph/analyze.ts ${relative(process.cwd(), root)}\` 自动生成，请勿手改。
> 白名单：[tools/dep-graph/keep.json](../tools/dep-graph/keep.json)

## 汇总

| 项 | 包数 | 源码文件 | 源码体积 (KB) |
|---|---|---|---|
| 全部工作区包 | ${pkgs.size} | ${all.f} | ${kb(all.b)} |
| 白名单 | ${cfg.keep.length - unknown.length} | | |
| 依赖闭包（白名单 + 被拉进来的） | ${closure.size} | ${cl.f} | ${kb(cl.b)} |
| 可删除 | ${dropped.length} | ${all.f - cl.f} | ${kb(all.b - cl.b)} |
${unknown.length ? `\n**白名单里不存在的包名**：${unknown.join(', ')}\n` : ''}
## 被白名单间接拉进来的包

| 包 | 引入链 |
|---|---|
${pulledIn.map(n => `| ${n} | ${chain(n)} |`).join('\n') || '| — | — |'}

## 计划删除候选的检查

| 候选 | 是否在闭包中 | 引入链 / 被谁依赖 |
|---|---|---|
${cfg.dropCandidates.map(n => !pkgs.has(n) ? `| ${n} | 不存在 | |` : `| ${n} | ${closure.has(n) ? '**是**' : '否'} | ${closure.has(n) ? chain(n) : (rdeps.get(n) ?? []).map(short).join(', ')} |`).join('\n')}

## 可直接删除的包（不在闭包中）

${dropped.map(n => `- ${n}（${pkgs.get(n)!.dir}）`).join('\n')}

## 闭包中第三方依赖（按使用次数）

| 依赖 | 版本范围 | 闭包内使用次数 | 全部使用次数 |
|---|---|---|---|
${[...extUsage.entries()].filter(([, v]) => v.closure > 0).sort((a, b) => b[1].closure - a[1].closure).map(([k, v]) => `| ${k} | ${v.range} | ${v.closure} | ${v.all} |`).join('\n')}

## 全部包

| 包 | 目录 | 许可证 | 状态 | 工作区依赖数 | 被依赖数 | 源码 KB |
|---|---|---|---|---|---|---|
${[...pkgs.values()].sort((a, b) => a.dir.localeCompare(b.dir)).map(p => `| ${p.name} | ${p.dir} | ${p.license} | ${cfg.keep.includes(p.name) ? 'keep' : closure.has(p.name) ? 'pulled-in' : 'drop'} | ${p.ws.length} | ${(rdeps.get(p.name) ?? []).length} | ${kb(p.srcBytes)} |`).join('\n')}

## 依赖图

绿色 = 白名单，黄色 = 被间接拉入，灰色 = 可删除。

\`\`\`mermaid
${mm}\`\`\`
`;
writeFileSync(join(outDir, 'dep-graph.md'), md);

console.log(`packages: ${pkgs.size}, keep: ${cfg.keep.length}, closure: ${closure.size}, droppable: ${dropped.length}`);
if (unknown.length) console.log(`unknown keep names: ${unknown.join(', ')}`);
console.log(`pulled in: ${pulledIn.join(', ') || '-'}`);
console.log(`drop candidates in closure: ${cfg.dropCandidates.filter(n => closure.has(n)).join(', ') || '-'}`);
