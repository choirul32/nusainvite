import { ImageResponse } from 'next/og';
import { getDb, dbSiap } from '@/lib/db';
import { ambilPublik } from '@/lib/undangan-publik';
import { alirkanBerkas } from '@/lib/storage';
import { pathFotoSah } from '@/lib/unggah';
import { templateUntuk } from '@/app/(publik)/u/_template/index';
import '@/app/(publik)/u/_template/daftar';

/* Kartu pratinjau undangan: foto sampul asli milik klien + nama, tanggal, label template.
   Foto diambil langsung dari storage lewat alirkanBerkas (bukan fetch HTTP ke domain
   sendiri) supaya tidak kena proteksi SSRF dan tidak menambah satu round-trip.
   Tanpa foto (atau kalau foto gagal), jatuh ke kartu teks navy — pratinjau tidak
   pernah kosong. */

export const dynamic = 'force-dynamic';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

type DataFoto = { uri: string | null };

async function siapkanFoto(src: string | null): Promise<DataFoto> {
  if (!src) return { uri: null };
  if (/^https:\/\//.test(src)) return { uri: src };
  if (!pathFotoSah(src)) return { uri: null };
  try {
    const r = await alirkanBerkas(src, null);
    if (!r.ok) return { uri: null };
    const tipe = r.headers.get('content-type') || 'image/jpeg';
    const buf = await r.arrayBuffer();
    if (buf.byteLength < 2_000 || buf.byteLength > 9_000_000) return { uri: null };
    return { uri: `data:${tipe.split(';')[0]};base64,${Buffer.from(buf).toString('base64')}` };
  } catch {
    return { uri: null };
  }
}

export async function GET(req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!/^[a-z0-9-]{1,80}$/i.test(slug) || !dbSiap()) return balikKeKartuUmum(req);

  const h = await ambilPublik(await getDb(), slug, null).catch(() => null);
  if (!h) return balikKeKartuUmum(req);

  const src = new URL(req.url);
  const asal = `${src.protocol}//${src.host}`;
  const nama = [h.props.acara.nama1, h.props.acara.nama2].filter(Boolean).join(' & ') || 'Undangan Pernikahan';
  const tanggal = h.props.sesi?.[0]?.waktuTeks || '';
  const { uri: foto } = await siapkanFoto(h.props.acara.fotoSampul || null);
  const label = (templateUntuk(h.templateKode)?.nama || h.templateKode || '').toUpperCase();
  const domain = asal.replace(/^https?:\/\//, '');

  const kartu = (
    <div style={{ width: '100%', height: '100%', display: 'flex', position: 'relative', background: '#14233B' }}>
      {foto ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={foto}
          alt=""
          width={1200}
          height={630}
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 22%' }}
        />
      ) : null}
      {foto ? (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'linear-gradient(180deg, rgba(10,16,28,0.10) 0%, rgba(10,16,28,0.30) 40%, rgba(10,16,28,0.90) 100%)',
          }}
        />
      ) : null}

      <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', width: '100%', padding: 64 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
          <div style={{ width: 46, height: 46, borderRadius: 12, border: '3px solid #F2A93B', display: 'flex' }} />
          <div style={{ color: '#F2A93B', fontSize: 20, letterSpacing: 6 }}>NUSAINVITE</div>
          {label ? (
            <div style={{ marginLeft: 'auto', color: 'rgba(233,237,239,.78)', fontSize: 18, letterSpacing: 4 }}>{label}</div>
          ) : null}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ color: 'rgba(233,237,239,.82)', fontSize: 22, letterSpacing: 5 }}>UNDANGAN PERNIKAHAN</div>
          <div style={{ color: '#fff', fontSize: nama.length > 30 ? 58 : 74, fontWeight: 700, lineHeight: 1.12, marginTop: 14, maxWidth: 1010 }}>
            {nama}
          </div>
          {tanggal ? <div style={{ color: '#F2A93B', fontSize: 30, marginTop: 16 }}>{tanggal}</div> : null}
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', color: 'rgba(233,237,239,.75)', fontSize: 18 }}>
          <span>RSVP · check-in QR</span>
          <span>{domain}</span>
        </div>
      </div>
    </div>
  );

  return new ImageResponse(kartu, {
    ...size,
    headers: { 'cache-control': 'public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800' },
  });
}

function balikKeKartuUmum(req: Request) {
  return new Response(null, { status: 302, headers: { location: new URL('/og', req.url).toString() } });
}
