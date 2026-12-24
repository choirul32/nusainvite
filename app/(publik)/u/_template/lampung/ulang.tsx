'use client';

import { createContext, useContext } from 'react';

/** Diisi Kerangka: memutar ulang pembuka lengkap dari atas halaman. */
export const KonteksUlang = createContext<() => void>(() => {});

export function TombolUlang() {
  const ulang = useContext(KonteksUlang);
  return <button className="lp-tombol" type="button" onClick={ulang}>Putar lagi pembukanya</button>;
}
