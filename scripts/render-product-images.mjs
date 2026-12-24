// Merender gambar produk (2 sudut per komponen) ke public/images/products
// memakai Vite dev server + Chrome headless (CDP).
// Jalankan: node scripts/render-product-images.mjs
import { createServer } from 'vite';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const outDir = path.join(root, 'public/images/products');
const SIZE = 720;
const PORT = 9333;
const DELAY = (ms) => new Promise((r) => setTimeout(r, ms));

const chrome = [
  process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
].find((p) => p && fs.existsSync(p));
if (!chrome) throw new Error('Chrome tidak ditemukan. Set CHROME_PATH.');

const parts = JSON.parse(fs.readFileSync(path.join(import.meta.dirname, 'render-product-images/parts.json'), 'utf8'));

fs.mkdirSync(outDir, { recursive: true });
const server = await createServer({ root, logLevel: 'error', server: { port: 5199 } });
await server.listen();
const base = server.resolvedUrls.local[0];
const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'bikeverse-render-'));
const browser = spawn(
  chrome,
  [
    '--headless=new',
    `--remote-debugging-port=${PORT}`,
    `--user-data-dir=${userDataDir}`,
    `--window-size=${SIZE},${SIZE}`,
    '--hide-scrollbars',
    '--no-first-run',
    '--no-default-browser-check',
    '--enable-unsafe-swiftshader',
    '--use-angle=swiftshader',
    'about:blank',
  ],
  { stdio: 'ignore' },
);

let ws;
try {
  const wsUrl = await (async () => {
    for (let i = 0; i < 150; i++) {
      try {
        const list = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json();
        const page = list.find((t) => t.type === 'page');
        if (page?.webSocketDebuggerUrl) return page.webSocketDebuggerUrl;
      } catch {}
      await DELAY(150);
    }
    throw new Error('Chrome DevTools tidak merespons.');
  })();

  ws = new WebSocket(wsUrl);
  await new Promise((resolve, reject) => {
    ws.addEventListener('open', resolve, { once: true });
    ws.addEventListener('error', () => reject(new Error('Gagal terhubung ke Chrome DevTools.')), { once: true });
  });

  let seq = 0;
  const pending = new Map();
  ws.addEventListener('message', (ev) => {
    const msg = JSON.parse(ev.data);
    if (msg.id && pending.has(msg.id)) {
      const { resolve, reject } = pending.get(msg.id);
      pending.delete(msg.id);
      if (msg.error) reject(new Error(msg.error.message));
      else resolve(msg.result);
    }
  });
  const send = (method, params = {}) =>
    new Promise((resolve, reject) => {
      const id = ++seq;
      pending.set(id, { resolve, reject });
      ws.send(JSON.stringify({ id, method, params }));
    });
  const evaluate = async (expression, awaitPromise = false) => {
    const r = await send('Runtime.evaluate', { expression, awaitPromise, returnByValue: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text);
    return r.result.value;
  };
  const waitFor = async (expression, timeoutMs) => {
    const start = Date.now();
    while (Date.now() - start < timeoutMs) {
      try {
        if (await evaluate(expression)) return;
      } catch {}
      await DELAY(200);
    }
    throw new Error(`Timeout menunggu: ${expression}`);
  };

  await send('Page.enable');
  await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: SIZE, height: SIZE, deviceScaleFactor: 1, mobile: false });
  await send('Page.navigate', { url: `${base}scripts/render-product-images/index.html` });
  await waitFor('window.__ready === true', 120000);

  for (const part of parts) {
    for (const variant of [0, 1]) {
      await evaluate(`window.__render(${JSON.stringify(part)}, ${variant})`, true);
      const { data } = await send('Page.captureScreenshot', {
        format: 'png',
        clip: { x: 0, y: 0, width: SIZE, height: SIZE, scale: 1 },
      });
      const file = `${part}-${variant + 1}.png`;
      fs.writeFileSync(path.join(outDir, file), Buffer.from(data, 'base64'));
      console.log(`tersimpan: ${file}`);
    }
  }
} finally {
  try {
    ws?.close();
  } catch {}
  browser.kill();
  await server.close();
  await DELAY(300);
  fs.rmSync(userDataDir, { recursive: true, force: true });
}
