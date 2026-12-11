import { spawn } from 'node:child_process';
import { mkdir, rm, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const ROOT = process.cwd();
const CHROME =
  process.env.CHROME || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const PAGE = path.join(ROOT, 'public', 'biru-senja', 'index.html');
const OUT = path.join(ROOT, '.cache', 'template');
const PORT = Number(process.env.CDP_PORT || 9335);
const PROFILE = path.join(ROOT, '.cache', 'chrome-template-profile');
const W = 1280;
const H = 720;
const DPR = 2;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function getJson(url, init) {
  for (let i = 0; i < 100; i++) {
    try {
      const r = await fetch(url, init);
      if (r.ok) return await r.json();
    } catch {}
    await sleep(150);
  }
  throw new Error('CDP tidak merespons');
}

function connect(wsUrl) {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(wsUrl);
    const pending = new Map();
    let id = 0;
    ws.onopen = () =>
      resolve({
        send(method, params = {}) {
          return new Promise((res, rej) => {
            const i = ++id;
            pending.set(i, (m) =>
              m.error ? rej(new Error(method + ': ' + JSON.stringify(m.error))) : res(m.result)
            );
            ws.send(JSON.stringify({ id: i, method, params }));
          });
        },
        close() {
          ws.close();
        },
      });
    ws.onerror = reject;
    ws.onmessage = (ev) => {
      const m = JSON.parse(ev.data);
      if (m.id && pending.has(m.id)) {
        pending.get(m.id)(m);
        pending.delete(m.id);
      }
    };
  });
}

await mkdir(OUT, { recursive: true });
await rm(PROFILE, { recursive: true, force: true });
await mkdir(PROFILE, { recursive: true });

const chrome = spawn(
  CHROME,
  [
    '--headless=new',
    '--disable-gpu',
    '--no-first-run',
    '--no-default-browser-check',
    '--hide-scrollbars',
    '--allow-file-access-from-files',
    '--force-color-profile=srgb',
    '--mute-audio',
    `--remote-debugging-port=${PORT}`,
    `--user-data-dir=${PROFILE}`,
    'about:blank',
  ],
  { stdio: 'ignore' }
);

