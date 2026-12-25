/* Puts md-files/pt-block.js into assets/app.js and the PROPTAX styles into assets/style.css (idempotent). Run after editing either: node md-files/pt-splice.js */
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..') + '/';
function put(rel, begin, end, block) {
  const f = ROOT + rel; let s = fs.readFileSync(f, 'utf8'); const crlf = s.includes('\r\n'); const nl = (t) => t.replace(/\r\n/g, '\n');
  s = nl(s); block = nl(block).replace(/\n+$/, '') + '\n';
  const a = s.indexOf(begin), b = s.indexOf(end);
  if (a >= 0 && b > a) s = s.slice(0, a) + block + s.slice(b + end.length).replace(/^\n/, '');
  else s = s.replace(/\n*$/, '\n') + block;
  fs.writeFileSync(f, crlf ? s.replace(/\n/g, '\r\n') : s);
  console.log('spliced', rel);
}
put('assets/app.js', '/* PROPTAX:BEGIN */', '/* PROPTAX:END */', fs.readFileSync(ROOT + 'md-files/pt-block.js', 'utf8'));
const P = '.p-pt';
const css = `/* PROPTAX:CSS ---- property tax calculator (page class p-pt, also p-cc) ---- */
P .sl-head{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:16px}
P .sl-head .card-h2{margin:0}
P .sl-cur{width:auto;min-width:110px;flex:0 0 auto}
P .sl-cur .csel-panel{left:auto;right:0;width:300px;max-width:86vw;max-height:min(380px,60vh)}
P .two{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:0 12px;align-items:start}
P .av-note:empty{display:none}
P .av-note,P .cb-note{margin-bottom:15px}
P .pt-none{margin:10px 0 0;display:flex;flex-wrap:wrap;gap:4px 14px;justify-content:center;font-size:14px;color:var(--ink-soft);align-items:center}
P #ptBody > div{min-width:0}
P #ptBody .dtable{width:100%}
P #ptBody .dtable td,P #ptBody .dtable th{font-size:14px;overflow-wrap:anywhere;padding-left:4px;padding-right:4px}
P #ptBody .dtable td:nth-child(n+2),P #ptBody .dtable th:nth-child(n+2){text-align:right;font-variant-numeric:tabular-nums}
P #ptBody tr.pt-on td{background:#EAF1EC}
P #ptBody .dtable td:nth-child(n+2){white-space:nowrap}
P #ptBody .dtable td:first-child,P #ptBody .dtable th:first-child{overflow-wrap:normal}
P #ptBody .dtable.pt-tight td,P #ptBody .dtable.pt-tight th{font-size:13px;padding-left:2px;padding-right:2px}
P #ptBody .dtable.pt-stack,P #ptBody .dtable.pt-stack tbody,P #ptBody .dtable.pt-stack tr{display:block;width:100%}
P #ptBody .dtable.pt-stack thead{display:none}
P #ptBody .dtable.pt-stack tr{border-bottom:1px solid var(--line);padding:6px 0}
P #ptBody .dtable.pt-stack td{display:flex;flex-wrap:wrap;justify-content:space-between;gap:0 10px;border:0;padding:2px 4px;text-align:left;font-size:14px}
P #ptBody .dtable.pt-stack td:first-child{font-weight:600}
P #ptBody .dtable.pt-stack td[data-l]:nth-child(n+2)::before{content:attr(data-l);color:var(--ink-soft)}
P #ptBody .dtable.pt-stack td:nth-child(n+2){white-space:normal}
@media print{P header,P .hero,P .related-calcs,P .content,P .site-footer,P .mbar,P .cc-tools,P #fbBtn{display:none!important}P .grid{display:block}P .grid > .card:first-child{display:none}}
P .pt-svg{display:block;width:100%;height:auto;max-width:420px;margin:6px auto 0}
P .pt-key{display:flex;flex-wrap:wrap;gap:4px 14px;font-size:14px;color:var(--ink-soft);margin:6px 0 8px}
P .pt-key span{display:inline-flex;align-items:center;gap:6px}
P .pt-sw{display:inline-block;flex:0 0 auto}
P .pt-k-tick{width:2px;height:14px;background:#9C8F7D}
P .pt-k-place{width:4px;height:14px;background:#B5761F}
P .pt-k-us{width:16px;height:3px;background:repeating-linear-gradient(90deg,#37503F 0 5px,transparent 5px 8px)}
P .pt-row{margin:0 0 10px}
P .pt-row p{display:flex;flex-wrap:wrap;justify-content:space-between;gap:0 12px;margin:0 0 4px;font-size:14px;color:var(--ink-soft)}
P .pt-row p b{color:var(--ink);font-variant-numeric:tabular-nums;overflow-wrap:anywhere}
P .pt-row i{display:block;height:12px;background:#F3EADA;border-radius:6px;overflow:hidden}
P .pt-row u{display:block;height:100%;min-width:3px;background:#37503F;border-radius:6px}
P .pt-row.pt-tax u{background:#B5761F}
P .st-ta{position:relative}
P .st-ta-list{position:absolute;left:0;right:0;top:calc(100% + 6px);z-index:40;max-height:320px;overflow-y:auto;background:var(--card);border:1px solid var(--line);border-radius:12px;box-shadow:var(--shadow);padding:7px;scrollbar-color:var(--amber) transparent;scrollbar-width:thin}
P .st-ta-opt{display:flex;justify-content:space-between;align-items:center;gap:12px;width:100%;text-align:left;font:inherit;font-size:14.5px;font-weight:500;color:var(--ink-soft);background:none;border:0;border-radius:8px;padding:9px 11px;cursor:pointer;transition:.12s}
P .st-ta-opt:hover{background:#F5EFE4;color:var(--ink)}
P .st-ta-opt.on{background:#F3EADA;color:var(--ink);font-weight:600}
P .st-ta-opt.kb{background:#F5EFE4;color:var(--ink)}
P .st-ta-none{font-size:14px;color:var(--muted);padding:9px 11px;line-height:1.45}
/* PROPTAX:CSS END */`.replace(/\bP(?= )/g, P);
put('assets/style.css', '/* PROPTAX:CSS', '/* PROPTAX:CSS END */', css);
