'use client';

import { useDiorama } from './konteks';

/* Memutar ulang lorong pembuka dari penutup halaman. */

export default function TombolUlang() {
  const { putarUlang } = useDiorama();
  return <button className="dk-tombol dk-garis" type="button" onClick={putarUlang}>Putar Ulang Pembuka</button>;
}
