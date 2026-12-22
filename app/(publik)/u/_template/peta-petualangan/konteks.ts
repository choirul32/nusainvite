'use client';

import { createContext, useContext } from 'react';

/* Dari Kerangka ke stage: toast dan bonus XP setelah RSVP terkirim. */

export type Permainan = { toast: (teks: string) => void; bonus: () => void };

export const KonteksPermainan = createContext<Permainan>({ toast: () => {}, bonus: () => {} });

export const usePermainan = () => useContext(KonteksPermainan);
