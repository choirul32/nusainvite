'use client';

import dynamic from 'next/dynamic';

/* Pintu masuk klien.ts: CSS dan JS template ini tidak ikut terunduh di undangan bertemplate lain. */
export const Akar = dynamic(() => import('./klien').then((m) => m.Akar));
export const TombolUlang = dynamic(() => import('./klien').then((m) => m.TombolUlang));
export const HujanBunga = dynamic(() => import('./klien').then((m) => m.HujanBunga));
export const Hampar = dynamic(() => import('./klien').then((m) => m.Hampar));
export const Ketuk = dynamic(() => import('./klien').then((m) => m.Ketuk));
export const Penonton = dynamic(() => import('./klien').then((m) => m.Penonton));
export const Petugas = dynamic(() => import('./klien').then((m) => m.Petugas));
export const TiraiAkhir = dynamic(() => import('./klien').then((m) => m.TiraiAkhir));
export const Pintu = dynamic(() => import('./klien').then((m) => m.Pintu));
export const Poster = dynamic(() => import('./klien').then((m) => m.Poster));
export const Hitung = dynamic(() => import('./klien').then((m) => m.Hitung));
export const Klaket = dynamic(() => import('./klien').then((m) => m.Klaket));
export const Galeri = dynamic(() => import('./klien').then((m) => m.Galeri));
export const Popcorn = dynamic(() => import('./klien').then((m) => m.Popcorn));
export const Rsvp = dynamic(() => import('./klien').then((m) => m.Rsvp));
export const Ucapan = dynamic(() => import('./klien').then((m) => m.Ucapan));
export const Kado = dynamic(() => import('./klien').then((m) => m.Kado));
