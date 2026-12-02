import Link from 'next/link';
import { SYARAT } from '@/lib/legal';
import { Markdown } from '../legal-markdown';

export const metadata = { title: 'Syarat dan Ketentuan' };

export default function Syarat() {
  return (
    <main style={{ maxWidth: 640, margin: '0 auto', padding: '28px 18px 60px' }}>
      <Markdown teks={SYARAT} />
      <p style={{ marginTop: 26, fontSize: 13 }}><Link href="/privasi" style={{ color: '#14233B' }}>Kebijakan privasi</Link> · <Link href="/" style={{ color: '#14233B' }}>Beranda</Link></p>
    </main>
  );
}
