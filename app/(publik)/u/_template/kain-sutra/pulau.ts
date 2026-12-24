'use client';

import dynamic from 'next/dynamic';

/* Pintu masuk klien.ts: CSS dan JS template ini tidak ikut terunduh di undangan bertemplate lain. */
export const Akar = dynamic(() => import('./klien').then((m) => m.Akar));
export const TombolUlang = dynamic(() => import('./klien').then((m) => m.TombolUlang));
export const HujanBunga = dynamic(() => import('./klien').then((m) => m.HujanBunga));
export const Benang = dynamic(() => import('./klien').then((m) => m.Benang));
export const Galeri = dynamic(() => import('./klien').then((m) => m.Galeri));
export const Hitung = dynamic(() => import('./klien').then((m) => m.Hitung));
export const Jendela = dynamic(() => import('./klien').then((m) => m.Jendela));
export const Kado = dynamic(() => import('./klien').then((m) => m.Kado));
export const Pintu = dynamic(() => import('./klien').then((m) => m.Pintu));
export const Pita = dynamic(() => import('./klien').then((m) => m.Pita));
export const Rsvp = dynamic(() => import('./klien').then((m) => m.Rsvp));
export const Singkap = dynamic(() => import('./klien').then((m) => m.Singkap));
export const Ucapan = dynamic(() => import('./klien').then((m) => m.Ucapan));
