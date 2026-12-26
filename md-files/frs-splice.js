// Splices md-files/frs-block.js into assets/app.js (FERS:BEGIN/END) and writes the page CSS into assets/style.css (FERS:CSS). Run after every edit of frs-block.js.
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..') + '/';
const block = fs.readFileSync(ROOT + 'md-files/frs-block.js', 'utf8').replace(/\r\n/g, '\n').trimEnd() + '\n';
function put(file, fn) {
  let s = fs.readFileSync(ROOT + file, 'utf8'); const crlf = s.includes('\r\n'); s = s.replace(/\r\n/g, '\n');
  s = fn(s); fs.writeFileSync(ROOT + file, crlf ? s.replace(/\n/g, '\r\n') : s);
}
put('assets/app.js', (s) => {
  const a = s.indexOf('/* FERS:BEGIN */'), b = s.indexOf('/* FERS:END */');
  if (a >= 0) return s.slice(0, a) + block + s.slice(b + '/* FERS:END */\n'.length);
  return s.trimEnd() + '\n\n' + block;
});
const P = '.p-fr';
const css = `/* FERS:CSS ---- FERS calculator (page class p-fr, also p-cc) ---- */
${P} .av-note:empty,${P} .cb-note:empty{display:none}
${P} .av-note,${P} .cb-note{margin-bottom:15px}
${P} .prv-ex{margin:10px 0 0;text-align:center}
${P} #frsBody > div{min-width:0}
${P} .prv-bar-k{display:flex;flex-wrap:wrap;gap:4px 14px;font-size:14px;color:var(--ink-soft);margin:6px 0 8px}
${P} .prv-bar-k span{display:inline-flex;align-items:center;gap:6px}
${P} .prv-sw{display:inline-block;width:12px;height:12px;border-radius:3px}
${P} .prv-today{background:#37503F}
${P} .prv-later{background:#D4AC6C}
${P} .frs-svg{display:block;width:100%;height:auto;max-width:460px;margin:6px auto 0}
${P} #frsBody .dtable{width:100%}
${P} #frsBody .dtable td:nth-child(n+2),${P} #frsBody .dtable th:nth-child(n+2){text-align:right;font-variant-numeric:tabular-nums}
${P} #frsBody .dtable td:nth-child(n+2){white-space:nowrap}
${P} #frsBody .dtable td.txt{white-space:normal}
${P} #frsBody tr.prv-sum td{font-weight:700;color:var(--ink);background:#FBF1DC}
${P} #frsBody .dtable td,${P} #frsBody .dtable th{overflow-wrap:break-word;word-break:normal}
${P} #frsBody table.prv-tight td,${P} #frsBody table.prv-tight th{font-size:13px;padding-left:3px;padding-right:3px}
${P} #frsBody table.prv-stack,${P} #frsBody table.prv-stack tbody,${P} #frsBody table.prv-stack tr{display:block;width:100%}
${P} #frsBody table.prv-stack thead{display:none}
${P} #frsBody table.prv-stack tr{padding:6px 0;border-bottom:1.5px solid var(--line)}
${P} #frsBody table.prv-stack td{display:flex;justify-content:space-between;gap:10px;border:0;padding:2px 6px;text-align:right;overflow-wrap:anywhere;font-size:14px}
${P} #frsBody table.prv-stack td,${P} #frsBody table.prv-stack td:nth-child(n+2){white-space:normal}
${P} #frsBody table.prv-stack td:first-child{display:block;text-align:left;font-weight:700}
${P} #frsBody table.prv-stack td:nth-child(2):not([data-h]){justify-content:flex-end}
${P} #frsBody table.prv-stack td[data-h]::before{content:attr(data-h);text-align:left;color:var(--ink-soft);overflow-wrap:normal}
${P} .prv-steps{margin:0 0 15px;padding-left:20px;font-size:14.5px;line-height:1.5;color:var(--ink)}
${P} .prv-steps li{margin:0 0 6px;overflow-wrap:anywhere}
${P} .mbar-vals b{font-size:18px;overflow-wrap:anywhere}
${P} .frs-rl{font-weight:inherit}
${P} .ci-ta{width:100%;font:inherit;font-size:15px;font-weight:500;color:var(--ink);background:#FCFAF6;border:1.5px solid var(--line);border-radius:10px;padding:11px 13px;resize:vertical;font-variant-numeric:tabular-nums;line-height:1.5;min-height:110px;box-sizing:border-box}
${P} .frs-svg text{font-family:inherit}
${P} .prv-tools{display:flex;flex-wrap:wrap;gap:8px 18px}
${P} .cb-note a,${P} .av-note a{font-weight:600;color:#8F5C13;text-decoration:underline;text-underline-offset:2px}
/* FERS:CSSEND */
`;
put('assets/style.css', (s) => {
  const a = s.indexOf('/* FERS:CSS ----'), b = s.indexOf('/* FERS:CSSEND */');
  if (a >= 0) return s.slice(0, a) + css + s.slice(b + '/* FERS:CSSEND */\n'.length);
  return s.trimEnd() + '\n\n' + css;
});
console.log('spliced');
