import * as ort from './ort.mjs';

/* Web Worker: menerima piksel RGBA berukuran kelipatan 32, membalas alfa 0..1 per piksel. */
ort.env.wasm.numThreads = 1;
ort.env.wasm.wasmPaths = { wasm: new URL('./ort-wasm-simd-threaded.wasm', import.meta.url).href };
let sesi;

self.onmessage = async ({ data: { piksel, l, t } }) => {
  try {
    sesi ??= ort.InferenceSession.create(new URL('./modnet.onnx', import.meta.url).href, { executionProviders: ['wasm'] });
    const s = await sesi;
    const n = l * t;
    const masuk = new Float32Array(3 * n);
    for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) masuk[k * n + i] = piksel[i * 4 + k] / 127.5 - 1;
    const keluar = await s.run({ [s.inputNames[0]]: new ort.Tensor('float32', masuk, [1, 3, t, l]) });
    self.postMessage({ alfa: Float32Array.from(keluar[s.outputNames[0]].data) });
  } catch (e) {
    sesi = undefined;
    self.postMessage({ galat: String(e?.message || e) });
  }
};
