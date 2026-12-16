# Render video TikTok

Motion graphic 1080×1920 30 fps, dirender per frame dari satu file HTML lalu di-encode dengan ffmpeg.

| Berkas | Fungsi |
| --- | --- |
| `tiktok-30s.html` | Semua scene + `renderFrame(n)`. Timeline 900 frame (30 detik). |
| `render-frames.mjs` | Buka HTML di Chrome headless lewat CDP, panggil `renderFrame`, simpan PNG. |
| `make-sfx.mjs` | Synthesize SFX (ding, whoosh, beep, notif) jadi satu WAV. |

## Render ulang

```bash
npm run video:sfx
npm run video:frames
npm run video:encode
```

Atau manual:

```bash
node marketing/video/make-sfx.mjs .cache/sfx.wav
node marketing/video/render-frames.mjs .cache/frames 900
ffmpeg -y -framerate 30 -i .cache/frames/f%04d.png \
  -i public/musik/biru-senja.mp3 -i .cache/sfx.wav \
  -filter_complex "[1:a]atrim=0:30,volume=0.55,afade=t=in:st=0:d=1.2,afade=t=out:st=26.2:d=3.8[mus];[2:a]volume=0.8[sfx];[mus][sfx]amix=inputs=2:duration=first:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11[a]" \
  -map 0:v -map "[a]" -c:v libx264 -preset slow -crf 18 -pix_fmt yuv420p -r 30 \
  -c:a aac -b:a 192k -ar 44100 -t 30 -movflags +faststart \
  release/promo/tiktok-organik-30s.mp4
```

## Cek sebagian frame

```bash
FRAMES=0,240,690,870 node marketing/video/render-frames.mjs .cache/spot 1
```

## Mengubah isi

Semua waktu ditulis dalam **frame** (30 fps). Contoh: detik 7 = frame 210.

- Teks layar: cari elemen `.cap` di HTML.
- Timing scene: blok `renderFrame(n)` di bagian bawah, tiap scene pakai `seg(n, mulai, selesai)`.
- VO tidak dirender: tidak ada suara Indonesia di mesin ini. Tambahkan VO di editor video, atau ganti musik/SFX di filter ffmpeg.

Butuh Chrome di `CHROME` env atau path default `C:\Program Files\Google\Chrome\Application\chrome.exe`.

## Video per template (rekaman demo asli)

Satu video TikTok per template di katalog (`surat-cinta`, `tiket-konser`, `biru-senja`). Isinya rekaman sungguhan halaman `public/<kode>/index.html`: sampul dibuka, halaman digulir/digeser, lalu ditambah teks layar dan end card.

```bash
node marketing/video/rekam-template.mjs surat-cinta   # → .cache/rekam/surat-cinta/mentah.mp4 + linimasa.json
node marketing/video/rakit-template.mjs surat-cinta   # → release/promo/tiktok-template-surat-cinta.mp4
```

| Berkas | Fungsi |
| --- | --- |
| `skenario-template.mjs` | Urutan aksi + teks layar per template (ketuk, gulir, tunggu). Ubah teks/timing di sini. |
| `rekam-template.mjs` | Server statis `public/` + Chrome headless + `Page.startScreencast` (real-time, ±50–90 fps) → 30 fps konstan. |
| `rakit-template.mjs` | Grafis dari `kartu-template.html` (teks layar, bingkai, end card) + musik → MP4 final. |
| `cdp.mjs` | Helper Chrome/CDP bersama. |

- Template potret direkam 432×768 @2.5x (penuh layar 1080×1920). Boarding Pass mendatar (667×375): panel atas layar utuh, panel bawah "lup" yang memperbesar detail (`lup` di skenario).
- Virtual time Chrome tidak dipakai: animasi CSS tidak ikut maju sinkron dengan virtual time.
- Musik semua video `public/musik/biru-senja.mp3`. Untuk posting organik, sebaiknya ganti dengan sound trending di aplikasi TikTok.
