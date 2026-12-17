#!/usr/bin/env node
/**
 * Validates publishable NPM tarballs for `thinkboard-core` and `thinkboard-react`:
 *  1. Runs `pnpm pack` for each package into a temp directory
 *  2. Verifies published package.json has zero `workspace:` leaks in dependencies/peerDependencies
 *  3. Verifies required files (dist/index.js, dist/index.d.ts, dist/style.css, LICENSE, NOTICE, README.md)
 *  4. Verifies zero internal `@blocksuite/` or `@thinkboard/` type leaks in dist/index.d.ts
 *  5. Verifies `'use client'` banner & zero global html/body/#root leaks in thinkboard-react
 */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const root = process.cwd();
const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'thinkboard-pack-check-'));

function inspectPackage(relDir, pkgName) {
  const pkgDir = path.join(root, relDir);
  const out = execFileSync(
    'pnpm',
    ['pack', '--pack-destination', tmpDir],
    { cwd: pkgDir, encoding: 'utf8' }
  ).trim();
  const tgzPath = out.split(/\r?\n/).pop().trim();
  if (!fs.existsSync(tgzPath)) {
    throw new Error(`Tarball not found for ${pkgName}: ${tgzPath}`);
  }

  const extractDir = path.join(tmpDir, pkgName);
  fs.mkdirSync(extractDir, { recursive: true });
  execFileSync('tar', ['-xzf', tgzPath, '-C', extractDir]);

  const pkgRoot = path.join(extractDir, 'package');
  const manifest = JSON.parse(
    fs.readFileSync(path.join(pkgRoot, 'package.json'), 'utf8')
  );

  // Check zero workspace: protocol leaks in runtime dependencies / peers
  for (const field of ['dependencies', 'peerDependencies', 'optionalDependencies']) {
    for (const [dep, ver] of Object.entries(manifest[field] || {})) {
      if (String(ver).includes('workspace:')) {
        throw new Error(
          `[${pkgName}] Found unresolved workspace protocol in ${field}.${dep}: ${ver}`
        );
      }
    }
  }

  // Check required files
  for (const reqFile of [
    'dist/index.js',
    'dist/index.d.ts',
    'dist/style.css',
    'README.md',
    'LICENSE',
    'NOTICE',
  ]) {
    const full = path.join(pkgRoot, reqFile);
    if (!fs.existsSync(full)) {
      throw new Error(`[${pkgName}] Missing required file in tarball: ${reqFile}`);
    }
  }

  // Check zero internal type leaks in index.d.ts
  const dts = fs.readFileSync(path.join(pkgRoot, 'dist/index.d.ts'), 'utf8');
  if (dts.includes('@blocksuite/') || dts.includes('@thinkboard/')) {
    throw new Error(`[${pkgName}] dist/index.d.ts leaks internal workspace imports!`);
  }

  if (pkgName === 'thinkboard-react') {
    const js = fs.readFileSync(path.join(pkgRoot, 'dist/index.js'), 'utf8');
    if (!/^['"]use client['"];/.test(js)) {
      throw new Error(`[${pkgName}] dist/index.js missing 'use client' banner!`);
    }
    const css = fs.readFileSync(path.join(pkgRoot, 'dist/style.css'), 'utf8');
    if (/(^|[}\s])(html|body|#root)\s*\{/.test(css)) {
      throw new Error(`[${pkgName}] dist/style.css leaks global html/body/#root rules!`);
    }
  }

  const sizeKb = (fs.statSync(tgzPath).size / 1024).toFixed(1);
  console.log(
    `✅ ${pkgName}@${manifest.version} tarball verified (${sizeKb} kB, deps=${JSON.stringify(manifest.dependencies || {})})`
  );
  return { tgzPath, manifest };
}

try {
  inspectPackage('packages/thinkboard-core', 'thinkboard-core');
  inspectPackage('packages/thinkboard-react', 'thinkboard-react');
} finally {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}
