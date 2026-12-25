/* Puts md-files/rz-block.js into assets/app.js and the RAISE styles into assets/style.css (idempotent). Run after editing either: node md-files/rz-splice.js */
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
put('assets/app.js', '/* RAISE:BEGIN */', '/* RAISE:END */', fs.readFileSync(ROOT + 'md-files/rz-block.js', 'utf8'));
const P = '.p-rz';
const css = `/* RAISE:CSS ---- raise calculator (page class p-rz, also p-cc) ---- */
P .sl-head{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:16px}
P .sl-head .card-h2{margin:0}
P .sl-cur{width:auto;min-width:110px;flex:0 0 auto}
P .sl-cur .csel-panel{left:auto;right:0;width:300px;max-width:86vw;max-height:min(380px,60vh)}
P .two{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:0 12px;align-items:start}
P .av-note:empty{display:none}
P .av-note,P .cb-note{margin-bottom:15px}
P .rz-ex{margin:10px 0 0;display:flex;flex-wrap:wrap;gap:4px 14px;justify-content:center;font-size:14px;color:var(--ink-soft);align-items:center}
P #rzBody > div{min-width:0}
P .rz-svg{display:block;width:100%;height:auto;max-width:420px;margin:6px auto 0}
P .rz-key{display:flex;flex-wrap:wrap;gap:4px 14px;font-size:14px;color:var(--ink-soft);margin:6px 0 8px}
P .rz-key span{display:inline-flex;align-items:center;gap:6px}
P .rz-sw{display:inline-block;width:16px;height:4px;border-radius:2px;flex:0 0 auto;background:#B5761F}
P .rz-sw.rz-b{background:repeating-linear-gradient(90deg,#37503F 0 7px,transparent 7px 11px)}
P .rz-sw.rz-flat{background:#6B5F52}
P .rz-sw.rz-inf{background:repeating-linear-gradient(90deg,#8F5C13 0 2px,transparent 2px 6px)}
P .rz-bar{display:flex;height:26px;border-radius:8px;overflow:hidden;background:#F1EADD;margin:6px 0}
P .rz-seg{display:block;height:100%}
P .rz-c-fed{background:#8F5C13}
P .rz-c-fica{background:#D9A85B}
P .rz-c-state{background:#A39A8C}
P .rz-c-keep{background:#37503F}
P .rz-sw.rz-c-fed,P .rz-sw.rz-c-fica,P .rz-sw.rz-c-state,P .rz-sw.rz-c-keep{width:12px;height:12px;border-radius:3px}
P #rzBody .dtable{width:100%}
P #rzBody .dtable td,P #rzBody .dtable th{font-size:14px;overflow-wrap:anywhere;padding-left:4px;padding-right:4px}
P #rzBody .dtable td:nth-child(n+2),P #rzBody .dtable th:nth-child(n+2){text-align:right;font-variant-numeric:tabular-nums}
P #rzBody tr.rz-on td{background:#EAF1EC}
P #rzBody .dtable td:nth-child(n+2){white-space:nowrap}
P #rzBody .dtable td:first-child,P #rzBody .dtable th:first-child{overflow-wrap:normal}
P #rzBody .dtable.rz-tight td,P #rzBody .dtable.rz-tight th{font-size:13px;padding-left:2px;padding-right:2px}
P #rzBody .dtable.rz-stack,P #rzBody .dtable.rz-stack tbody,P #rzBody .dtable.rz-stack tr{display:block;width:100%}
P #rzBody .dtable.rz-stack thead{display:none}
P #rzBody .dtable.rz-stack tr{border-bottom:1px solid var(--line);padding:6px 0}
P #rzBody .dtable.rz-stack td{display:flex;flex-wrap:wrap;justify-content:space-between;gap:0 10px;border:0;padding:2px 4px;text-align:left;font-size:14px}
P #rzBody .dtable.rz-stack td:first-child{font-weight:600}
P #rzBody .dtable.rz-stack td[data-l]:nth-child(n+2)::before{content:attr(data-l);color:var(--ink-soft)}
P #rzBody .dtable.rz-stack td:nth-child(n+2){white-space:normal}
@media print{P header,P .hero,P .related-calcs,P .content,P .site-footer,P .mbar,P .cc-tools,P #fbBtn{display:none!important}P .grid{display:block}P .grid > .card:first-child{display:none}}
/* RAISE:CSS END */`.replace(/\bP(?= )/g, P);
put('assets/style.css', '/* RAISE:CSS', '/* RAISE:CSS END */', css);
