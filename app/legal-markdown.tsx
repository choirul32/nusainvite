export function Markdown({ teks }: { teks: string }) {
  const blok = teks.split('\n');
  return (
    <div style={{ fontSize: 14, lineHeight: 1.75, color: '#33415C' }}>
      {blok.map((b, i) => {
        const t = b.trim();
        if (!t) return <div key={i} style={{ height: 8 }} />;
        if (t.startsWith('# ')) return <h1 key={i} style={{ fontSize: 23, color: '#14233B', margin: '0 0 12px' }}>{t.slice(2)}</h1>;
        if (t.startsWith('## ')) return <h2 key={i} style={{ fontSize: 16, color: '#14233B', margin: '20px 0 8px' }}>{t.slice(3)}</h2>;
        if (t.startsWith('- ')) return <div key={i} style={{ paddingLeft: 16, textIndent: -12 }}>• {t.slice(2)}</div>;
        return <p key={i} style={{ margin: '6px 0' }}>{t}</p>;
      })}
    </div>
  );
}
