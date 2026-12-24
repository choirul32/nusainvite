'use client';

import dynamic from 'next/dynamic';

/* Pintu masuk klien.ts: CSS dan JS template ini tidak ikut terunduh di undangan bertemplate lain. */
export const Akar = dynamic(() => import('./klien').then((m) => m.Akar));
export const TombolUlang = dynamic(() => import('./klien').then((m) => m.TombolUlang));
export const HujanBunga = dynamic(() => import('./klien').then((m) => m.HujanBunga));
export const Hampar = dynamic(() => import('./klien').then((m) => m.Hampar));
export const Ketuk = dynamic(() => import('./klien').then((m) => m.Ketuk));
export const Pintu = dynamic(() => import('./klien').then((m) => m.Pintu));
export const Relief = dynamic(() => import('./klien').then((m) => m.Relief));
export const Papan = dynamic(() => import('./klien').then((m) => m.Papan));
export const Cahaya = dynamic(() => import('./klien').then((m) => m.Cahaya));
export const Potret = dynamic(() => import('./klien').then((m) => m.Potret));
export const Hitung = dynamic(() => import('./klien').then((m) => m.Hitung));
export const Galeri = dynamic(() => import('./klien').then((m) => m.Galeri));
export const Sepuh = dynamic(() => import('./klien').then((m) => m.Sepuh));
export const Rsvp = dynamic(() => import('./klien').then((m) => m.Rsvp));
export const Ucapan = dynamic(() => import('./klien').then((m) => m.Ucapan));
export const Kado = dynamic(() => import('./klien').then((m) => m.Kado));
