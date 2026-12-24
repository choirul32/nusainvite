'use client';

import dynamic from 'next/dynamic';

/* Pintu masuk klien.ts: CSS dan JS template ini tidak ikut terunduh di undangan bertemplate lain. */
export const Akar = dynamic(() => import('./klien').then((m) => m.Akar));
export const TombolUlang = dynamic(() => import('./klien').then((m) => m.TombolUlang));
export const HujanBunga = dynamic(() => import('./klien').then((m) => m.HujanBunga));
export const Hampar = dynamic(() => import('./klien').then((m) => m.Hampar));
export const Anjing = dynamic(() => import('./klien').then((m) => m.Anjing));
export const Ayam = dynamic(() => import('./klien').then((m) => m.Ayam));
export const Dapur = dynamic(() => import('./klien').then((m) => m.Dapur));
export const Galeri = dynamic(() => import('./klien').then((m) => m.Galeri));
export const Hitung = dynamic(() => import('./klien').then((m) => m.Hitung));
export const Kado = dynamic(() => import('./klien').then((m) => m.Kado));
export const Ketuk = dynamic(() => import('./klien').then((m) => m.Ketuk));
export const Pintu = dynamic(() => import('./klien').then((m) => m.Pintu));
export const Rsvp = dynamic(() => import('./klien').then((m) => m.Rsvp));
export const Ucapan = dynamic(() => import('./klien').then((m) => m.Ucapan));
