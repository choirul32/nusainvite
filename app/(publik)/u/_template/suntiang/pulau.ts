'use client';

import dynamic from 'next/dynamic';

/* Pintu masuk klien.ts: CSS dan JS template ini tidak ikut terunduh di undangan bertemplate lain. */
export const Akar = dynamic(() => import('./klien').then((m) => m.Akar));
export const TombolUlang = dynamic(() => import('./klien').then((m) => m.TombolUlang));
export const HujanBunga = dynamic(() => import('./klien').then((m) => m.HujanBunga));
export const Hitung = dynamic(() => import('./klien').then((m) => m.Hitung));
export const JalanBendi = dynamic(() => import('./klien').then((m) => m.JalanBendi));
export const Kado = dynamic(() => import('./klien').then((m) => m.Kado));
export const Mahkota = dynamic(() => import('./klien').then((m) => m.Mahkota));
export const Pintu = dynamic(() => import('./klien').then((m) => m.Pintu));
export const RamGaleri = dynamic(() => import('./klien').then((m) => m.RamGaleri));
export const Rsvp = dynamic(() => import('./klien').then((m) => m.Rsvp));
export const Ucapan = dynamic(() => import('./klien').then((m) => m.Ucapan));
