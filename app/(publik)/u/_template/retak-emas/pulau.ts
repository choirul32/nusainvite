'use client';

import dynamic from 'next/dynamic';

/* Pintu masuk klien.ts: CSS dan JS template ini tidak ikut terunduh di undangan bertemplate lain. */
export const Akar = dynamic(() => import('./klien').then((m) => m.Akar));
export const TombolUlang = dynamic(() => import('./klien').then((m) => m.TombolUlang));
export const HujanBunga = dynamic(() => import('./klien').then((m) => m.HujanBunga));
export const Hampar = dynamic(() => import('./klien').then((m) => m.Hampar));
export const Galeri = dynamic(() => import('./klien').then((m) => m.Galeri));
export const Hiasan = dynamic(() => import('./klien').then((m) => m.Hiasan));
export const Ketuk = dynamic(() => import('./klien').then((m) => m.Ketuk));
export const Hitung = dynamic(() => import('./klien').then((m) => m.Hitung));
export const Kado = dynamic(() => import('./klien').then((m) => m.Kado));
export const Kisah = dynamic(() => import('./klien').then((m) => m.Kisah));
export const Lempeng = dynamic(() => import('./klien').then((m) => m.Lempeng));
export const Panel = dynamic(() => import('./klien').then((m) => m.Panel));
export const Tepi = dynamic(() => import('./klien').then((m) => m.Tepi));
export const Pintu = dynamic(() => import('./klien').then((m) => m.Pintu));
export const Potret = dynamic(() => import('./klien').then((m) => m.Potret));
export const Rsvp = dynamic(() => import('./klien').then((m) => m.Rsvp));
export const BidangSampul = dynamic(() => import('./klien').then((m) => m.BidangSampul));
export const KepingNama = dynamic(() => import('./klien').then((m) => m.KepingNama));
export const Sambung = dynamic(() => import('./klien').then((m) => m.Sambung));
export const Ucapan = dynamic(() => import('./klien').then((m) => m.Ucapan));
