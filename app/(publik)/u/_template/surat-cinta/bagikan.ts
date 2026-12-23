/* Bagikan undangan lewat Web Share; bila tak tersedia, salin tautan ke papan klip. */

export function bagikanUndangan(judul: string, toast: (teks: string) => void): void {
  const data = { title: judul, text: `Dengan hormat, kami mengundang Anda: ${judul}.`, url: location.href };
  if (navigator.share) {
    navigator.share(data).catch(() => { /* dibatalkan tamu */ });
    return;
  }
  void salinTeks(location.href, 'Tautan undangan disalin', toast);
}

/** Salin teks ke papan klip dan tampilkan toast. */
export async function salinTeks(teks: string, pesan: string, toast: (teks: string) => void): Promise<void> {
  try {
    await navigator.clipboard.writeText(teks);
    toast(pesan);
  } catch {
    toast('Tidak bisa menyalin otomatis. Tekan lama teksnya.');
  }
}

/** Simpan gambar PNG/JPG. Di HP memakai lembar bagikan bawaan (iPhone tidak punya folder unduhan yang
    mudah dicari); bila tidak didukung atau ditolak, berkas diunduh biasa. */
export async function simpanGambar(blob: Blob, nama: string): Promise<void> {
  const berkas = new File([blob], nama, { type: blob.type });
  if (window.matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [berkas] })) {
    try {
      await navigator.share({ files: [berkas] });
      return;
    } catch (e) {
      if (e instanceof DOMException && e.name === 'AbortError') return;
    }
  }
  const url = URL.createObjectURL(blob);
  unduhBerkas(url, nama);
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}

/** Unduh berkas dari URL (blob/data) lewat tautan sementara. */
export function unduhBerkas(url: string, nama: string): void {
  const a = document.createElement('a');
  a.href = url;
  a.download = nama;
  document.body.appendChild(a);
  a.click();
  a.remove();
}
