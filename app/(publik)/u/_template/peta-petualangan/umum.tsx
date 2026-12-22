import type { ReactNode } from 'react';
import type { InfoStage } from './data';

/* Potongan kecil yang dipakai banyak stage: ikon dari sprite dan pembungkus stage. Kelas
   pt-tampak/pt-tercapai ditambahkan Kerangka saat stage terlihat. */

export function Ikon({ id }: { id: string }) {
  return <svg className="pt-ikon" aria-hidden="true"><use href={`#pt-i-${id}`} /></svg>;
}

type Props = { info: InfoStage; kicker: string; judul: string; lencana?: string; children: ReactNode };

export function Stage({ info, kicker, judul, lencana, children }: Props) {
  const tamat = info.kunci === 'tamat';
  return (
    <>
      {info.no > 1 ? <div className="pt-jejak" aria-hidden="true"><i /><i /><i /><i /><i /></div> : null}
      <section className={`pt-stage pt-muncul${tamat ? ' pt-tamat' : ''}`} id={`pt-st-${info.kunci}`} aria-label={info.nama}>
        <div className="pt-stage-kepala">
          <p className="pt-stage-no">Stage {String(info.no).padStart(2, '0')} · {kicker}</p>
          <h2>{judul}</h2>
          {lencana ? <span className="pt-lencana">{lencana}</span> : null}
          <span className="pt-cek" aria-hidden="true">{tamat ? 'Clear!' : 'Checkpoint'}</span>
        </div>
        <div className="pt-stage-badan">{children}</div>
      </section>
    </>
  );
}
