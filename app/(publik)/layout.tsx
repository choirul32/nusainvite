import '../ui.css';
import { Dokumen } from '../_bersama/dokumen';

export { metadata, viewport } from '../_bersama/dokumen';

export default function LayoutPublik({ children }: { children: React.ReactNode }) {
  return <Dokumen>{children}</Dokumen>;
}
