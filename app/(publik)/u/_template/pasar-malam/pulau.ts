'use client';

import dynamic from 'next/dynamic';

/* Pintu masuk klien.ts: CSS dan JS template ini tidak ikut terunduh di undangan bertemplate lain. */
export const Akar = dynamic(() => import('./klien').then((m) => m.Akar));
export const TombolUlang = dynamic(() => import('./klien').then((m) => m.TombolUlang));
export const HujanBunga = dynamic(() => import('./klien').then((m) => m.HujanBunga));
export const Hampar = dynamic(() => import('./klien').then((m) => m.Hampar));
export const Ketuk = dynamic(() => import('./klien').then((m) => m.Ketuk));
export const Pintu = dynamic(() => import('./klien').then((m) => m.Pintu));
export const Pelataran = dynamic(() => import('./klien').then((m) => m.Pelataran));
export const Komidi = dynamic(() => import('./klien').then((m) => m.Komidi));
export const Hitung = dynamic(() => import('./klien').then((m) => m.Hitung));
export const Kereta = dynamic(() => import('./klien').then((m) => m.Kereta));
export const Galeri = dynamic(() => import('./klien').then((m) => m.Galeri));
export const Gelang = dynamic(() => import('./klien').then((m) => m.Gelang));
export const Rsvp = dynamic(() => import('./klien').then((m) => m.Rsvp));
export const Ucapan = dynamic(() => import('./klien').then((m) => m.Ucapan));
export const Kado = dynamic(() => import('./klien').then((m) => m.Kado));
export const Puncak = dynamic(() => import('./klien').then((m) => m.Puncak));
export const BonekaKita = dynamic(() => import('./klien').then((m) => m.BonekaKita));
export const Kejar = dynamic(() => import('./klien').then((m) => m.Kejar));
export const Tokoh = dynamic(() => import('./klien').then((m) => m.Tokoh));
