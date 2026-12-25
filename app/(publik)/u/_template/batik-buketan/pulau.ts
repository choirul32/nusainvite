'use client';

import dynamic from 'next/dynamic';

/* Pintu masuk klien.ts: CSS dan JS template ini tidak ikut terunduh di undangan bertemplate lain. */
export const Akar = dynamic(() => import('./klien').then((m) => m.Akar));
export const TombolUlang = dynamic(() => import('./klien').then((m) => m.TombolUlang));
export const HujanBunga = dynamic(() => import('./klien').then((m) => m.HujanBunga));
export const Hampar = dynamic(() => import('./klien').then((m) => m.Hampar));
export const Colet = dynamic(() => import('./klien').then((m) => m.Colet));
export const Galeri = dynamic(() => import('./klien').then((m) => m.Galeri));
export const Ketuk = dynamic(() => import('./klien').then((m) => m.Ketuk));
export const Hitung = dynamic(() => import('./klien').then((m) => m.Hitung));
export const Kado = dynamic(() => import('./klien').then((m) => m.Kado));
export const Kain = dynamic(() => import('./klien').then((m) => m.Kain));
export const Pintu = dynamic(() => import('./klien').then((m) => m.Pintu));
export const Potret = dynamic(() => import('./klien').then((m) => m.Potret));
export const Rembes = dynamic(() => import('./klien').then((m) => m.Rembes));
export const Rsvp = dynamic(() => import('./klien').then((m) => m.Rsvp));
export const Ucapan = dynamic(() => import('./klien').then((m) => m.Ucapan));
