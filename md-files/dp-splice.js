// Splices md-files/dp-block.js into assets/app.js (DPAY:BEGIN/END) and writes the page CSS into assets/style.css (DPAY:CSS). Run after every edit of dp-block.js.
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..') + '/';
const block = fs.readFileSync(ROOT + 'md-files/dp-block.js', 'utf8').replace(/\r\n/g, '\n').trimEnd() + '\n';
function put(file, fn) {
  let s = fs.readFileSync(ROOT + file, 'utf8'); const crlf = s.includes('\r\n'); s = s.replace(/\r\n/g, '\n');
  s = fn(s); fs.writeFileSync(ROOT + file, crlf ? s.replace(/\n/g, '\r\n') : s);
}
put('assets/app.js', (s) => {
  const a = s.indexOf('/* DPAY:BEGIN */'), b = s.indexOf('/* DPAY:END */');
  if (a >= 0) return s.slice(0, a) + block + s.slice(b + '/* DPAY:END */\n'.length);
  return s.trimEnd() + '\n\n' + block;
});
const P = '.p-dp';
const css = `/* DPAY:CSS ---- down payment calculator (page class p-dp, also p-cc) ---- */
${P} .sl-head{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:16px}
${P} .sl-head .card-h2{margin:0}
${P} .sl-cur{width:auto;min-width:110px;flex:0 0 auto}
${P} .sl-cur .csel-panel{left:auto;right:0;width:300px;max-width:86vw;max-height:min(380px,60vh)}
${P} .av-note:empty,${P} .cb-note:empty{display:none}
${P} .av-note,${P} .cb-note{margin-bottom:15px}
${P} .prv-ex{margin:10px 0 0;text-align:center}
${P} #dpBody > div{min-width:0}
${P} .prv-bar-k{display:flex;flex-wrap:wrap;gap:4px 14px;font-size:14px;color:var(--ink-soft);margin:6px 0 8px}
${P} .prv-bar-k span{display:inline-flex;align-items:center;gap:6px}
${P} .prv-sw{display:inline-block;width:12px;height:12px;border-radius:3px}
${P} .prv-today{background:#37503F}
${P} .prv-later{background:#D4AC6C}
${P} .dp-svg{display:block;width:100%;height:auto;max-width:460px;margin:6px auto 0}
${P} #dpBody .dtable{width:100%}
${P} #dpBody .dtable td:nth-child(n+2),${P} #dpBody .dtable th:nth-child(n+2){text-align:right;font-variant-numeric:tabular-nums}
${P} #dpBody .dtable td:nth-child(n+2){white-space:nowrap}
${P} #dpBody tr.prv-sum td{font-weight:700;color:var(--ink);background:#FBF1DC}
${P} #dpBody .dtable td,${P} #dpBody .dtable th{overflow-wrap:break-word;word-break:normal}
${P} #dpBody table.prv-tight td,${P} #dpBody table.prv-tight th{font-size:13px;padding-left:3px;padding-right:3px}
${P} #dpBody table.prv-stack,${P} #dpBody table.prv-stack tbody,${P} #dpBody table.prv-stack tr{display:block;width:100%}
${P} #dpBody table.prv-stack thead{display:none}
${P} #dpBody table.prv-stack tr{padding:6px 0;border-bottom:1.5px solid var(--line)}
${P} #dpBody table.prv-stack td{display:flex;justify-content:space-between;gap:10px;border:0;padding:2px 6px;text-align:right;overflow-wrap:anywhere;font-size:14px}
${P} #dpBody table.prv-stack td,${P} #dpBody table.prv-stack td:nth-child(n+2){white-space:normal}
${P} #dpBody table.prv-stack td:first-child{display:block;text-align:left;font-weight:700}
${P} #dpBody table.prv-stack td:nth-child(2):not([data-h]){justify-content:flex-end}
${P} #dpBody table.prv-stack td[data-h]::before{content:attr(data-h);text-align:left;color:var(--ink-soft);overflow-wrap:normal}
${P} .prv-steps{margin:0 0 15px;padding-left:20px;font-size:14.5px;line-height:1.5;color:var(--ink)}
${P} .prv-steps li{margin:0 0 6px;overflow-wrap:anywhere}
${P} .mbar-vals b{font-size:18px;overflow-wrap:anywhere}
${P} .dp-rl{font-weight:inherit}
${P} .ci-ta{width:100%;font:inherit;font-size:15px;font-weight:500;color:var(--ink);background:#FCFAF6;border:1.5px solid var(--line);border-radius:10px;padding:11px 13px;resize:vertical;font-variant-numeric:tabular-nums;line-height:1.5;min-height:110px;box-sizing:border-box}
${P} .dp-svg text{font-family:inherit}
${P} .prv-tools{display:flex;flex-wrap:wrap;gap:8px 18px}
${P} .cb-note a,${P} .av-note a{font-weight:600;color:#8F5C13;text-decoration:underline;text-underline-offset:2px}
/* DPAY:CSSEND */
`;
put('assets/style.css', (s) => {
  const a = s.indexOf('/* DPAY:CSS ----'), b = s.indexOf('/* DPAY:CSSEND */');
  if (a >= 0) return s.slice(0, a) + css + s.slice(b + '/* DPAY:CSSEND */\n'.length);
  return s.trimEnd() + '\n\n' + css;
});
console.log('spliced');
