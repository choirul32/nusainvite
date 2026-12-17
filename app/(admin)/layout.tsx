import './tailwind.css';
import { Dokumen } from '../_bersama/dokumen';

export { metadata, viewport } from '../_bersama/dokumen';

/* Root layout dasbor + /masuk. Hanya tailwind.css; ui.css (halaman tamu) tidak dimuat di sini
   sejak R9. Kelas `nx-lompat` dari Dokumen bersama diberi gaya di tailwind.css. */
export default function LayoutAdmin({ children }: { children: React.ReactNode }) {
  return <Dokumen>{children}</Dokumen>;
}
