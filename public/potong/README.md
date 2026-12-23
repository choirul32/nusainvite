# Alat hapus latar foto (dasbor)

Dipakai `app/(admin)/dasbor/undangan/[id]/PotongLatar.tsx`. Berjalan di peramban admin; foto tidak dikirim ke layanan lain.

- `modnet.onnx`: MODNet fp16 dari `huggingface.co/Xenova/modnet` (Apache-2.0).
- `ort.mjs`, `ort-wasm-simd-threaded.wasm`: onnxruntime-web 1.31.1 (MIT), salinan dari `dist/`.
- `pekerja.mjs`: Web Worker. CSP folder ini (`next.config.ts`) mengizinkan WebAssembly; halaman lain tidak.
