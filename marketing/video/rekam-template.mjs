/* Rekam demo template sungguhan (public/<kode>/index.html) jadi video mentah.
   Pakai: node marketing/video/rekam-template.mjs <kode>
   Hasil: .cache/rekam/<kode>/mentah.mp4 + linimasa.json (waktu tiap teks layar).

   Chrome headless dibuka lewat CDP, halaman dilayani server statis lokal, lalu
   Page.startScreencast merekam frame sungguhan (real-time, bukan simulasi). Frame
   disusun ulang ke 30 fps konstan memakai durasi tiap frame. */
import { spawnSync } from 'node:child_process';
import { createServer } from 'node:http';
import { mkdir, rm, writeFile, readFile } from 'node:fs/promises';
import path from 'node:path';
import { SKENARIO } from './skenario-template.mjs';
import { bukaChrome, sleep } from './cdp.mjs';

const ROOT = process.cwd();
const KODE = process.argv[2];
const sk = SKENARIO[KODE];
if (!sk) {
  console.error('Kode tidak dikenal. Pilihan:', Object.keys(SKENARIO).join(', '));
  process.exit(1);
}
const OUT = path.join(ROOT, '.cache', 'rekam', KODE);
const FRAMES = path.join(OUT, 'frame');
const PORT = Number(process.env.CDP_PORT || 9351);
const PROFILE = path.join(ROOT, '.cache', 'chrome-rekam-profile');

