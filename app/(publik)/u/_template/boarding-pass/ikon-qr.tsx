/* Pola mirip QR untuk pratinjau dan demo. Sengaja bukan QR yang bisa dipindai. */
export default function QrContoh() {
  const kotak: [number, number][] = [];
  for (let y = 0; y < 21; y++) {
    for (let x = 0; x < 21; x++) {
      const sudut = (x < 8 && y < 8) || (x > 12 && y < 8) || (x < 8 && y > 12);
      if (!sudut && (x * 7 + y * 13 + x * y * 3) % 5 < 2) kotak.push([x, y]);
    }
  }
  return (
    <svg viewBox="0 0 21 21" shapeRendering="crispEdges" role="img" aria-label="Contoh QR check-in">
      <path fill="currentColor" d={kotak.map(([x, y]) => `M${x} ${y}h1v1h-1z`).join('')} />
      {[[0, 0], [14, 0], [0, 14]].map(([x, y]) => (
        <g key={`${x}-${y}`} fill="currentColor">
          <path fillRule="evenodd" d={`M${x} ${y}h7v7h-7zM${x + 1} ${y + 1}h5v5h-5z`} />
          <path d={`M${x + 2} ${y + 2}h3v3h-3z`} />
        </g>
      ))}
    </svg>
  );
}
