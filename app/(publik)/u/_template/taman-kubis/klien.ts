/* Gaya dan bagian interaktif Taman Seribu Sudut dalam satu potongan. Dimuat hanya lewat pulau.ts. */
import '../adat/dasar.css';
import '../taman/dasar.css';
import './dasar.css';
import './sampul.css';
import './isi.css';

export { default as Akar, TombolUlang } from '../adat/akar';
export { default as HujanBunga } from '../adat/hujan-bunga';
export { default as Hampar } from '../taman/hampar';
export { default as Arus } from './arus';
export { default as Galeri } from './galeri';
export { Jangkar, Ketuk, Senja } from './hidup';
export { default as Hitung } from './hitung';
export { default as Kado } from './kado';
export { default as Karya } from './karya';
export { Kertas, Latar, Petak } from './panel';
export { default as Pintu } from './pintu';
export { default as Potret } from './potret';
export { default as Rsvp } from './rsvp';
export { KakiSampul } from './sampul';
export { default as Ucapan } from './ucapan';
