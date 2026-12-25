/* Puts md-files/be-block.js into assets/app.js and the BREAKEVEN styles into assets/style.css (idempotent). Run after editing either: node md-files/be-splice.js */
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
put('assets/app.js', '/* BREAKEVEN:BEGIN */', '/* BREAKEVEN:END */', fs.readFileSync(ROOT + 'md-files/be-block.js', 'utf8'));
const P = '.p-be';
const css = `/* BREAKEVEN:CSS ---- break even calculator (page class p-be, also p-cc) ---- */
P .sl-head{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:16px}
P .sl-head .card-h2{margin:0}
P .sl-cur{width:auto;min-width:110px;flex:0 0 auto}
P .sl-cur .csel-panel{left:auto;right:0;width:300px;max-width:86vw;max-height:min(380px,60vh)}
P .two{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:0 12px;align-items:start}
P .av-note:empty{display:none}
P .av-note,P .cb-note{margin-bottom:15px}
P .be-ex{margin:10px 0 0;display:flex;flex-wrap:wrap;gap:4px 14px;justify-content:center;font-size:14px;color:var(--ink-soft);align-items:center}
P #beBody > div{min-width:0}
P #beBody .dtable{width:100%}
P #beBody .dtable td,P #beBody .dtable th{font-size:14px;overflow-wrap:anywhere;padding-left:4px;padding-right:4px}
P #beBody .dtable td:nth-child(n+2),P #beBody .dtable th:nth-child(n+2){text-align:right;font-variant-numeric:tabular-nums}
P #beBody tr.be-on td{background:#EAF1EC}
P #beBody .dtable td:nth-child(n+2){white-space:nowrap}
P #beBody .dtable td:first-child,P #beBody .dtable th:first-child{overflow-wrap:normal}
P #beBody .dtable.be-tight td,P #beBody .dtable.be-tight th{font-size:13px;padding-left:2px;padding-right:2px}
P #beBody .dtable.be-stack,P #beBody .dtable.be-stack tbody,P #beBody .dtable.be-stack tr{display:block;width:100%}
P #beBody .dtable.be-stack thead{display:none}
P #beBody .dtable.be-stack tr{border-bottom:1px solid var(--line);padding:6px 0}
P #beBody .dtable.be-stack td{display:flex;flex-wrap:wrap;justify-content:space-between;gap:0 10px;border:0;padding:2px 4px;text-align:left;font-size:14px}
P #beBody .dtable.be-stack td:first-child{font-weight:600}
P #beBody .dtable.be-stack td[data-l]:nth-child(n+2)::before{content:attr(data-l);color:var(--ink-soft)}
P #beBody .dtable.be-stack td:nth-child(n+2){white-space:normal}
@media print{P header,P .hero,P .related-calcs,P .content,P .site-footer,P .mbar,P .cc-tools,P #fbBtn{display:none!important}P .grid{display:block}P .grid > .card:first-child{display:none}}
P .be-svg{display:block;width:100%;height:auto;max-width:420px;margin:6px auto 0}
P .be-key{display:flex;flex-wrap:wrap;gap:4px 14px;font-size:14px;color:var(--ink-soft);margin:6px 0 8px}
P .be-key span{display:inline-flex;align-items:center;gap:6px}
P .be-sw{display:inline-block;width:16px;height:4px;border-radius:2px;flex:0 0 auto}
P .be-sw.be-sales{background:#37503F}
P .be-sw.be-cost{background:#B5761F}
P .be-sw.be-fix{background:repeating-linear-gradient(90deg,#6B5F52 0 2px,transparent 2px 6px)}
P .be-sw.be-exp{background:repeating-linear-gradient(90deg,#8F5C13 0 7px,transparent 7px 11px)}
P .be-sw.be-safe{height:6px;background:#37503F}
P .be-sw.be-loss,P .be-sw.be-gain{width:12px;height:12px;border-radius:3px;background:#F4D9CF}
P .be-sw.be-gain{background:#DCE9DF}
P .be-range{width:100%;accent-color:#B5761F;margin:2px 0 4px}
P .be-row{border-top:1px solid var(--line);padding-top:12px}
P .be-rm{margin:-8px 0 12px;text-align:right}
P .be-add{margin:0 0 15px}
/* BREAKEVEN:CSS END */`.replace(/\bP(?= )/g, P);
put('assets/style.css', '/* BREAKEVEN:CSS', '/* BREAKEVEN:CSS END */', css);
