/* Pemuat gambar untuk kanvas: satu janji per berkas, null bila gagal. */
const simpanan = new Map<string, Promise<HTMLImageElement | null>>();
export function muat(src: string): Promise<HTMLImageElement | null> {
  let p = simpanan.get(src);
  if (!p) {
    p = new Promise((r) => {
      const im = new Image();
      im.decoding = 'async';
      im.onload = () => { (im.decode ? im.decode() : Promise.resolve()).catch(() => null).then(() => r(im)); };
      im.onerror = () => { simpanan.delete(src); r(null); };
      im.src = src;
    });
    simpanan.set(src, p);
  }
  return p;
}
