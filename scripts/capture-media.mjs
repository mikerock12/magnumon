// Captura telas reais do Magnumon 2.0.0 rodando em Chrome sob a mesma CSP estrita do portal
// e gera o emblema oficial 256x256 + capturas 1280x720 (16:9) em docs/media/.

import fs from 'node:fs/promises';
import path from 'node:path';
import http from 'node:http';
import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';

const root = path.resolve(import.meta.dirname, '..');
const distDir = path.join(root, 'dist');
const outDir = path.join(root, 'docs', 'media');
await fs.mkdir(outDir, { recursive: true });

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js':   'application/javascript; charset=utf-8',
  '.css':  'text/css; charset=utf-8',
  '.png':  'image/png',
  '.json': 'application/json; charset=utf-8'
};

const STRICT_CSP = "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src 'self'; font-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'";

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://127.0.0.1');
  let rel = url.pathname === '/' ? '/index.html' : url.pathname;
  if (rel === '/favicon.ico') {
    res.writeHead(204);
    res.end();
    return;
  }
  if (rel === '/emblem-render.html') {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Content-Security-Policy': STRICT_CSP });
    res.end('<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><script type="module" src="/emblem-render.js"></script></head><body><canvas id="c" width="256" height="256"></canvas></body></html>');
    return;
  }
  if (rel === '/emblem-render.js') {
    res.writeHead(200, { 'Content-Type': 'application/javascript; charset=utf-8', 'Content-Security-Policy': STRICT_CSP });
    res.end(`
      import { getProtagonistSprite, drawMBall } from './src/engine/sprites.js';
      const c = document.getElementById('c');
      const ctx = c.getContext('2d');
      ctx.imageSmoothingEnabled = false;
      const g = ctx.createLinearGradient(0, 0, 256, 256);
      g.addColorStop(0, '#0e1f52'); g.addColorStop(1, '#1d56c4');
      ctx.fillStyle = g; ctx.fillRect(0, 0, 256, 256);
      ctx.strokeStyle = '#ffd847'; ctx.lineWidth = 10; ctx.strokeRect(8, 8, 240, 240);
      ctx.drawImage(getProtagonistSprite(false), 18, 24, 212, 212);
      const mb = document.createElement('canvas'); mb.width = 24; mb.height = 24;
      drawMBall(mb.getContext('2d'), 12, 12, 10, 'classic');
      ctx.drawImage(mb, 174, 168, 66, 66);
      window.__EMBLEM_DATA__ = c.toDataURL('image/png');
    `);
    return;
  }
  const filePath = path.join(distDir, rel.replace(/^\/+/, ''));
  try {
    const data = await fs.readFile(filePath);
    const ext = path.extname(filePath);
    res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream', 'Content-Security-Policy': STRICT_CSP });
    res.end(data);
  } catch {
    res.writeHead(404); res.end('Not found');
  }
});

await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const port = server.address().port;
const baseUrl = `http://127.0.0.1:${port}`;

const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const userDataDir = path.join(root, '.work', 'chrome-capture');
await fs.rm(userDataDir, { recursive: true, force: true });
await fs.mkdir(userDataDir, { recursive: true });

const cdpPort = 9229;
const chrome = spawn(chromePath, [
  '--headless=new',
  '--disable-gpu',
  '--no-sandbox',
  `--remote-debugging-port=${cdpPort}`,
  `--user-data-dir=${userDataDir}`,
  '--window-size=1280,720',
  'about:blank'
], { stdio: 'ignore' });

async function waitForCdp() {
  for (let i = 0; i < 40; i++) {
    try {
      const r = await fetch(`http://127.0.0.1:${cdpPort}/json/list`);
      if (r.ok) {
        const list = await r.json();
        const page = list.find(t => t.type === 'page' && t.webSocketDebuggerUrl);
        if (page) return page.webSocketDebuggerUrl;
      }
    } catch {}
    await new Promise(r => setTimeout(r, 200));
  }
  throw new Error('Chrome CDP não respondeu');
}

const wsUrl = await waitForCdp();
const ws = new WebSocket(wsUrl);
await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });

let nextId = 1;
const pending = new Map();
const errors = [];

ws.onmessage = (ev) => {
  const msg = JSON.parse(ev.data);
  if (msg.id && pending.has(msg.id)) {
    const { resolve, reject } = pending.get(msg.id);
    pending.delete(msg.id);
    if (msg.error) reject(new Error(msg.error.message));
    else resolve(msg.result);
  } else if (msg.method === 'Runtime.exceptionThrown') {
    errors.push(msg.params.exceptionDetails?.text || 'Runtime exception');
  } else if (msg.method === 'Log.entryAdded' && msg.params.entry?.level === 'error') {
    errors.push(msg.params.entry.text);
  }
};

function cdp(method, params = {}) {
  const id = nextId++;
  return new Promise((resolve, reject) => {
    pending.set(id, { resolve, reject });
    ws.send(JSON.stringify({ id, method, params }));
  });
}

