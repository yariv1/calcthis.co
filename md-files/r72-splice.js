/* Puts md-files/r72-block.js into assets/app.js and the R72 styles into assets/style.css (idempotent). Run after editing either: node md-files/r72-splice.js */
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
put('assets/app.js', '/* R72:BEGIN */', '/* R72:END */', fs.readFileSync(ROOT + 'md-files/r72-block.js', 'utf8'));
const P = '.p-r72';
const css = `/* R72:CSS ---- rule of 72 calculator (page class p-r72, also p-cc) ---- */
P .sl-head{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:16px}
P .sl-head .card-h2{margin:0}
P .sl-cur{width:auto;min-width:110px;flex:0 0 auto}
P .sl-cur .csel-panel{left:auto;right:0;width:300px;max-width:86vw;max-height:min(380px,60vh)}
P .av-note:empty{display:none}
P .av-note,P .cb-note{margin-bottom:15px}
P .r72-ex{margin:10px 0 0;display:flex;flex-wrap:wrap;gap:4px 14px;justify-content:center;font-size:14px;color:var(--ink-soft);align-items:center}
P #r72Body > div{min-width:0}
P .r72-svg{display:block;width:100%;height:auto;max-width:420px;margin:6px auto 0}
P .r72-key{display:flex;flex-wrap:wrap;gap:4px 14px;font-size:14px;color:var(--ink-soft);margin:6px 0 8px}
P .r72-key span{display:inline-flex;align-items:center;gap:6px}
P .r72-sw{display:inline-block;width:16px;height:4px;border-radius:2px;flex:0 0 auto;background:#B5761F}
P .r72-sw.r72-rule{background:repeating-linear-gradient(90deg,#37503F 0 6px,transparent 6px 9px)}
P .r72-sw.r72-dot3{background:repeating-linear-gradient(90deg,#6B5F52 0 2px,transparent 2px 5px)}
P .r72-sw.r72-dk{width:10px;height:10px;border-radius:5px;background:#37503F}
P .r72-sw.r72-goalk{width:12px;height:12px;border-radius:6px}
P .r72-row{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr) 108px;align-items:center;gap:8px;margin:6px 0;font-size:14px;color:var(--ink-soft)}
P .r72-row b{color:var(--ink);font-variant-numeric:tabular-nums;text-align:right;overflow-wrap:anywhere}
P .r72-row.r72-on .r72-rl{color:var(--ink);font-weight:700}
P .r72-track{display:block;height:12px;border-radius:6px;background:#F1EADD;overflow:hidden}
P .r72-track i{display:block;height:100%;background:#B5761F;border-radius:6px}
P #r72Body .dtable{width:100%}
P #r72Body .dtable td,P #r72Body .dtable th{font-size:14px;overflow-wrap:anywhere;padding-left:5px;padding-right:5px}
P #r72Body .dtable td:nth-child(n+2),P #r72Body .dtable th:nth-child(n+2){text-align:right;font-variant-numeric:tabular-nums}
P #r72Body .dtable td:nth-child(3){white-space:nowrap}
P #r72Body .dtable.r72-stack,P #r72Body .dtable.r72-stack tbody,P #r72Body .dtable.r72-stack tr{display:block;width:100%}
P #r72Body .dtable.r72-stack thead{display:none}
P #r72Body .dtable.r72-stack tr{padding:7px 0;border-bottom:1px solid var(--line)}
P #r72Body .dtable.r72-stack td{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:baseline;gap:12px;border:0;padding-top:2px;padding-bottom:2px;white-space:normal;text-align:right}
P #r72Body .dtable.r72-stack td::before{content:attr(data-h);text-align:left;color:var(--muted)}
P .r72-track i{min-width:4px}
P #r72Body tr.r72-best td{background:#EAF1EC}
P #r72Body tr.r72-exact td{font-weight:700;color:var(--ink)}
P #r72AgeT1{color:var(--ink);font-weight:600;font-size:14px;margin:0 0 8px}
@media print{P header,P .hero,P .related-calcs,P .content,P .site-footer,P .mbar,P .cc-tools,P #fbBtn{display:none!important}P .grid{display:block}P .grid > .card:first-child{display:none}}
/* R72:CSS END */`.replace(/\bP(?= )/g, P);
put('assets/style.css', '/* R72:CSS', '/* R72:CSS END */', css);
