/* Form dashboard memakai <input type="datetime-local"> yang tidak membawa zona waktu.
   Semua waktu acara berlaku WIB (sama seperti bot dan tampilan undangan), jadi nilai
   tanpa zona dianggap WIB — tidak bergantung pada zona server (UTC di Vercel). */

const TANPA_ZONA = /^(\d{4}-\d{2}-\d{2})[T ](\d{2}:\d{2})(?::(\d{2}))?$/;

/** "2027-02-20T09:00" -> "2027-02-20T09:00:00+07:00". Nilai yang sudah punya zona dibiarkan. */
export function waktuWibKeIso(masukan: string): string {
  const s = String(masukan || '').trim();
  const m = TANPA_ZONA.exec(s);
  return m ? `${m[1]}T${m[2]}:${m[3] ?? '00'}+07:00` : s;
}

/** ISO/timestamptz (zona apa pun) -> "YYYY-MM-DDTHH:mm" dalam WIB, untuk nilai awal datetime-local. */
export function isoKeInputWib(iso: string | null | undefined): string {
  if (!iso) return '';
  const rapi = String(iso).trim().replace(' ', 'T').replace(/([+-]\d{2})$/, '$1:00');
  const d = new Date(rapi);
  if (Number.isNaN(d.getTime())) return '';
  const p = Object.fromEntries(
    new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Jakarta', year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
    }).formatToParts(d).map((x) => [x.type, x.value]),
  );
  return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}`;
}

/** Tanggal + jam dalam bahasa Indonesia untuk tampilan tamu, mis. "Sab, 20 Feb 2027, 09.00". */
export function formatWaktu(iso: string, zona: string): string {
  try {
    return new Intl.DateTimeFormat('id-ID', {
      weekday: 'short', day: 'numeric', month: 'short', year: 'numeric',
      hour: '2-digit', minute: '2-digit', timeZone: zona || 'Asia/Jakarta',
    }).format(new Date(String(iso).trim().replace(' ', 'T').replace(/([+-]\d{2})$/, '$1:00')));
  } catch {
    return iso;
  }
}
