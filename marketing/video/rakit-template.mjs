/* Rakit video TikTok final dari rekaman mentah + grafis + musik.
   Pakai: node marketing/video/rakit-template.mjs <kode>   (jalankan rekam-template.mjs dulu)
   Hasil: release/promo/tiktok-template-<kode>.mp4 (1080×1920, 30 fps) */
import { spawnSync } from 'node:child_process';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { SKENARIO } from './skenario-template.mjs';
import { bukaChrome, sleep } from './cdp.mjs';

const ROOT = process.cwd();
const KODE = process.argv[2];
const sk = SKENARIO[KODE];
if (!sk) {
  console.error('Kode tidak dikenal. Pilihan:', Object.keys(SKENARIO).join(', '));
  process.exit(1);
}
const DIR = path.join(ROOT, '.cache', 'rekam', KODE);
const GRAF = path.join(DIR, 'grafis');
const MUSIK = path.join(ROOT, 'public', 'musik', 'biru-senja.mp3');
const OUT = path.join(ROOT, 'release', 'promo', `tiktok-template-${KODE}.mp4`);
const AKHIR = 4.2; // detik end card
const lin = JSON.parse(await readFile(path.join(DIR, 'linimasa.json'), 'utf8'));
const total = lin.durasi + AKHIR;
const mendatar = sk.bentuk === 'mendatar';
/* mendatar: panel atas = layar utuh, panel bawah = lup (detail diperbesar) */
const PW = 1000;
const PH = Math.round((PW * sk.layar.h) / sk.layar.w / 2) * 2;
const PANEL = [
  { x: 40, y: 470, w: PW, h: PH },
  { x: 40, y: 470 + PH + 50, w: PW, h: PH, label: '🔍 Detail' },
];

/* ---------- grafis PNG ---------- */
await mkdir(GRAF, { recursive: true });
await mkdir(path.dirname(OUT), { recursive: true });
const { cdp, evalJs, tutup } = await bukaChrome({
  port: Number(process.env.CDP_PORT || 9352),
  profil: path.join(ROOT, '.cache', 'chrome-rakit-profile'),
});
const grafis = { teks: [] };
try {
  await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1080, height: 1920, deviceScaleFactor: 1, mobile: false });
  await cdp.send('Emulation.setDefaultBackgroundColorOverride', { color: { r: 0, g: 0, b: 0, a: 0 } });
  await cdp.send('Page.navigate', { url: pathToFileURL(path.join(ROOT, 'scripts', 'video', 'kartu-template.html')).href });
  for (let i = 0; i < 100 && !(await evalJs('!!window.__ready')); i++) await sleep(100);

  async function potret(nama, opsi) {
    await evalJs(`lukis(${JSON.stringify({ aksen: sk.aksen, ...opsi })})`);
    await sleep(60);
    const r = await cdp.send('Page.captureScreenshot', { format: 'png', fromSurface: true });
    const file = path.join(GRAF, nama + '.png');
    await writeFile(file, Buffer.from(r.data, 'base64'));
    return file;
  }

  const atas = mendatar ? 190 : 210;
  for (const [i, t] of lin.teks.entries())
    grafis.teks.push({
      ...t,
      file: await potret(`teks-${i}`, { jenis: 'teks', isi: t.teks, alis: `Template · ${sk.nama}`, atas, hook: i === 0 }),
    });
  grafis.akhir = await potret('akhir', { jenis: 'akhir', nama: sk.nama });
  if (mendatar) {
    grafis.latar = await potret('latar', { jenis: 'latar', chip: sk.chip });
    grafis.bingkai = await potret('bingkai', { jenis: 'bingkai', panel: PANEL });
  }
} finally {
  tutup();
}

