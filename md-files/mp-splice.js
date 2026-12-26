// Splices md-files/mp-block.js into assets/app.js (MPAY:BEGIN/END) and writes the page CSS into assets/style.css (MPAY:CSS). Run after every edit of mp-block.js.
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..') + '/';
const block = fs.readFileSync(ROOT + 'md-files/mp-block.js', 'utf8').replace(/\r\n/g, '\n').trimEnd() + '\n';
function put(file, fn) {
  let s = fs.readFileSync(ROOT + file, 'utf8'); const crlf = s.includes('\r\n'); s = s.replace(/\r\n/g, '\n');
  s = fn(s); fs.writeFileSync(ROOT + file, crlf ? s.replace(/\n/g, '\r\n') : s);
}
put('assets/app.js', (s) => {
  const a = s.indexOf('/* MPAY:BEGIN */'), b = s.indexOf('/* MPAY:END */');
  if (a >= 0) return s.slice(0, a) + block + s.slice(b + '/* MPAY:END */\n'.length);
  return s.trimEnd() + '\n\n' + block;
});

const P = '.p-mp';
const css = `/* MPAY:CSS ---- mortgage payoff calculator (page class p-mp, also p-cc) ---- */
${P} .sl-head{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:16px}
${P} .sl-head .card-h2{margin:0}
${P} .sl-cur{width:auto;min-width:110px;flex:0 0 auto}
${P} .sl-cur .csel-panel{left:auto;right:0;width:300px;max-width:86vw;max-height:min(380px,60vh)}
${P} .av-note:empty,${P} .cb-note:empty{display:none}
${P} .av-note,${P} .cb-note{margin-bottom:15px}
${P} .mp-chips{align-items:center;margin:0 0 15px;font-size:14px;color:var(--ink-soft)}
${P} .mp-chips > span{flex:1 0 100%}
${P} .mp-ex{margin:10px 0 0;text-align:center}
${P} #mpBody > div{min-width:0}
${P} .mp-bar{display:flex;height:18px;border-radius:8px;overflow:hidden;background:#F1EADD;margin:6px 0 8px}
${P} .mp-bar i{display:block;height:100%;min-width:2px}
${P} .mp-p{background:#37503F}
${P} .mp-i{background:#D4AC6C}
${P} .mp-m{background:#B5761F}
${P} .mp-t{background:#8A8F99}
${P} .mp-key{display:flex;flex-wrap:wrap;gap:4px 14px;font-size:14px;color:var(--ink-soft);margin:6px 0 8px}
${P} .mp-key span{display:inline-flex;align-items:center;gap:6px}
${P} .mp-sw{display:inline-block;width:14px;height:10px;border-radius:2px;flex:0 0 auto}
${P} .mp-svg{display:block;width:100%;height:auto;max-width:440px;margin:6px auto 0}
${P} .mp-evs{margin:6px 0 15px;padding-left:22px;font-size:14.5px;line-height:1.5;color:var(--ink)}
${P} .mp-evs li{margin:0 0 4px;overflow-wrap:anywhere}
${P} .mp-steps{margin:0 0 15px;padding-left:20px;font-size:14.5px;line-height:1.5;color:var(--ink)}
${P} .mp-steps li{margin:0 0 6px;overflow-wrap:anywhere}
${P} #mpBody .dtable{width:100%}
${P} #mpBody .dtable td:nth-child(n+2),${P} #mpBody .dtable th:nth-child(n+2){text-align:right;font-variant-numeric:tabular-nums}
${P} #mpBody tr.mp-sum td{background:#FBF1DC;font-weight:700}
${P} #mpBody .dtable td,${P} #mpBody .dtable th{overflow-wrap:break-word;word-break:normal}
${P} #mpBody .dtable td:nth-child(n+2),${P} #mpBody #mpSchT td:first-child{white-space:nowrap}
${P} #mpBody table.mp-tight td,${P} #mpBody table.mp-tight th{font-size:13px;padding-left:3px;padding-right:3px}
${P} #mpBody table.mp-stack,${P} #mpBody table.mp-stack tbody,${P} #mpBody table.mp-stack tr{display:block;width:100%}
${P} #mpBody table.mp-stack thead{display:none}
${P} #mpBody table.mp-stack tr{padding:6px 0;border-bottom:1.5px solid var(--line)}
${P} #mpBody table.mp-stack td{display:flex;justify-content:space-between;gap:10px;border:0;padding:2px 6px;text-align:right;overflow-wrap:anywhere;font-size:14px}
${P} #mpBody table.mp-stack td,${P} #mpBody table.mp-stack td:nth-child(n+2){white-space:normal}
${P} #mpBody table.mp-stack td:first-child{display:block;text-align:left;font-weight:700}
${P} #mpBody table.mp-stack td[data-h]::before{content:attr(data-h);text-align:left;color:var(--ink-soft);overflow-wrap:normal}
${P} .mp-tools{display:flex;flex-wrap:wrap;gap:8px 18px}
@media print{${P} header,${P} .hero,${P} .related-calcs,${P} .content,${P} .site-footer,${P} .mbar,${P} .cc-tools,${P} #fbBtn{display:none!important}${P} .grid{display:block}${P} .grid > .card:first-child{display:none}}
${P} .cb-note a,${P} .av-note a{font-weight:600;color:#8F5C13;text-decoration:underline;text-underline-offset:2px}
/* MPAY:CSSEND */
`;
put('assets/style.css', (s) => {
  const a = s.indexOf('/* MPAY:CSS ----'), b = s.indexOf('/* MPAY:CSSEND */');
  if (a >= 0) return s.slice(0, a) + css + s.slice(b + '/* MPAY:CSSEND */\n'.length);
  return s.trimEnd() + '\n\n' + css;
});
console.log('spliced');
