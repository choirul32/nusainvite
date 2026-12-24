'use client';

import { useState } from 'react';
import { kicau } from './bunyi';

/* Sepasang jalak Bali yang bertengger. Sesekali bernyanyi; diketuk, bernyanyi dan melompat. */
export default function Burung({ kelas = '' }: { kelas?: string }) {
  const [ke, setKe] = useState(0);
  return (
    <button className={`tj-jalak ${kelas}`} type="button" aria-label="Dengarkan kicau jalak Bali" onClick={() => { setKe((k) => k + 1); kicau(); kicau(0.55); }}>
      <i key={`a${ke}`} className={ke ? 'tj-lompat' : undefined} /><i key={`b${ke}`} className={ke ? 'tj-lompat' : undefined} />
    </button>
  );
}
