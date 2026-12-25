/* Gaya dan bagian interaktif Herbarium dalam satu potongan. Dimuat hanya lewat pulau.ts. */
import '../adat/dasar.css';
import '../taman/dasar.css';
import './dasar.css';
import './sampul.css';
import './isi.css';
import './alat.css';

export { default as Akar, TombolUlang } from '../adat/akar';
export { default as HujanBunga } from '../adat/hujan-bunga';
export { default as Hampar } from '../taman/hampar';
export { default as Buket } from './buket';
export { default as Galeri } from './galeri';
export { Ketuk } from './hidup';
export { default as Hitung } from './hitung';
export { default as Kado } from './kado';
export { CahayaSampul, default as Lembaran } from './lembaran';
export { default as NamaBunga } from './nama-bunga';
export { default as Nyala } from './nyala';
export { default as Pintu } from './pintu';
export { default as Potret } from './potret';
export { default as Rsvp } from './rsvp';
export { default as Ucapan } from './ucapan';
