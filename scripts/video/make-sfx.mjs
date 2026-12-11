import { writeFile } from 'node:fs/promises';
import path from 'node:path';

const SR = 44100;
const DUR = 30;
const N = SR * DUR;
const mix = new Float32Array(N);

function addTone({ at, dur, freqs, amp = 0.15, decay = 6, attack = 0.005 }) {
  const start = Math.floor(at * SR);
  const len = Math.floor(dur * SR);
  for (let i = 0; i < len; i++) {
    const idx = start + i;
    if (idx < 0 || idx >= N) continue;
    const t = i / SR;
    const env = Math.min(1, t / attack) * Math.exp(-decay * t);
    let v = 0;
    for (const f of freqs) v += Math.sin(2 * Math.PI * f * t);
    mix[idx] += (v / freqs.length) * amp * env;
  }
}

function addNoise({ at, dur, amp = 0.1, lowpass = 0.12, sweep = 0 }) {
  const start = Math.floor(at * SR);
  const len = Math.floor(dur * SR);
  let y = 0;
  for (let i = 0; i < len; i++) {
    const idx = start + i;
    if (idx < 0 || idx >= N) continue;
    const t = i / len;
    const env = Math.sin(Math.PI * t) ** 2;
    const a = lowpass + sweep * t;
    y += a * ((Math.random() * 2 - 1) - y);
    mix[idx] += y * amp * env;
  }
}

// tap link
addNoise({ at: 0.335, dur: 0.03, amp: 0.35, lowpass: 0.5 });
addTone({ at: 0.33, dur: 0.06, freqs: [190], amp: 0.08, decay: 40 });

// boarding chime saat tiket muncul
addTone({ at: 6.98, dur: 1.1, freqs: [880, 1320], amp: 0.13, decay: 3.2 });
addTone({ at: 7.16, dur: 0.9, freqs: [1760], amp: 0.045, decay: 5 });

// whoosh tiap geser layar
[13.2, 14.4, 15.6, 16.8].forEach((t) =>
  addNoise({ at: t - 0.16, dur: 0.34, amp: 0.18, lowpass: 0.05, sweep: 0.35 })
);

// scan QR
addTone({ at: 18.0, dur: 0.1, freqs: [1180], amp: 0.12, decay: 18 });
// berhasil check-in
addTone({ at: 21.98, dur: 0.16, freqs: [784], amp: 0.16, decay: 9 });
addTone({ at: 22.14, dur: 0.5, freqs: [1046.5, 1568], amp: 0.14, decay: 5 });

// notifikasi telegram
addTone({ at: 24.2, dur: 0.22, freqs: [1318.5], amp: 0.1, decay: 12 });
addTone({ at: 24.82, dur: 0.3, freqs: [1046.5], amp: 0.1, decay: 10 });

// tombol setujui
addNoise({ at: 25.93, dur: 0.025, amp: 0.3, lowpass: 0.45 });

// kartu penutup
addNoise({ at: 27.13, dur: 0.6, amp: 0.14, lowpass: 0.04, sweep: 0.4 });
addTone({ at: 27.5, dur: 0.9, freqs: [523.25, 783.99], amp: 0.08, decay: 3.4 });

// normalisasi + batas
let peak = 0;
for (let i = 0; i < N; i++) peak = Math.max(peak, Math.abs(mix[i]));
const gain = peak > 0 ? 0.82 / peak : 1;
const data = Buffer.alloc(N * 2);
for (let i = 0; i < N; i++) {
  const v = Math.max(-1, Math.min(1, mix[i] * gain));
  data.writeInt16LE(Math.round(v * 32767), i * 2);
}

const header = Buffer.alloc(44);
header.write('RIFF', 0);
header.writeUInt32LE(36 + data.length, 4);
header.write('WAVE', 8);
header.write('fmt ', 12);
header.writeUInt32LE(16, 16);
header.writeUInt16LE(1, 20);
header.writeUInt16LE(1, 22);
header.writeUInt32LE(SR, 24);
header.writeUInt32LE(SR * 2, 28);
header.writeUInt16LE(2, 32);
header.writeUInt16LE(16, 34);
header.write('data', 36);
header.writeUInt32LE(data.length, 40);

const out = process.argv[2] || path.join(process.cwd(), '.cache', 'sfx.wav');
await writeFile(out, Buffer.concat([header, data]));
console.log('SFX ditulis ke', out, 'peak', peak.toFixed(3));
