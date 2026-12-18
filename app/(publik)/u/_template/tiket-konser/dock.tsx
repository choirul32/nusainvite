'use client';

import type { StatusCek } from './konteks';
import { kurangiGerak } from './pakai-efek';

/* Bar atas (stub tamu + tombol musik/lightstick) dan dock navigasi mengambang. */

type PropsBar = {
  namaTamu: string;
  tampil: boolean;
  cek: StatusCek;
  musikAda: boolean;
  musikMain: boolean;
  onMusik: () => void;
};

export function BarAtas({ namaTamu, tampil, cek, musikAda, musikMain, onMusik }: PropsBar) {
  return (
    <div className="tk-top-bar">
      <span className={`tk-stub-chip${tampil ? ' tk-show' : ''}${cek ? ' tk-checked' : ''}`} aria-live="polite">
        <span className="tk-stub-chip-k">{cek ? (cek.absen ? '♥ TERKIRIM' : '✓ CHECKED IN') : 'ADMIT ONE'}</span>
        <span className="tk-stub-chip-v">{cek ? cek.nama : namaTamu}</span>
      </span>
      {musikAda ? (
        <button
          className={`tk-music-pill${musikMain ? ' tk-playing' : ''}`}
          type="button"
          title="Putar / Jeda Musik Latar"
          aria-pressed={musikMain}
          onClick={onMusik}
        >
          <span className="tk-lightstick" aria-hidden="true" />
          <span>{musikMain ? 'Musik Aktif' : 'Putar Backsound'}</span>
        </button>
      ) : null}
    </div>
  );
}

export type ItemDock = { id: string; label: string };

export function Dock({ item, aktif }: { item: ItemDock[]; aktif: string }) {
  return (
    <nav className="tk-bottom-dock" aria-label="Navigasi Undangan">
      {item.map((n) => (
        <a
          key={n.id}
          className={`tk-dock-link${n.id === aktif ? ' tk-active' : ''}`}
          href={`#${n.id}`}
          onClick={(e) => {
            e.preventDefault();
            document.getElementById(n.id)?.scrollIntoView({ behavior: kurangiGerak() ? 'auto' : 'smooth' });
          }}
        >
          {n.label}
        </a>
      ))}
    </nav>
  );
}
