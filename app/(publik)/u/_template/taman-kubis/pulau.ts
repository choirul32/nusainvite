'use client';

import dynamic from 'next/dynamic';

/* Pintu masuk klien.ts: CSS dan JS template ini tidak ikut terunduh di undangan bertemplate lain. */
export const Akar = dynamic(() => import('./klien').then((m) => m.Akar));
export const TombolUlang = dynamic(() => import('./klien').then((m) => m.TombolUlang));
export const HujanBunga = dynamic(() => import('./klien').then((m) => m.HujanBunga));
export const Hampar = dynamic(() => import('./klien').then((m) => m.Hampar));
export const Arus = dynamic(() => import('./klien').then((m) => m.Arus));
export const Galeri = dynamic(() => import('./klien').then((m) => m.Galeri));
export const Jangkar = dynamic(() => import('./klien').then((m) => m.Jangkar));
export const Ketuk = dynamic(() => import('./klien').then((m) => m.Ketuk));
export const Senja = dynamic(() => import('./klien').then((m) => m.Senja));
export const Hitung = dynamic(() => import('./klien').then((m) => m.Hitung));
export const Kado = dynamic(() => import('./klien').then((m) => m.Kado));
export const Karya = dynamic(() => import('./klien').then((m) => m.Karya));
export const Kertas = dynamic(() => import('./klien').then((m) => m.Kertas));
export const Latar = dynamic(() => import('./klien').then((m) => m.Latar));
export const Petak = dynamic(() => import('./klien').then((m) => m.Petak));
export const Pintu = dynamic(() => import('./klien').then((m) => m.Pintu));
export const Potret = dynamic(() => import('./klien').then((m) => m.Potret));
export const Rsvp = dynamic(() => import('./klien').then((m) => m.Rsvp));
export const KakiSampul = dynamic(() => import('./klien').then((m) => m.KakiSampul));
export const Ucapan = dynamic(() => import('./klien').then((m) => m.Ucapan));
