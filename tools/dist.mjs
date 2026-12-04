// Copies the public site into dist/ for Cloudflare Workers Builds (wrangler.jsonc → assets.directory).
// Only what visitors and crawlers should get: pages, css, js, assets and the files tools/build.mjs writes.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'dist');
const PUBLIC = [
  'index.html', 'ash-hollow.html', 'the-deep.html', 'survivors.html', 'tower-defense.html',
  'css', 'js', 'assets', '.well-known',
  '_headers', 'robots.txt', 'sitemap.xml', 'llms.txt', 'llms-full.txt', 'ai.txt',
];

fs.rmSync(OUT, { recursive: true, force: true });
for (const p of PUBLIC) fs.cpSync(path.join(ROOT, p), path.join(OUT, p), { recursive: true });
const count = (d) => fs.readdirSync(d, { withFileTypes: true }).reduce((n, e) => n + (e.isDirectory() ? count(path.join(d, e.name)) : 1), 0);
console.log(`dist/  ${count(OUT)} files`);
