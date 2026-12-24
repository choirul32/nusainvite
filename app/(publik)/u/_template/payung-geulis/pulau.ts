'use client';

import dynamic from 'next/dynamic';

/* Pintu masuk klien.ts: CSS dan JS template ini tidak ikut terunduh di undangan bertemplate lain. */
export const Akar = dynamic(() => import('./klien').then((m) => m.Akar));
export const TombolUlang = dynamic(() => import('./klien').then((m) => m.TombolUlang));
export const Hitung = dynamic(() => import('./klien').then((m) => m.Hitung));
export const JalanKisah = dynamic(() => import('./klien').then((m) => m.JalanKisah));
export const Kado = dynamic(() => import('./klien').then((m) => m.Kado));
export const Pintu = dynamic(() => import('./klien').then((m) => m.Pintu));
export const RodaGaleri = dynamic(() => import('./klien').then((m) => m.RodaGaleri));
export const Rsvp = dynamic(() => import('./klien').then((m) => m.Rsvp));
export const Sawer = dynamic(() => import('./klien').then((m) => m.Sawer));
export const Sembur = dynamic(() => import('./klien').then((m) => m.Sembur));
export const Ucapan = dynamic(() => import('./klien').then((m) => m.Ucapan));
