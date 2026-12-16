import './tailwind.css';
import '../ui.css';
import { Dokumen } from '../_bersama/dokumen';

export { metadata, viewport } from '../_bersama/dokumen';

/* Root layout dasbor + /masuk. ui.css masih dimuat selama layar lama belum diganti
   (redesign v2 R3-R8); dilepas di R9. tailwind.css hanya di grup ini. */
export default function LayoutAdmin({ children }: { children: React.ReactNode }) {
  return <Dokumen>{children}</Dokumen>;
}
