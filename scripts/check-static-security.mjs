import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';

const root = process.cwd();
const errors = [];
const htmlFiles = [];


async function walk(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    if (['.git', 'node_modules', 'playwright-report', 'test-results'].includes(entry.name)) continue;
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) await walk(fullPath);
    else if (entry.isFile() && entry.name.toLowerCase().endsWith('.html')) htmlFiles.push(fullPath);
  }
}

function report(file, message) {
  errors.push(path.relative(root, file) + ': ' + message);
}

try {
  await walk(root);
} catch (err) {
  const message = err instanceof Error ? err.message : String(err);
  console.error(`Static security check failed: ${message}`);
  process.exitCode = 1;
}

for (const file of htmlFiles) {
  const html = await readFile(file, 'utf8');

  for (const match of html.matchAll(/<script\b[^>]*\bsrc\s*=\s*["'](https?:\/\/[^"']+)["'][^>]*>/gi)) {
    const tag = match[0];
    if (!/\bintegrity\s*=\s*["']sha(256|384|512)-/i.test(tag)) {
      report(file, 'External script is missing SRI integrity: ' + match[1]);
    }
    if (!/\bcrossorigin\s*=\s*["']anonymous["']/i.test(tag)) {
      report(file, 'External SRI script should declare crossorigin="anonymous": ' + match[1]);
    }
  }

  for (const match of html.matchAll(/<script\b[^>]*type\s*=\s*["']importmap["'][^>]*>([\s\S]*?)<\/script>/gi)) {
    let importMap;
    try {
      importMap = JSON.parse(match[1]);
    } catch {
      report(file, 'Import map is not valid JSON.');
      continue;
    }

    const mappings = Object.values(importMap.imports ?? {});
    for (const target of mappings) {
      if (typeof target !== 'string' || !target.startsWith('https://')) continue;
      let pinnedJsDelivrPackage = false;
      try {
        const url = new URL(target);
        const pinnedJsDelivrPackage =
          url.protocol === 'https:' &&
          url.hostname === 'cdn.jsdelivr.net' &&
          /^\/npm\/(?:@[a-z0-9-~][a-z0-9-._~]*\/)?[a-z0-9-._~]*@\d+\. \d+\. \d+(?:-[a-z0-9.-])?\//.test(url.pathname);
      } catch {
        pinnedJsDelivrPackage = false;
      }

      if (!pinnedJsDelivrPackage) {
        report(file, 'External import-map URL is not an allowlisted, version-pinned jsDelivr package: ' + target);
      }
    }
  }

  const hasRemote3DModel = ['loadAsync(', 'load(', 'fetch('].some((fn) => {
    const idx = html.indexOf(fn);
    if (idx === -1) return false;
    const snippet = html.slice(idx + fn.length, idx + fn.length + 300).toLowerCase();
    const hasHttp = snippet.includes('https://') || snippet.includes('http://');
    const hasModelExt = ['.vrm', '.glb', '.gltf'].some((ext) => snippet.includes(ext));
    return hasHttp && hasModelExt;
  });

  if (hasRemote3DModel) {
    report(file, '3D model is loaded from a remote URL; vendor it locally or pin and review an immutable asset revision.');
  }

  if (/<iframe\b(?=[^>]*\bsrc\s*=)[^>]*\btitle\s*=\s*["']\s*["']/i.test(html)) {
    report(file, 'Iframe with src has an empty title attribute.');
  }

  //改用字串拆解 <iframe> 標籤與屬性來檢查「有 src 屬性且 title 為空字串」的 <iframe>
  const hasEmptyTitleIframeWithSrc = (source) => {
    const lower = source.toLowerCase();
    let pos = 0;

    while ((pos = lower.indexOf('<iframe', pos)) !== -1) {
      const tagEnd = source.indexOf('>', pos + 7);
      if (tagEnd === -1) break;

      const tagContent = source.slice(pos + 7, tagEnd);
      const hasSrc = /\bsrc\s*=/.test(tagContent);
      const hasEmptyTitle = /\btitle\s*=\s*(?:""|'')/.test(tagContent);

      if (hasSrc && hasEmptyTitle) {
        return true;
      }

      pos = tagEnd + 1;
    }

    return false;
  };

  if (hasEmptyTitleIframeWithSrc(html)) {
    report(file, 'Iframe with src has an empty title attribute.');
  }
}

if (errors.length) {
  console.error('Static security audit failed:');
  for (const error of errors) console.error(' - ' + error);
  process.exit(1);
}

console.log('Static security audit passed for ' + htmlFiles.length + ' HTML files.');
