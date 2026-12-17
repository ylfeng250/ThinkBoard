#!/usr/bin/env node
/**
 * 使用 Cloudflare 官方 `cf` CLI + Pages Direct Upload API 部署 dist/ 到 Cloudflare Pages
 */
import { execFileSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const PROJECT_NAME = process.env.CF_PAGES_PROJECT || 'thinkboard';
const DIST_DIR = path.resolve(process.cwd(), 'dist');
const BRANCH = process.env.CF_PAGES_BRANCH || 'main';

const MIME_MAP = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.wasm': 'application/wasm',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
};

function getMimeType(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  return MIME_MAP[ext] || 'application/octet-stream';
}

function walkFiles(dir, baseDir = dir) {
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(fullPath, baseDir));
    } else if (entry.isFile()) {
      const relPath =
        '/' + path.relative(baseDir, fullPath).split(path.sep).join('/');
      results.push({ fullPath, relPath });
    }
  }
  return results;
}

function runCfJson(args) {
  const out = execFileSync('cf', ['-q', ...args], {
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  return JSON.parse(out);
}

async function cfUploadFetch(endpoint, jwt, body) {
  const res = await fetch(`https://api.cloudflare.com/client/v4${endpoint}`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${jwt}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });
  const data = await res.json();
  if (!res.ok || data.success === false) {
    throw new Error(
      `${endpoint} failed (${res.status}): ${JSON.stringify(data)}`
    );
  }
  return data.result;
}

async function main() {
  if (!fs.existsSync(DIST_DIR)) {
    throw new Error('找不到 dist/ 目录，请先运行 pnpm build');
  }

  const allFiles = walkFiles(DIST_DIR);
  const manifest = {};
  const assetMap = new Map();

  for (const { fullPath, relPath } of allFiles) {
    if (relPath === '/_headers' || relPath === '/_redirects') continue;
    const buf = fs.readFileSync(fullPath);
    const b64 = buf.toString('base64');
    const ext = path.extname(relPath).replace(/^\./, '').toLowerCase();
    const key = crypto
      .createHash('sha256')
      .update(b64 + ext)
      .digest('hex')
      .slice(0, 32);

    manifest[relPath] = key;
    if (!assetMap.has(key)) {
      assetMap.set(key, {
        key,
        value: b64,
        metadata: { contentType: getMimeType(relPath) },
        base64: true,
      });
    }
  }

  console.log(
    `准备部署 ${Object.keys(manifest).length} 个静态文件到 Pages 项目 "${PROJECT_NAME}"...`
  );

  // 1. 获取项目信息 & 上传令牌
  const project = runCfJson(['pages', 'projects', 'get', PROJECT_NAME]);
  const { jwt } = runCfJson([
    'pages',
    'projects',
    'get-upload-token',
    PROJECT_NAME,
  ]);
  if (!jwt) {
    throw new Error('未能从 cf CLI 获取 Pages 上传 token');
  }

  // 2. 检查缺失资源
  const allHashes = Array.from(assetMap.keys());
  const missingHashes = await cfUploadFetch(
    '/pages/assets/check-missing',
    jwt,
    { hashes: allHashes }
  );

  // 3. 分批上传缺失文件（控制单批 payload 大小）
  if (missingHashes.length > 0) {
    console.log(`正在上传 ${missingHashes.length} 个新资源文件...`);
    let batch = [];
    let batchBytes = 0;
    const MAX_BYTES = 18 * 1024 * 1024;
    const flush = async () => {
      if (!batch.length) return;
      await cfUploadFetch('/pages/assets/upload', jwt, batch);
      batch = [];
      batchBytes = 0;
    };
    for (const h of missingHashes) {
      const item = assetMap.get(h);
      const sz = item.value.length;
      if (batch.length >= 15 || (batch.length > 0 && batchBytes + sz > MAX_BYTES)) {
        await flush();
      }
      batch.push(item);
      batchBytes += sz;
    }
    await flush();
  } else {
    console.log('所有静态资源均已缓存，无需重复上传。');
  }

  // 4. 注册哈希集合
  await cfUploadFetch('/pages/assets/upsert-hashes', jwt, {
    hashes: allHashes,
  });

  // 5. 获取当前 git commit 信息
  let commitHash = '';
  let commitMessage = '';
  try {
    commitHash = execFileSync('git', ['rev-parse', 'HEAD'], {
      encoding: 'utf8',
    }).trim();
    commitMessage = execFileSync('git', ['log', '-1', '--pretty=%s'], {
      encoding: 'utf8',
    }).trim();
  } catch {
    // ignore
  }

  // 6. 创建正式部署
  const deployArgs = [
    'pages',
    'projects',
    'deployments',
    'create',
    PROJECT_NAME,
    '--branch',
    BRANCH,
    '--manifest',
    JSON.stringify(manifest),
  ];
  if (commitHash) deployArgs.push('--commit-hash', commitHash);
  if (commitMessage) deployArgs.push('--commit-message', commitMessage);

  console.log('正在触发 Cloudflare Pages 正式发布...');
  const deployment = runCfJson(deployArgs);

  console.log('\n✅ 部署成功！');
  console.log(`- 正式地址: https://${project.subdomain}`);
  console.log(`- 本次预览: ${deployment.url}`);
  console.log(`- 部署 ID : ${deployment.id}`);
}

main().catch(err => {
  console.error('❌ 部署失败:', err instanceof Error ? err.message : err);
  process.exit(1);
});