/* ---------- ffmpeg ---------- */
const masuk = ['-i', path.join(DIR, 'mentah.mp4')];
let idx = 1;
function tambah(file) {
  masuk.push('-loop', '1', '-t', total.toFixed(2), '-i', file);
  return idx++;
}
const f = [];
let v;
if (mendatar) {
  const iLatar = tambah(grafis.latar);
  const iBingkai = tambah(grafis.bingkai);
  /* lup: area potong bergeser sesuai teks layar yang sedang tampil */
  const { skala, y, x } = sk.lup;
  const mulai = (n) => (n === 0 ? 0 : lin.teks[n].mulai).toFixed(2);
  let ex = String(x[x.length - 1][1]);
  for (let k = x.length - 2; k >= 0; k--) ex = `if(lt(t\\,${mulai(x[k + 1][0])})\\,${x[k][1]}\\,${ex})`;
  f.push(`[0:v]tpad=stop_mode=clone:stop_duration=${AKHIR + 1},split[r1][r2]`);
  f.push(`[r1]scale=${PW}:${PH}[p1]`);
  f.push(`[r2]crop=w=iw/${skala}:h=ih/${skala}:x=iw*${ex}:y=ih*${y},scale=${PW}:${PH}[p2]`);
  f.push(`[${iLatar}:v][p1]overlay=${PANEL[0].x}:${PANEL[0].y}[b0]`);
  f.push(`[b0][p2]overlay=${PANEL[1].x}:${PANEL[1].y}[b0b]`);
  f.push(`[b0b][${iBingkai}:v]overlay=0:0[b1]`);
  v = 'b1';
} else {
  f.push(`[0:v]scale=1080:1920,tpad=stop_mode=clone:stop_duration=${AKHIR + 1}[b1]`);
  v = 'b1';
}
grafis.teks.forEach((t, n) => {
  const i = tambah(t.file);
  const a = n === 0 ? 0 : t.mulai;
  const b = Math.min(t.selesai, lin.durasi);
  const fadeIn = a > 0.05 ? `fade=in:st=${a.toFixed(2)}:d=0.25:alpha=1,` : '';
  f.push(`[${i}:v]format=rgba,${fadeIn}fade=out:st=${(b - 0.2).toFixed(2)}:d=0.2:alpha=1[t${n}]`);
  f.push(`[${v}][t${n}]overlay=0:0:enable='between(t,${a.toFixed(2)},${b.toFixed(2)})'[v${n}]`);
  v = `v${n}`;
});
const iAkhir = tambah(grafis.akhir);
f.push(`[${iAkhir}:v]format=rgba,fade=in:st=${lin.durasi.toFixed(2)}:d=0.45:alpha=1[ak]`);
f.push(`[${v}][ak]overlay=0:0:enable='gte(t,${lin.durasi.toFixed(2)})',format=yuv420p[vout]`);
/* ---------- audio: suara asli halaman (atau musik mp3) + voice-over ---------- */
const audioHalaman = path.join(DIR, 'audio.webm');
const iBed = idx++;
if (lin.audioMulai != null && existsSync(audioHalaman)) {
  /* musik & efek suara yang dimainkan template sendiri, disejajarkan dengan videonya */
  masuk.push('-i', audioHalaman);
  const tunda = Math.max(0, Math.round(lin.audioMulai * 1000));
  f.push(`[${iBed}:a]aresample=44100,adelay=${tunda}|${tunda},apad,atrim=0:${total.toFixed(2)},loudnorm=I=-23:TP=-3[bed]`);
} else {
  masuk.push('-i', MUSIK);
  f.push(`[${iBed}:a]atrim=0:${total.toFixed(2)},asetpts=PTS-STARTPTS,aresample=44100,afade=t=in:st=0:d=0.6,loudnorm=I=-23:TP=-3[bed]`);
}

