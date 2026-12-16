import { spawnSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const FRAMES = process.argv[2] || path.join(ROOT, '.cache', 'frames');
const SFX = process.argv[3] || path.join(ROOT, '.cache', 'sfx.wav');
const MUSIC = path.join(ROOT, 'public', 'musik', 'biru-senja.mp3');
const OUT = process.argv[4] || path.join(ROOT, 'release', 'promo', 'tiktok-organik-30s.mp4');

mkdirSync(path.dirname(OUT), { recursive: true });

const filter = [
  '[1:a]atrim=0:30,volume=0.55,afade=t=in:st=0:d=1.2,afade=t=out:st=26.2:d=3.8[mus]',
  '[2:a]volume=0.8[sfx]',
  '[mus][sfx]amix=inputs=2:duration=first:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11[a]',
].join(';');

const args = [
  '-y',
  '-framerate', '30',
  '-i', path.join(FRAMES, 'f%04d.png'),
  '-i', MUSIC,
  '-i', SFX,
  '-filter_complex', filter,
  '-map', '0:v',
  '-map', '[a]',
  '-c:v', 'libx264',
  '-preset', 'slow',
  '-crf', '18',
  '-pix_fmt', 'yuv420p',
  '-r', '30',
  '-c:a', 'aac',
  '-b:a', '192k',
  '-ar', '44100',
  '-t', '30',
  '-movflags', '+faststart',
  OUT,
];

const res = spawnSync('ffmpeg', args, { stdio: 'inherit' });
if (res.error) {
  console.error('ffmpeg tidak ditemukan:', res.error.message);
  process.exit(1);
}
process.exit(res.status ?? 1);
