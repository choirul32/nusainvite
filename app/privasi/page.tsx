import Link from 'next/link';
import { PRIVASI } from '@/lib/legal';
import { Markdown } from '../legal-markdown';

export const metadata = { title: 'Kebijakan Privasi' };

export default function Privasi() {
  return (
    <main style={{ maxWidth: 640, margin: '0 auto', padding: '28px 18px 60px' }}>
      <Markdown teks={PRIVASI} />
      <p style={{ marginTop: 26, fontSize: 13 }}><Link href="/syarat" style={{ color: '#14233B' }}>Syarat dan ketentuan</Link> · <Link href="/" style={{ color: '#14233B' }}>Beranda</Link></p>
    </main>
  );
}