const vo = process.env.VO === '0' ? [] : await buatVo();
if (vo.length) {
  vo.forEach((s, n) => {
    const i = idx++;
    masuk.push('-i', s.file);
    const ms = Math.round(s.mulai * 1000);
    const tempo = s.tempo > 1.001 ? `atempo=${s.tempo.toFixed(3)},` : '';
    f.push(`[${i}:a]aresample=44100,${tempo}adelay=${ms}|${ms}[vo${n}]`);
  });
  f.push(`${vo.map((_, n) => `[vo${n}]`).join('')}amix=inputs=${vo.length}:normalize=0,apad,atrim=0:${total.toFixed(2)},asplit[voA][voB]`);
  /* musik mengecil otomatis saat ada suara */
  f.push(`[bed][voA]sidechaincompress=threshold=0.02:ratio=10:attack=15:release=400[duck]`);
  f.push(`[duck][voB]amix=inputs=2:normalize=0[mix]`);
} else f.push(`[bed]anull[mix]`);
f.push(
  `[mix]afade=t=out:st=${(total - 1.8).toFixed(2)}:d=1.8,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=44100[aout]`
);

/* VO lewat edge-tts (suara neural Microsoft, butuh internet). Disimpan per kalimat, jadi
   render ulang tidak memanggil layanan lagi kecuali kalimatnya berubah. */
async function buatVo() {
  const suara = sk.suara || 'id-ID-GadisNeural';
  const dirVo = path.join(ROOT, '.cache', 'vo');
  await mkdir(dirVo, { recursive: true });
  const hasil = [];
  const akhir = { teks: sk.voAkhir || 'Yuk, coba demonya sekarang!', mulai: lin.durasi + 0.25, selesai: lin.durasi + AKHIR };
  for (const [n, t] of [...lin.teks, akhir].entries()) {
    const kalimat = (t.vo ?? t.teks).replace(/[\u{1F000}-\u{1FFFF}\u{2600}-\u{27BF}️]/gu, '').replace(/…/g, '.').trim();
    if (!kalimat) continue;
    const kunci = createHash('sha1').update(suara + '|' + kalimat).digest('hex').slice(0, 12);
    const mentah = path.join(dirVo, kunci + '.mp3');
    const bersih = path.join(dirVo, kunci + '.wav');
    if (!existsSync(bersih)) {
      const r = spawnSync('edge-tts', ['--voice', suara, '--rate=+6%', '--text', kalimat, '--write-media', mentah], { stdio: 'inherit' });
      if (r.status !== 0) throw new Error('edge-tts gagal untuk: ' + kalimat);
      /* buang hening di awal & akhir */
      spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', mentah, '-af',
        'silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,loudnorm=I=-16:TP=-1.5',
        '-ar', '44100', bersih]);
    }
    const dur = Number(spawnSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', bersih]).stdout.toString());
    const mulai = n === 0 ? 0.15 : t.mulai + 0.1;
    const ruang = Math.min(t.selesai, lin.durasi + AKHIR) - mulai - 0.1;
    const tempo = Math.min(1.3, Math.max(1, dur / ruang));
    if (dur / tempo > ruang + 0.05) console.warn(`  ! VO "${kalimat}" ${dur.toFixed(1)} dtk > ruang ${ruang.toFixed(1)} dtk`);
    hasil.push({ file: bersih, mulai, tempo });
  }
  return hasil;
}

const args = [
  '-y', '-loglevel', 'error',
  ...masuk,
  '-filter_complex', f.join(';'),
  '-map', '[vout]', '-map', '[aout]',
  '-t', total.toFixed(2),
  '-r', '30',
  '-c:v', 'libx264', '-preset', 'slow', '-crf', '19', '-pix_fmt', 'yuv420p',
  '-c:a', 'aac', '-b:a', '192k', '-ar', '44100',
  '-movflags', '+faststart',
  OUT,
];
const r = spawnSync('ffmpeg', args, { stdio: 'inherit' });
if (r.status !== 0) process.exit(r.status ?? 1);
console.log(`→ ${OUT} (${total.toFixed(1)} dtk)`);
