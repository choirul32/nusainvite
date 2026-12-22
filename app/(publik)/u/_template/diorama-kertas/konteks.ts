'use client';

import { createContext, useContext } from 'react';

/* Dari Kerangka ke bagian: toast dan pemutar ulang lorong pembuka. */

export type Diorama = { toast: (teks: string) => void; putarUlang: () => void };

export const KonteksDiorama = createContext<Diorama>({ toast: () => {}, putarUlang: () => {} });

export const useDiorama = () => useContext(KonteksDiorama);