/* ---------- server statis untuk public/ ---------- */
const MIME = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp',
  '.woff2': 'font/woff2', '.mp3': 'audio/mpeg', '.json': 'application/json',
};
const server = createServer(async (req, res) => {
  try {
    let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (p.endsWith('/')) p += 'index.html';
    const file = path.join(ROOT, 'public', path.normalize(p));
    if (!file.startsWith(path.join(ROOT, 'public'))) throw 0;
    const buf = await readFile(file);
    res.writeHead(200, { 'content-type': MIME[path.extname(file)] || 'application/octet-stream' });
    res.end(buf);
  } catch {
    res.writeHead(404);
    res.end();
  }
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const BASE = `http://127.0.0.1:${server.address().port}`;

await rm(OUT, { recursive: true, force: true });
await mkdir(FRAMES, { recursive: true });
const { w, h, dpr, mobile } = sk.layar;
const linimasa = [];
let t0 = 0;
const { cdp, evalJs, tutup } = await bukaChrome({
  port: PORT,
  profil: PROFILE,
  argTambahan: ['--autoplay-policy=no-user-gesture-required'],
});

try {
  await cdp.send('Emulation.setDeviceMetricsOverride', {
    width: w,
    height: h,
    deviceScaleFactor: dpr,
    mobile: !!mobile,
    screenOrientation: w > h ? { type: 'landscapePrimary', angle: 90 } : { type: 'portraitPrimary', angle: 0 },
  });
  if (mobile) await cdp.send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });

  /* Sadap Web Audio halaman: semua yang disambung ke ctx.destination ikut direkam
     MediaRecorder, jadi musik & efek suara asli template masuk ke video. */
  await cdp.send('Page.addScriptToEvaluateOnNewDocument', {
    source: `(function(){
      if (!window.BaseAudioContext || !window.MediaRecorder) return;
      var d = Object.getOwnPropertyDescriptor(BaseAudioContext.prototype, 'destination');
      var sadap = new WeakMap();
      Object.defineProperty(BaseAudioContext.prototype, 'destination', { configurable: true, get: function () {
        var asli = d.get.call(this);
        if (window.OfflineAudioContext && this instanceof OfflineAudioContext) return asli;
        var g = sadap.get(this);
        if (!g) {
          g = new GainNode(this); g.connect(asli);
          var md = this.createMediaStreamDestination(); g.connect(md);
          var rec = new MediaRecorder(md.stream, { mimeType: 'audio/webm;codecs=opus', audioBitsPerSecond: 192000 });
          var potong = []; rec.ondataavailable = function (e) { if (e.data.size) potong.push(e.data); };
          rec.start(250);
          window.__sadap = { rec: rec, potong: potong, mulai: Date.now() };
          sadap.set(this, g);
        }
        return g;
      }});
    })();`,
  });
  await cdp.send('Page.navigate', { url: `${BASE}/${KODE}/index.html` });
  for (let i = 0; i < 150; i++) {
    if ((await evalJs('document.readyState')) === 'complete') break;
    await sleep(100);
  }
  await evalJs('document.fonts.ready.then(() => 1)');
  await sleep(sk.jedaAwal ?? 800);

  /* screencast: simpan tiap frame + waktunya */
  const frames = [];
  let tulis = Promise.resolve();
  cdp.on('Page.screencastFrame', (p) => {
    const n = frames.length;
    frames.push(p.metadata.timestamp);
    const file = path.join(FRAMES, `s${String(n).padStart(5, '0')}.jpg`);
    tulis = tulis.then(() => writeFile(file, Buffer.from(p.data, 'base64')));
    cdp.send('Page.screencastFrameAck', { sessionId: p.sessionId }).catch(() => {});
  });
  await cdp.send('Page.startScreencast', {
    format: 'jpeg',
    quality: 92,
    maxWidth: Math.round(w * dpr),
    maxHeight: Math.round(h * dpr),
    everyNthFrame: 1,
  });
  t0 = Date.now() / 1000;
  const detik = () => Date.now() / 1000 - t0;

  /* 'h2=Hitung Mundur' → h2 pertama yang teksnya memuat "Hitung Mundur" */
  function cari(sel) {
    const [css, teks] = sel.split('=');
    return teks
      ? `Array.prototype.find.call(document.querySelectorAll(${JSON.stringify(css)}),function(n){return n.textContent.indexOf(${JSON.stringify(teks)})>=0})`
      : `document.querySelector(${JSON.stringify(css)})`;
  }
  async function tengah(sel) {
    return evalJs(`(function(){var e=${cari(sel)};if(!e)return null;
      e.scrollIntoView({block:'nearest'});var b=e.getBoundingClientRect();return {x:b.x+b.width/2,y:b.y+b.height/2};})()`);
  }
  async function ketuk(sel) {
    const p = await tengah(sel);
    if (!p) return console.warn('  ! tidak ketemu', sel);
    if (mobile) {
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: p.x, y: p.y }] });
      await sleep(60);
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    } else {
      for (const type of ['mouseMoved', 'mousePressed', 'mouseReleased'])
        await cdp.send('Input.dispatchMouseEvent', { type, x: p.x, y: p.y, button: 'left', clickCount: 1 });
    }
  }
  /* gulir halus: easing di dalam halaman memakai rAF, jadi frame tetap mulus */
  async function gulir(target, ms, wadah) {
    await evalJs(`new Promise(function(done){
      var el=${wadah ? `document.querySelector(${JSON.stringify(wadah)})` : 'document.scrollingElement'};
      var a=el.scrollTop, t=${typeof target === 'string' ? `(function(){var e=${cari(target)};return e?a+e.getBoundingClientRect().top-${sk.offset ?? 24}:a})()` : `a+${target}`};
      t=Math.max(0,Math.min(t,el.scrollHeight-el.clientHeight));
      var s=performance.now();
      function f(n){var k=Math.min(1,(n-s)/${ms});var e=k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;
        el.scrollTop=a+(t-a)*e; if(k<1)requestAnimationFrame(f); else done(1);}
      requestAnimationFrame(f);
    })`);
  }

  for (const [aksi, ...arg] of sk.langkah) {
    if (aksi === 'teks') linimasa.push({ mulai: detik(), teks: arg[0], vo: arg[1] });
    else if (aksi === 'tunggu') await sleep(arg[0]);
    else if (aksi === 'ketuk') await ketuk(arg[0]);
    else if (aksi === 'gulir') await gulir(arg[0], arg[1] || 1600, arg[2]);
    else if (aksi === 'js') await evalJs(arg[0]);
    else throw new Error('aksi tidak dikenal: ' + aksi);
  }
  const selesai = detik();
  await cdp.send('Page.stopScreencast');
  await tulis;
  /* audio jalan terus selama end card supaya musik tidak putus */
  await sleep((sk.ekorAudio ?? 5.6) * 1000);
  const audio = await evalJs(`new Promise(function (r) {
    var s = window.__sadap; if (!s) return r(null);
    s.rec.onstop = function () {
      var fr = new FileReader();
      fr.onload = function () { r({ mulai: s.mulai, data: fr.result.split(',')[1] }); };
      fr.readAsDataURL(new Blob(s.potong, { type: 'audio/webm' }));
    };
    s.rec.stop();
  })`);
  let audioMulai = null;
  if (audio) {
    await writeFile(path.join(OUT, 'audio.webm'), Buffer.from(audio.data, 'base64'));
    audioMulai = audio.mulai / 1000 - t0;
    console.log(`audio halaman direkam (mulai ${audioMulai.toFixed(2)} dtk)`);
  }

  /* tutup tiap teks di awal teks berikutnya */
  for (let i = 0; i < linimasa.length; i++)
    linimasa[i].selesai = i + 1 < linimasa.length ? linimasa[i + 1].mulai : selesai;
  const dur = selesai;
  await writeFile(
    path.join(OUT, 'linimasa.json'),
    JSON.stringify({ durasi: dur, layar: sk.layar, audioMulai, teks: linimasa.filter((x) => x.teks) }, null, 2)
  );

  /* concat demuxer: tiap frame tampil sampai frame berikutnya datang */
  const ts = frames.map((t) => t - frames[0]);
  const awal = frames[0] - t0; // jeda antara mulai rekam dan frame pertama
  let list = '';
  for (let i = 0; i < ts.length; i++) {
    const d = (i + 1 < ts.length ? ts[i + 1] : dur - awal) - ts[i];
    list += `file 'frame/s${String(i).padStart(5, '0')}.jpg'\nduration ${Math.max(d, 0.001).toFixed(4)}\n`;
  }
  list += `file 'frame/s${String(ts.length - 1).padStart(5, '0')}.jpg'\n`;
  await writeFile(path.join(OUT, 'daftar.txt'), list);
  console.log(`${frames.length} frame dalam ${dur.toFixed(1)} dtk · rata-rata ${(frames.length / dur).toFixed(1)} fps`);

  const r = spawnSync(
    'ffmpeg',
    ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', 'daftar.txt',
      '-vf', `fps=30,scale=trunc(iw/2)*2:trunc(ih/2)*2`, '-c:v', 'libx264', '-preset', 'medium',
      '-crf', '16', '-pix_fmt', 'yuv420p', 'mentah.mp4'],
    { cwd: OUT, stdio: 'inherit' }
  );
  if (r.status !== 0) throw new Error('ffmpeg gagal');
  console.log('→', path.join(OUT, 'mentah.mp4'));
} finally {
  tutup();
  server.close();
}
