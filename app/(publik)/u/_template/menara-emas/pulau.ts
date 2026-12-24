'use client';

import dynamic from 'next/dynamic';

/* Pintu masuk klien.ts: CSS dan JS template ini tidak ikut terunduh di undangan bertemplate lain. */
export const Akar = dynamic(() => import('./klien').then((m) => m.Akar));
export const TombolUlang = dynamic(() => import('./klien').then((m) => m.TombolUlang));
export const HujanBunga = dynamic(() => import('./klien').then((m) => m.HujanBunga));
export const Hampar = dynamic(() => import('./klien').then((m) => m.Hampar));
export const Ketuk = dynamic(() => import('./klien').then((m) => m.Ketuk));
export const Pintu = dynamic(() => import('./klien').then((m) => m.Pintu));
export const Lantai = dynamic(() => import('./klien').then((m) => m.Lantai));
export const Papan = dynamic(() => import('./klien').then((m) => m.Papan));
export const Penunjuk = dynamic(() => import('./klien').then((m) => m.Penunjuk));
export const Gerbang = dynamic(() => import('./klien').then((m) => m.Gerbang));
export const Hitung = dynamic(() => import('./klien').then((m) => m.Hitung));
export const Kisah = dynamic(() => import('./klien').then((m) => m.Kisah));
export const Galeri = dynamic(() => import('./klien').then((m) => m.Galeri));
export const Jendela = dynamic(() => import('./klien').then((m) => m.Jendela));
export const Rsvp = dynamic(() => import('./klien').then((m) => m.Rsvp));
export const Ucapan = dynamic(() => import('./klien').then((m) => m.Ucapan));
export const Kado = dynamic(() => import('./klien').then((m) => m.Kado));
