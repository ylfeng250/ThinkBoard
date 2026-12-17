#!/usr/bin/env node
/**
 * ThinkBoard i18n 工程化校验脚本：
 *  1. 校验 zh-CN / en-US 词典 key 完全对齐（无缺失、无多余、无空值）
 *  2. 校验 {{param}} 插值变量在各语言间完全一致
 *  3. 扫描 apps/web/src 与 packages/board-core/src 是否遗漏硬编码中文 UI 文案
 */
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const root = process.cwd();
const { zhCN } = await import(
  pathToFileURL(path.join(root, 'packages/i18n/src/locales/zh-CN.ts')).href
);
const { enUS } = await import(
  pathToFileURL(path.join(root, 'packages/i18n/src/locales/en-US.ts')).href
);

function flatten(obj, prefix = '') {
  const out = new Map();
  for (const [k, v] of Object.entries(obj)) {
    const key = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === 'object') {
      for (const [fk, fv] of flatten(v, key)) out.set(fk, fv);
    } else {
      out.set(key, String(v));
    }
  }
  return out;
}

function extractParams(str) {
  return [...str.matchAll(/\{\{(\w+)\}\}/g)].map(m => m[1]).sort();
}

const zhMap = flatten(zhCN);
const enMap = flatten(enUS);
const errors = [];

for (const [k, zhVal] of zhMap) {
  if (!enMap.has(k)) {
    errors.push(`[missing en-US] ${k}`);
    continue;
  }
  const enVal = enMap.get(k);
  if (!zhVal.trim()) errors.push(`[empty zh-CN] ${k}`);
  if (!enVal.trim()) errors.push(`[empty en-US] ${k}`);

  const zhParams = extractParams(zhVal).join(',');
  const enParams = extractParams(enVal).join(',');
  if (zhParams !== enParams) {
    errors.push(
      `[param mismatch] ${k}: zh-CN=[${zhParams}] vs en-US=[${enParams}]`
    );
  }
}

for (const k of enMap.keys()) {
  if (!zhMap.has(k)) errors.push(`[extra en-US] ${k}`);
}

// Scan source files for accidental hardcoded CJK strings (outside comments)
const SCAN_DIRS = [
  'apps/web/src',
  'packages/thinkboard-core/src',
  'packages/thinkboard-react/src',
];
const CJK_RE = /[\u4e00-\u9fff]/;

function walk(dir, files = []) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, ent.name);
    if (ent.isDirectory()) walk(p, files);
    else if (/\.(ts|tsx)$/.test(ent.name)) files.push(p);
  }
  return files;
}

for (const relDir of SCAN_DIRS) {
  const fullDir = path.join(root, relDir);
  if (!fs.existsSync(fullDir)) continue;
  for (const file of walk(fullDir)) {
    const lines = fs.readFileSync(file, 'utf8').split('\n');
    lines.forEach((raw, idx) => {
      const line = raw.replace(/\/\/.*$/, '');
      if (/^\s*\*/.test(line)) return;
      // Allow the explicit locale toggle label ('EN' : '中')
      if (line.includes("locale === 'zh-CN' ? 'EN' : '中'")) return;
      if (CJK_RE.test(line)) {
        errors.push(
          `[hardcoded CJK] ${path.relative(root, file)}:${idx + 1}: ${line.trim()}`
        );
      }
    });
  }
}

if (errors.length > 0) {
  console.error(`❌ i18n check failed with ${errors.length} issue(s):`);
  for (const e of errors) console.error('  ' + e);
  process.exit(1);
}

console.log(
  `✅ i18n check passed: ${zhMap.size} keys verified across zh-CN & en-US, 0 hardcoded CJK strings.`
);
