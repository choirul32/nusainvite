/* eslint-disable @typescript-eslint/no-require-imports -- skrip Node CommonJS, bukan kode bundel */
// checklist.md → release/readiness.html (satu file, tanpa jaringan, tanpa dependensi)
// Pakai: node scripts/build-readiness.js [root-proyek]
// Mengharapkan checklist.md dengan format: ## A06 Auth & Akun + tabel | ID | Item | Prio | Status | MS | Catatan |
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(process.argv[2] || process.cwd());
const src = fs.readFileSync(path.join(ROOT, 'checklist.md'), 'utf8');
const judul = (src.match(/^#\s+(.+)$/m) || [, 'Release Readiness'])[1].replace(/^Checklist[^—]*[—–-]?\s*/, '').trim();
const tanggal = new Date().toISOString().slice(0, 10);

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const cats = [];
let cur = null;
for (const raw of src.split(/\r?\n/)) {
  const line = raw.trim();
  const h = line.match(/^##\s+(.+)$/);
  if (h) {
    const m = h[1].match(/^([A-Z0-9-]+)\s+(.+)$/);
    cur = { id: m ? m[1] : h[1], name: m ? m[2] : h[1], note: '', na: false, items: [] };
    cats.push(cur);
    continue;
  }
  if (!cur) continue;
  if (/^N\/A\s*\(/.test(line)) { cur.na = true; cur.note = line; continue; }
  if (!line.startsWith('|')) continue;
  if (/^\|[\s:|-]+\|$/.test(line)) continue;
  const c = line.split('|').slice(1, -1).map(s => s.trim());
  if (c[0] === 'ID' || c.length < 6) continue;
  cur.items.push({ id: c[0], item: c[1], prio: c[2], status: c[3], ms: c[4], note: c[5] });
}

const all = cats.flatMap(c => c.items);
const live = all.filter(i => i.status !== 'N/A');
const n = s => all.filter(i => i.status === s).length;
const pct = (a, b) => b ? Math.round(a / b * 100) : 0;
const ofPrio = p => live.filter(i => i.prio === p);

const stat = {
  total: all.length, hidup: live.length, done: n('DONE'), wip: n('WIP'), review: n('REVIEW'),
  blocked: n('BLOCKED'), todo: n('TODO'), na: n('N/A'),
  siap: pct(n('DONE'), live.length),
  p0: pct(ofPrio('P0').filter(i => i.status === 'DONE').length, ofPrio('P0').length),
  p1: pct(ofPrio('P1').filter(i => i.status === 'DONE').length, ofPrio('P1').length),
  p0sisa: ofPrio('P0').filter(i => i.status !== 'DONE').length,
};

const MSS = ['M0', 'M1', 'M2', 'M3', 'M4', 'M5', 'M6'];
const msData = MSS.map(ms => {
  const it = live.filter(i => i.ms === ms);
  const d = it.filter(i => i.status === 'DONE').length;
  return { ms, total: it.length, done: d, pct: pct(d, it.length),
    wip: it.filter(i => i.status === 'WIP').length,
    review: it.filter(i => i.status === 'REVIEW').length,
    blocked: it.filter(i => i.status === 'BLOCKED').length };
});

const html = `<!DOCTYPE html><html lang="id"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>Release Readiness — ${esc(judul)}</title>
<style>
:root{--ink:#16211B;--ink2:#3E4F45;--muted:#6B8074;--bg:#F7F8F5;--card:#fff;--line:#E3E7E1;
--green:#1F7A54;--green-d:#14563A;--green-s:#E7F2EA;--red:#AE3C2B;--red-s:#FBEAE5;
--amber:#8A5A12;--amber-s:#FBF0DC;--blue:#2C5C8F;--blue-s:#E6EFF7;--grey:#6E7A74;--grey-s:#EEF0EE}
@media(prefers-color-scheme:dark){:root{--ink:#E8EDE8;--ink2:#BAC7BE;--muted:#8FA096;--bg:#111713;
--card:#18201B;--line:#2A342D;--green:#57B98C;--green-d:#8FD9B4;--green-s:#1D3328;
--red:#E88E7C;--red-s:#3A211C;--amber:#E0B26A;--amber-s:#382C17;--blue:#8CB6DE;--blue-s:#1B2A38;
--grey:#9AA4A0;--grey-s:#222A25}}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:14px/1.45 "Plus Jakarta Sans","Segoe UI",system-ui,sans-serif}
.wrap{max-width:1180px;margin:0 auto;padding:28px 18px 60px}h1{font-size:23px;margin:0 0 4px;letter-spacing:-.02em}
.sub{color:var(--muted);font-size:12.5px;margin-bottom:20px}
.cards{display:grid;grid-template-columns:repeat(2,1fr);gap:10px;margin-bottom:18px}
@media(min-width:760px){.cards{grid-template-columns:repeat(5,1fr)}}
.card{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:12px 13px}
.card .l{font-size:10.5px;text-transform:uppercase;letter-spacing:.07em;color:var(--muted);font-weight:750}
.card .v{font-size:23px;font-weight:800;margin-top:3px}.card .s{font-size:11px;color:var(--muted);margin-top:2px}
.big .v{font-size:30px;color:var(--green-d)}
.panel{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:14px;margin-bottom:16px}
.panel h2{font-size:12px;text-transform:uppercase;letter-spacing:.08em;color:var(--muted);margin:0 0 12px}
.msrow{display:grid;grid-template-columns:34px 1fr 74px;gap:10px;align-items:center;font-size:12px;margin-bottom:9px}
.msbar{height:9px;border-radius:5px;background:var(--grey-s);overflow:hidden;display:flex}
.msbar i{display:block;height:100%}.msrow .pct{text-align:right;font-weight:750}
.legend{display:flex;gap:12px;flex-wrap:wrap;font-size:11px;color:var(--muted);margin-top:12px}
.dot{display:inline-block;width:8px;height:8px;border-radius:2px;margin-right:4px}
.tools{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:14px}
.tools input,.tools select{padding:8px 10px;border:1px solid var(--line);border-radius:8px;background:var(--card);color:var(--ink);font-size:12.5px}
.tools input{flex:1;min-width:160px}
details{background:var(--card);border:1px solid var(--line);border-radius:12px;margin-bottom:9px;overflow:hidden}
details.na{opacity:.62}
summary{padding:11px 13px;cursor:pointer;display:flex;align-items:center;gap:9px;font-weight:700;font-size:13px;list-style:none}
summary::-webkit-details-marker{display:none}summary .cnt{font-weight:600;color:var(--muted);font-size:11.5px}
summary .bar{flex:1;height:5px;background:var(--grey-s);border-radius:3px;overflow:hidden;max-width:140px;margin-left:auto}
summary .bar i{display:block;height:100%;background:var(--green)}
table{width:100%;border-collapse:collapse;font-size:12.5px}
th{text-align:left;font-size:10px;letter-spacing:.07em;text-transform:uppercase;color:var(--muted);border-top:1px solid var(--line);border-bottom:1px solid var(--line);padding:7px 8px}
td{padding:8px;border-bottom:1px solid var(--line);vertical-align:top}tr:last-child td{border-bottom:0}
td.id{font-family:ui-monospace,Menlo,monospace;font-size:11.5px;color:var(--muted);white-space:nowrap}
td.note{color:var(--muted);font-size:11.5px;max-width:380px}
.pill{display:inline-block;font-size:10px;font-weight:800;padding:2px 7px;border-radius:5px;white-space:nowrap}
.s-DONE{background:var(--green-s);color:var(--green-d)}.s-WIP{background:var(--amber-s);color:var(--amber)}
.s-REVIEW{background:var(--blue-s);color:var(--blue)}.s-BLOCKED{background:var(--red-s);color:var(--red)}
.s-TODO{background:var(--grey-s);color:var(--grey)}.s-NA{color:var(--grey);border:1px dashed var(--line)}
.prio{font-weight:800;font-size:10.5px;color:var(--ink2)}.p0{color:var(--red)}.hide{display:none!important}
@media(max-width:760px){td.note,th.note{display:none}.wrap{padding:20px 12px 40px}h1{font-size:19px}.card .v{font-size:19px}.big .v{font-size:25px}}
</style></head><body><div class="wrap">
<h1>Release Readiness — ${esc(judul)}</h1>
<div class="sub">Diperbarui ${tanggal} · sumber: checklist.md</div>
<div class="cards">
<div class="card big"><div class="l">Siap rilis</div><div class="v">${stat.siap}%</div><div class="s">${stat.done} DONE dari ${stat.hidup} item</div></div>
<div class="card"><div class="l">P0 selesai</div><div class="v">${stat.p0}%</div><div class="s">${stat.p0sisa} P0 belum selesai</div></div>
<div class="card"><div class="l">P1 selesai</div><div class="v">${stat.p1}%</div><div class="s">wajib rilis pertama</div></div>
<div class="card"><div class="l">Sedang jalan</div><div class="v">${stat.wip + stat.review}</div><div class="s">${stat.wip} WIP · ${stat.review} REVIEW</div></div>
<div class="card"><div class="l">BLOCKED / N/A</div><div class="v">${stat.blocked} / ${stat.na}</div><div class="s">${stat.blocked ? 'ada penghalang' : 'tidak ada penghalang'}</div></div>
</div>
<div class="panel"><h2>Progres per milestone</h2>
${msData.map(m => {
  const f = v => m.total ? v / m.total * 100 : 0;
  return `<div class="msrow"><b>${m.ms}</b><div class="msbar"><i style="width:${f(m.done)}%;background:var(--green)"></i><i style="width:${f(m.review)}%;background:var(--blue)"></i><i style="width:${f(m.wip)}%;background:var(--amber)"></i><i style="width:${f(m.blocked)}%;background:var(--red)"></i></div><span class="pct">${m.pct}% <span style="color:var(--muted);font-weight:500">${m.done}/${m.total}</span></span></div>`;
}).join('')}
<div class="legend"><span><i class="dot" style="background:var(--green)"></i>DONE</span><span><i class="dot" style="background:var(--blue)"></i>REVIEW</span><span><i class="dot" style="background:var(--amber)"></i>WIP</span><span><i class="dot" style="background:var(--red)"></i>BLOCKED</span><span><i class="dot" style="background:var(--grey-s)"></i>belum mulai</span></div>
</div>
<div class="tools"><input id="q" placeholder="Cari ID, item, atau catatan…"><select id="fStatus"><option value="">Semua status</option>${['TODO','WIP','REVIEW','DONE','BLOCKED','N/A'].map(s => `<option>${s}</option>`).join('')}</select><select id="fMs"><option value="">Semua milestone</option>${MSS.map(m => `<option>${m}</option>`).join('')}</select><select id="fPrio"><option value="">Semua prioritas</option>${['P0','P1','P2','P3','P4'].map(p => `<option>${p}</option>`).join('')}</select></div>
${cats.map((c, ci) => {
  const tot = c.items.length, done = c.items.filter(i => i.status === 'DONE').length;
  const p = tot ? Math.round(done / tot * 100) : 0;
  return `<details class="${c.na ? 'na' : ''}" data-cat="${ci}"><summary>${esc(c.id)} ${esc(c.name)}<span class="cnt">${c.na ? 'N/A' : done + '/' + tot}</span>${c.na ? '' : `<span class="bar"><i style="width:${p}%"></i></span>`}</summary>
${c.na ? `<div style="padding:0 13px 12px;color:var(--muted);font-size:12px">${esc(c.note)}</div>`
  : `<table><thead><tr><th>ID</th><th>Item</th><th>Prio</th><th>Status</th><th>MS</th><th class="note">Catatan</th></tr></thead><tbody>${c.items.map(i => `<tr data-status="${esc(i.status)}" data-ms="${esc(i.ms)}" data-prio="${esc(i.prio)}" data-q="${esc((i.id + ' ' + i.item + ' ' + i.note).toLowerCase())}"><td class="id">${esc(i.id)}</td><td>${esc(i.item)}</td><td class="prio ${i.prio === 'P0' ? 'p0' : ''}">${esc(i.prio)}</td><td><span class="pill s-${esc(i.status.replace('/', ''))}">${esc(i.status)}</span></td><td>${esc(i.ms)}</td><td class="note">${esc(i.note)}</td></tr>`).join('')}</tbody></table>`}</details>`;
}).join('\n')}
</div>
<script>
const q=document.getElementById('q'),fs=document.getElementById('fStatus'),fm=document.getElementById('fMs'),fp=document.getElementById('fPrio');
function filter(){const t=q.value.toLowerCase().trim(),s=fs.value,m=fm.value,p=fp.value;
document.querySelectorAll('details[data-cat]').forEach(d=>{let show=0;d.querySelectorAll('tbody tr').forEach(tr=>{
const ok=(!t||tr.dataset.q.includes(t))&&(!s||tr.dataset.status===s)&&(!m||tr.dataset.ms===m)&&(!p||tr.dataset.prio===p);
tr.classList.toggle('hide',!ok);if(ok)show++;});const ada=d.querySelectorAll('tbody tr').length>0;
d.classList.toggle('hide',ada&&show===0);if(show&&(t||s||m||p))d.open=true;});}
[q,fs,fm,fp].forEach(el=>el.addEventListener('input',filter));
</script>
</body></html>`;

fs.mkdirSync(path.join(ROOT, 'release'), { recursive: true });
fs.writeFileSync(path.join(ROOT, 'release', 'readiness.html'), html);
console.log(JSON.stringify({ ...stat, items: stat.total, ms: msData }));
