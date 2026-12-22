/* Salin teks ke papan klip dengan cadangan untuk peramban/WebView yang memblokir clipboard API. */

function salinCadangan(teks: string): boolean {
  const ta = document.createElement('textarea');
  ta.value = teks;
  ta.setAttribute('readonly', '');
  ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0';
  document.body.append(ta);
  ta.select();
  let ok = false;
  try { ok = document.execCommand('copy'); } catch { /* diblokir */ }
  ta.remove();
  return ok;
}

/** Tandai isi elemen supaya tamu bisa menyalin manual. */
export function pilihTeks(el: HTMLElement | null): void {
  if (!el) return;
  const r = document.createRange();
  r.selectNodeContents(el);
  const s = window.getSelection();
  s?.removeAllRanges();
  s?.addRange(r);
}

/** true bila tersalin; false bila semua cara diblokir (pemanggil memanggil pilihTeks). */
export async function salin(teks: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(teks);
    return true;
  } catch {
    return salinCadangan(teks);
  }
}
