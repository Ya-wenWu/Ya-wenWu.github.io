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

await walk(root);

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

  if (/(?:loadAsync|load|fetch)\s*\(\s*['"\x60]https?:\/\/[^'"\x60]+\.(?:vrm|glb|gltf)(?:[?#][^'"\x60]*)?['"\x60]/i.test(html)) {
    report(file, '3D model is loaded from a remote URL; vendor it locally or pin and review an immutable asset revision.');
  }

  if (/<iframe\b(?=[^>]*\bsrc\s*=)[^>]*\btitle\s*=\s*["']\s*["']/i.test(html)) {
    report(file, 'Iframe with src has an empty title attribute.');
  }
}

if (errors.length) {
  console.error('Static security audit failed:');
  for (const error of errors) console.error(' - ' + error);
  process.exit(1);
}

console.log('Static security audit passed for ' + htmlFiles.length + ' HTML files.');
