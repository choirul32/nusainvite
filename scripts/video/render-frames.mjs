import { spawn } from 'node:child_process';
import { mkdir, rm, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const ROOT = process.cwd();
const CHROME =
  process.env.CHROME ||
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const HTML = path.join(ROOT, 'scripts', 'video', 'tiktok-30s.html');
const OUT = process.argv[2] || path.join(ROOT, '.cache', 'frames');
const TOTAL = Number(process.argv[3] || 900);
const ONLY = process.env.FRAMES
  ? process.env.FRAMES.split(',').flatMap((part) => {
      const [a, b] = part.trim().split('-').map(Number);
      if (Number.isNaN(b)) return [a];
      return Array.from({ length: b - a + 1 }, (_, i) => a + i);
    })
  : null;
const PORT = Number(process.env.CDP_PORT || 9333);
const PROFILE = path.join(ROOT, '.cache', 'chrome-video-profile');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function waitForFile(p) {
  return new Promise((resolve, reject) => {
    const t = setInterval(() => {
      if (existsSync(p)) {
        clearInterval(t);
        resolve();
      }
    }, 100);
    setTimeout(() => {
      clearInterval(t);
      reject(new Error('timeout menunggu browser'));
    }, 20000);
  });
}

async function getJson(url, init) {
  for (let i = 0; i < 100; i++) {
    try {
      const r = await fetch(url, init);
      if (r.ok) return await r.json();
    } catch {}
    await sleep(150);
  }
  throw new Error('CDP tidak merespons di ' + url);
}

async function openTarget(url) {
  const endpoint = `http://127.0.0.1:${PORT}/json/new?${encodeURIComponent(url)}`;
  try {
    return await getJson(endpoint, { method: 'PUT' });
  } catch {
    return await getJson(endpoint);
  }
}

function connect(wsUrl) {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(wsUrl);
    const pending = new Map();
    let id = 0;
    ws.onopen = () => {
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
    };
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
    '--disable-background-timer-throttling',
    '--disable-renderer-backgrounding',
    '--hide-scrollbars',
    '--allow-file-access-from-files',
    '--force-device-scale-factor=1',
    '--force-color-profile=srgb',
    `--remote-debugging-port=${PORT}`,
    `--user-data-dir=${PROFILE}`,
    `--window-size=1080,1920`,
    'about:blank',
  ],
  { stdio: 'ignore' }
);

try {
  await waitForFile(PROFILE);
  await getJson(`http://127.0.0.1:${PORT}/json/version`);
  const target = await openTarget(pathToFileURL(HTML).href);
  const cdp = await connect(target.webSocketDebuggerUrl);

  await cdp.send('Page.enable');
  await cdp.send('Runtime.enable');
  await cdp.send('Emulation.setDeviceMetricsOverride', {
    width: 1080,
    height: 1920,
    deviceScaleFactor: 1,
    mobile: false,
  });

  for (let i = 0; i < 120; i++) {
    const r = await cdp.send('Runtime.evaluate', {
      expression: 'document.readyState + ":" + (window.__ready ? 1 : 0)',
      returnByValue: true,
    });
    if (r.result.value === 'complete:1') break;
    await sleep(100);
  }

  await cdp.send('Runtime.evaluate', {
    expression: 'document.fonts.ready.then(() => 1)',
    awaitPromise: true,
    returnByValue: true,
  });

  const t0 = Date.now();
  const frames = ONLY || Array.from({ length: TOTAL }, (_, i) => i);
  let done = 0;
  for (const n of frames) {
    await cdp.send('Runtime.evaluate', {
      expression: `renderFrame(${n})`,
      returnByValue: true,
    });
    const shot = await cdp.send('Page.captureScreenshot', {
      format: 'png',
      fromSurface: true,
      captureBeyondViewport: false,
    });
    const file = path.join(OUT, `f${String(n).padStart(4, '0')}.png`);
    await writeFile(file, Buffer.from(shot.data, 'base64'));
    done++;
    if (done % 60 === 0) {
      const per = (Date.now() - t0) / done;
      console.log(`${done}/${frames.length} · ${per.toFixed(0)} ms/frame`);
    }
  }
  console.log('selesai render', frames.length, 'frame ke', OUT);
  cdp.close();
} finally {
  chrome.kill();
}