try {
  for (let i = 0; i < 100; i++) {
    if (existsSync(PROFILE)) break;
    await sleep(100);
  }
  await getJson(`http://127.0.0.1:${PORT}/json/version`);
  let target;
  try {
    target = await getJson(
      `http://127.0.0.1:${PORT}/json/new?${encodeURIComponent(pathToFileURL(PAGE).href)}`,
      { method: 'PUT' }
    );
  } catch {
    target = await getJson(
      `http://127.0.0.1:${PORT}/json/new?${encodeURIComponent(pathToFileURL(PAGE).href)}`
    );
  }

  const cdp = await connect(target.webSocketDebuggerUrl);
  await cdp.send('Page.enable');
  await cdp.send('Runtime.enable');
  await cdp.send('Emulation.setDeviceMetricsOverride', {
    width: W,
    height: H,
    deviceScaleFactor: DPR,
    mobile: false,
  });

  for (let i = 0; i < 120; i++) {
    const r = await cdp.send('Runtime.evaluate', {
      expression:
        'document.readyState + ":" + (document.querySelectorAll("#titik button").length || 0)',
      returnByValue: true,
    });
    if (String(r.result.value).startsWith('complete:') && r.result.value !== 'complete:0') break;
    await sleep(100);
  }

  await cdp.send('Runtime.evaluate', {
    expression: `(function(){
      document.getElementById('pintu').remove();
      document.getElementById('tb').classList.add('tb-mulai');
      var hide = ['keluar','musik','toast','sr','mundur','maju','progres'];
      hide.forEach(function(id){ var n=document.getElementById(id); if(n) n.style.display='none'; });
      var nav = document.querySelector('.tb-nav'); if(nav) nav.style.display='none';
      var pr = document.querySelector('.tb-progres'); if(pr) pr.style.display='none';
      var hint = document.querySelector('.tbx-penunjuk'); if(hint) hint.style.display='none';
      var css = document.createElement('style');
      css.textContent = '.tb{padding:0!important}' +
        '.tb-layar{width:100vw!important;height:100vh!important;max-width:none!important;min-height:0!important;border:0!important;border-radius:0!important;box-shadow:none!important;flex:1 1 auto!important}' +
        '.tb-layar::after{display:none!important}';
      document.head.appendChild(css);
      document.body.style.overflow='hidden';
      return document.querySelectorAll('#titik button').length;
    })()`,
    returnByValue: true,
  });
  await sleep(300);
  await cdp.send('Runtime.evaluate', { expression: 'window.dispatchEvent(new Event("resize"))' });
  await sleep(500);

  const info = await cdp.send('Runtime.evaluate', {
    expression: `(function(){
      var pages = document.querySelectorAll('.tb-halaman');
      return {
        total: pages.length,
        labels: Array.prototype.map.call(pages, function(p){ return p.getAttribute('aria-label'); })
      };
    })()`,
    returnByValue: true,
  });
  console.log('halaman:', info.result.value.total, info.result.value.labels);

  async function shot(name, clip) {
    const r = await cdp.send('Page.captureScreenshot', {
      format: 'png',
      fromSurface: true,
      captureBeyondViewport: false,
      ...(clip ? { clip: { ...clip, scale: 1 } } : {}),
    });
    await writeFile(path.join(OUT, name + '.png'), Buffer.from(r.data, 'base64'));
    console.log('  →', name, clip ? `${clip.width}x${clip.height}` : `${W}x${H}`);
  }

  const FREEZE = `(function(){
    document.getAnimations().forEach(function(a){
      try {
        a.pause();
        var n = a.animationName || '';
        if (n === 'tbx-rute') a.currentTime = 1900;
        else if (n === 'tbx-lintas' || n === 'tbx-awan') a.currentTime = 0;
        else if (n === 'tbx-pindai') a.currentTime = 1200;
        else a.currentTime = 2600;
      } catch (e) {}
    });
  })()`;

  async function pindah(i) {
    await cdp.send('Runtime.evaluate', {
      expression: `document.querySelectorAll('#titik button')[${i}].click()`,
    });
    await sleep(1900);
    await cdp.send('Runtime.evaluate', { expression: FREEZE });
    await sleep(120);
  }

  const total = info.result.value.total;
  for (let i = 0; i < total; i++) {
    await pindah(i);
    await shot(`page-${i}`);
  }

  async function rectOf(expression) {
    const r = await cdp.send('Runtime.evaluate', {
      expression: `(function(){ var el=${expression}; if(!el) return null; var b=el.getBoundingClientRect(); return {x:b.x,y:b.y,width:b.width,height:b.height}; })()`,
      returnByValue: true,
    });
    return r.result.value;
  }

  await cdp.send('Emulation.setDeviceMetricsOverride', {
    width: W,
    height: 900,
    deviceScaleFactor: DPR,
    mobile: false,
  });
  await sleep(300);
  await cdp.send('Runtime.evaluate', { expression: 'window.dispatchEvent(new Event("resize"))' });
  await sleep(300);
  await cdp.send('Runtime.evaluate', {
    expression: `(function(){
      var css = document.createElement('style');
      css.textContent = '.tb-isi{zoom:1!important;min-height:0!important;max-width:832px!important}';
      document.head.appendChild(css);
    })()`,
  });
  await sleep(200);

  await pindah(0);
  const routeInfo = await cdp.send('Runtime.evaluate', {
    expression: `(function(){
      return Array.prototype.map.call(document.querySelectorAll('.tb-route-kode'), function(e){
        var r = e.getBoundingClientRect();
        var p = e.parentElement.getBoundingClientRect();
        var s = getComputedStyle(e);
        return { teks: e.textContent, lebar: r.width, induk: p.width, x: r.x, font: s.fontFamily, overflow: s.overflow };
      });
    })()`,
    returnByValue: true,
  });
  console.log('route:', JSON.stringify(routeInfo.result.value));
  const pageInfo = await cdp.send('Runtime.evaluate', {
    expression: `({ href: location.href, sesi: window.UNDANGAN && window.UNDANGAN.sesi, route: document.querySelector('.tb-route').innerHTML, jumlah: document.querySelectorAll('.tb-halaman').length })`,
    returnByValue: true,
  });
  console.log('info:', JSON.stringify(pageInfo.result.value));
  const ticket = await rectOf('document.querySelector(".tb-ticket")');
  if (ticket) {
    await shot('crop-ticket', {
      x: ticket.x,
      y: ticket.y,
      width: ticket.width,
      height: ticket.height,
    });
  }

  const qr = await rectOf('document.querySelector(".tb-ticket .tb-qr")');
  if (qr) {
    const pad = 25;
    await shot('crop-qr', {
      x: Math.max(0, qr.x - pad),
      y: Math.max(0, qr.y - pad),
      width: qr.width + pad * 2,
      height: qr.height + pad * 2,
    });
  }

  const main = await rectOf('document.querySelector(".tb-main")');
  if (main) {
    const pad = 12;
    await shot('crop-ticket-main', {
      x: Math.max(0, main.x - pad),
      y: Math.max(0, main.y - pad),
      width: Math.min(W, main.width + pad * 2),
      height: Math.min(820, main.height + pad * 2),
    });
  }

  const stub = await rectOf('document.querySelector(".tb-stub")');
  if (stub) {
    const pad = 12;
    await shot('crop-stub', {
      x: Math.max(0, stub.x - pad),
      y: Math.max(0, stub.y - pad),
      width: Math.min(W, stub.width + pad * 2),
      height: Math.min(820, stub.height + pad * 2),
    });
  }

  await pindah(5);
  const qrBox = await rectOf(
    'document.querySelectorAll(".tb-halaman")[5].querySelector(".tb-qr").parentElement'
  );
  if (qrBox) {
    const pad = 20;
    await shot('crop-rsvp-qr', {
      x: Math.max(0, qrBox.x - pad),
      y: Math.max(0, qrBox.y - pad),
      width: Math.min(W, qrBox.width + pad * 2),
      height: Math.min(H, qrBox.height + pad * 2),
    });
  }

  cdp.close();
} finally {
  chrome.kill();
}
