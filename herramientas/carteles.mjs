// Imágenes de las historias para los README: node herramientas/carteles.mjs [slug...]
// Escribe assets/historias/<slug>-<idioma>.png. Necesita playwright con Chromium.
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { chromium } from 'playwright';
import { historia, HISTORIAS } from '../historias/historia.mjs';

const RAIZ = path.resolve(import.meta.dirname, '..');
const D = JSON.parse(fs.readFileSync(path.join(RAIZ, 'datos/historias.json'), 'utf8'));
const slugs = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(HISTORIAS);
const srv = http.createServer((q, r) => {
  const m = q.url.match(/^\/_\/([\w-]+)\/(es|en)$/);
  if (m) { r.setHeader('content-type', 'text/html; charset=utf-8'); return r.end(`<!doctype html><html lang="${m[2]}"><link rel="stylesheet" href="/assets/css/fuentes.css"><link rel="stylesheet" href="/assets/css/historias.css"><body style="margin:0">${historia(m[1], D, m[2], { cartel: true })}</body></html>`); }
  const f = path.join(RAIZ, path.normalize(q.url));
  if (!fs.existsSync(f)) { r.statusCode = 404; return r.end(); }
  if (f.endsWith('.css')) r.setHeader('content-type', 'text/css');
  r.end(fs.readFileSync(f));
}).listen(0);
const b = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {});
const p = await b.newPage({ viewport: { width: 1600, height: 1000 } });
const mini = await b.newPage({ viewport: { width: 1600, height: 840 }, deviceScaleFactor: .5 });   // portada del inicio
fs.mkdirSync(path.join(RAIZ, 'assets/historias'), { recursive: true });
for (const s of slugs) for (const l of ['es', 'en']) {
  await p.goto(`http://127.0.0.1:${srv.address().port}/_/${s}/${l}`);
  await p.evaluate(() => document.fonts.ready);
  await p.locator('.historia').screenshot({ path: path.join(RAIZ, `assets/historias/${s}-${l}.png`) });
  await p.screenshot({ path: path.join(RAIZ, `assets/historias/${s}-${l}-og.jpg`), type: 'jpeg', quality: 84, clip: { x: 0, y: 0, width: 1600, height: 840 } });
  await mini.goto(`http://127.0.0.1:${srv.address().port}/_/${s}/${l}`);
  await mini.evaluate(() => document.fonts.ready);
  await mini.screenshot({ path: path.join(RAIZ, `assets/historias/${s}-${l}-mini.jpg`), type: 'jpeg', quality: 86 });
  console.log(s, l);
}
await b.close(); srv.close();
