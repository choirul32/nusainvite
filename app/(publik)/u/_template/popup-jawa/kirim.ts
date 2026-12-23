/* Panggilan klien ke /api/rsvp dan /api/ucapan (kontrak sama dengan template Surat Cinta).
   Server memverifikasi token tamu; di sini hanya mengirim dan menerjemahkan jawabannya. */

export type Hasil = { ok: boolean; teks: string };

export async function kirimRsvp(form: HTMLFormElement): Promise<Hasil> {
  try {
    const r = await fetch('/api/rsvp', { method: 'POST', body: new FormData(form), headers: { 'x-rsvp-json': '1' } });
    const j = (await r.json().catch(() => ({}))) as { ok?: boolean; galat?: string };
    return j.ok ? { ok: true, teks: '' } : { ok: false, teks: j.galat || 'Gagal menyimpan. Coba lagi.' };
  } catch {
    return { ok: false, teks: 'Koneksi bermasalah. Coba lagi.' };
  }
}

export async function kirimUcapan(token: string, slug: string, pesan: string, stiker?: string, lukisan?: string): Promise<Hasil> {
  try {
    const fd = new FormData();
    fd.set('token', token);
    fd.set('slug', slug);
    fd.set('pesan', pesan);
    if (stiker) fd.set('stiker', stiker);
    if (lukisan) fd.set('lukisan', lukisan);
    const r = await fetch('/api/ucapan', { method: 'POST', body: fd, headers: { 'x-ucapan-json': '1' } });
    const j = (await r.json().catch(() => ({}))) as { ok?: boolean; galat?: string; alasan?: string };
    return j.ok ? { ok: true, teks: '' } : { ok: false, teks: j.galat || j.alasan || 'Ucapan gagal dikirim. Coba lagi.' };
  } catch {
    return { ok: false, teks: 'Koneksi bermasalah. Coba lagi.' };
  }
}