const sleep = ms => new Promise(r => setTimeout(r, ms));
async function evalJs(expression) {
  const r = await cdp('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
  return r.result?.value;
}

async function snap(filename) {
  const { data } = await cdp('Page.captureScreenshot', { format: 'png' });
  const buf = Buffer.from(data, 'base64');
  const file = path.join(outDir, filename);
  await fs.writeFile(file, buf);
  return {
    file: filename,
    bytes: buf.length,
    width: buf.readUInt32BE(16),
    height: buf.readUInt32BE(20),
    sha256: createHash('sha256').update(buf).digest('hex')
  };
}

try {
  await cdp('Page.enable');
  await cdp('Runtime.enable');
  await cdp('Log.enable');
  await cdp('Emulation.setDeviceMetricsOverride', { width: 1280, height: 720, deviceScaleFactor: 1, mobile: false });

  // 1. Emblema 256x256
  await cdp('Page.navigate', { url: `${baseUrl}/emblem-render.html` });
  let emblemUrl = null;
  for (let i = 0; i < 20; i++) {
    emblemUrl = await evalJs('window.__EMBLEM_DATA__');
    if (emblemUrl) break;
    await sleep(200);
  }
  if (!emblemUrl) throw new Error('Emblema não renderizou. Erros: ' + errors.join(' | '));
  const emblemBuf = Buffer.from(emblemUrl.replace(/^data:image\/png;base64,/, ''), 'base64');
  await fs.writeFile(path.join(outDir, 'emblem.png'), emblemBuf);
  const emblemMeta = {
    file: 'emblem.png',
    bytes: emblemBuf.length,
    width: emblemBuf.readUInt32BE(16),
    height: emblemBuf.readUInt32BE(20),
    sha256: createHash('sha256').update(emblemBuf).digest('hex')
  };

  const waitFor = async (expr) => {
    for (let i = 0; i < 30; i++) {
      if (await evalJs(expr)) return true;
      await sleep(150);
    }
    return false;
  };

  // 2. Landing Page (botão Jogar + vitrine pixel art animada)
  await cdp('Page.navigate', { url: `${baseUrl}/index.html` });
  await waitFor(`document.querySelector('#magnumon-landing')?.dataset?.ready === '1'`);
  await evalJs('localStorage.clear();');
  await cdp('Page.reload');
  await sleep(250);
  await waitFor(`document.querySelector('#magnumon-landing')?.dataset?.ready === '1'`);
  await sleep(400);
  const capLanding = await snap('web-landing-2-0-0.png');

  // 3. Página dedicada play.html -> Tela Título
  await cdp('Page.navigate', { url: `${baseUrl}/play.html` });
  await waitFor(`Boolean(document.querySelector('.mg-canvas'))`);
  await evalJs(`localStorage.setItem('slt_magnumon_settings_v2', JSON.stringify({ version: 2, quality: 'high', shadows: true, weatherEffects: true, dynamicLighting: true, lang: 'pt-BR', textSpeed: 'fast', battleAnims: true, battleSpeed: 2, dayNightCycle: 'sunset', autoSave: true, showObjectiveHud: true, showDpad: 'auto', muted: true }));`);
  await cdp('Page.reload');
  await waitFor(`Boolean(document.querySelector('.mg-canvas'))`);
  await sleep(500);
  const capTitle = await snap('web-title-2-0-0.png');

  // 4. Iniciar aventura, avançar introdução e capturar Escolha do Inicial
  await evalJs(`document.querySelector('.mg-console .mg-btn--gold').click()`);
  await sleep(200);
  for (let i = 0; i < 4; i++) {
    await evalJs(`document.querySelector('.mg-console .mg-btn--gold')?.click()`);
    await sleep(180);
  }
  await sleep(300);

  // Escolher Polvix, avançar diálogos e entrar na batalha contra Rival Kai
  await evalJs(`document.querySelector('.mg-console .mg-btn--gold')?.click()`);
  await sleep(200);
  for (let i = 0; i < 5; i++) {
    await evalJs(`document.querySelector('.mg-console .mg-btn--gold')?.click()`);
    await sleep(180);
  }
  await sleep(450);

  // Disparar golpe Especial (Jato D'Água) para capturar batalha com VFX ativos!
  await evalJs(`document.querySelector('.mg-battle-btn')?.click()`);
  await sleep(200);
  await evalJs(`document.querySelectorAll('.mg-move-btn')[1]?.click()`);
  await sleep(280);
  const capBattle = await snap('web-battle-2-0-0.png');

  // 5. Capturar Mundo Aberto ao entardecer com sombras, lampiões acesos, objetivo HUD e iluminação!
  await sleep(1200);
  await evalJs(`
    const s = JSON.parse(localStorage.getItem('slt_magnumon_save_v1'));
    s.x = 14; s.y = 75; s.dir = 'down';
    localStorage.setItem('slt_magnumon_save_v1', JSON.stringify(s));
  `);
  await cdp('Page.reload');
  await sleep(250);
  await waitFor(`Boolean(document.querySelector('.mg-console .mg-btn--gold'))`);
  await sleep(300);
  await evalJs(`document.querySelector('.mg-console .mg-btn--gold')?.click()`);
  await sleep(250);
  await evalJs(`document.querySelector('.mg-console .mg-btn--gold')?.click()`);
  await sleep(450);
  const capOverworld = await snap('web-overworld-2-0-0.png');

  // 6. Abrir menu de Configurações durante o jogo e capturar
  await evalJs(`document.querySelectorAll('.mg-toolbar .mg-btn')[1]?.click()`);
  await sleep(350);
  const capSettings = await snap('web-settings-2-0-0.png');

  if (errors.length) {
    throw new Error('Erros no navegador sob CSP estrita: ' + errors.join(' | '));
  }

  console.log(JSON.stringify({
    emblemMeta,
    captures: [capLanding, capTitle, capBattle, capOverworld, capSettings],
    errors
  }, null, 2));
} finally {
  ws.close();
  chrome.kill();
  server.close();
  await fs.rm(userDataDir, { recursive: true, force: true }).catch(() => {});
}
