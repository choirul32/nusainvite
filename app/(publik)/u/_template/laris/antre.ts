/* Pekerjaan berat dijalankan bergiliran saat peramban senggang, supaya guliran tetap halus. */
const antrean: (() => void)[] = [];
let jalan = false;
const nanti = (f: () => void) => { if (window.requestIdleCallback) window.requestIdleCallback(f, { timeout: 90 }); else requestAnimationFrame(f); };
function berikut() { antrean.shift()?.(); jalan = antrean.length > 0; if (jalan) nanti(berikut); }
export function antre(kerja: () => void) { antrean.push(kerja); if (!jalan) { jalan = true; nanti(berikut); } }
export const napas = () => new Promise<void>((r) => antre(r));
export const kerapatan = () => Math.min(1.5, window.devicePixelRatio || 1);
