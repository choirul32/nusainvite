/* Helper kecil untuk Chrome headless lewat CDP (dipakai rekam-template & rakit-template). */
import { spawn } from 'node:child_process';
import { mkdir, rm } from 'node:fs/promises';

export const CHROME =
  process.env.CHROME || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export async function getJson(url, init) {
  for (let i = 0; i < 100; i++) {
    try {
      const r = await fetch(url, init);
      if (r.ok) return await r.json();
    } catch {}
    await sleep(150);
  }
  throw new Error('CDP tidak merespons di ' + url);
}

export function connect(wsUrl) {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(wsUrl);
    const pending = new Map();
    const handlers = new Map();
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
        on(method, fn) {
          handlers.set(method, fn);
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
      } else if (m.method && handlers.has(m.method)) handlers.get(m.method)(m.params);
    };
  });
}

/* Buka Chrome headless + satu tab kosong. Kembalikan { cdp, evalJs, tutup }. */
export async function bukaChrome({ port, profil, argTambahan = [] }) {
  await rm(profil, { recursive: true, force: true });
  await mkdir(profil, { recursive: true });
  const chrome = spawn(
    CHROME,
    [
      '--headless=new',
      '--no-first-run',
      '--no-default-browser-check',
      '--disable-background-timer-throttling',
      '--disable-renderer-backgrounding',
      '--hide-scrollbars',
      '--force-color-profile=srgb',
      '--mute-audio',
      `--remote-debugging-port=${port}`,
      `--user-data-dir=${profil}`,
      ...argTambahan,
      'about:blank',
    ],
    { stdio: 'ignore' }
  );
  try {
    await getJson(`http://127.0.0.1:${port}/json/version`);
    const target = await getJson(`http://127.0.0.1:${port}/json/new?about:blank`, { method: 'PUT' });
    const cdp = await connect(target.webSocketDebuggerUrl);
    await cdp.send('Page.enable');
    await cdp.send('Runtime.enable');
    const evalJs = async (expression) =>
      (await cdp.send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true }))
        .result.value;
    return {
      cdp,
      evalJs,
      tutup() {
        cdp.close();
        chrome.kill();
      },
    };
  } catch (e) {
    chrome.kill();
    throw e;
  }
}
