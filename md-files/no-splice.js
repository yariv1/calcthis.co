// Splices md-files/no-block.js into assets/app.js (NOOT:BEGIN/END) and writes the page CSS into assets/style.css (NOOT:CSS).
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..') + '/';
const block = fs.readFileSync(ROOT + 'md-files/no-block.js', 'utf8').replace(/\r\n/g, '\n').trimEnd() + '\n';
function put(file, fn) {
  let s = fs.readFileSync(ROOT + file, 'utf8'); const crlf = s.includes('\r\n'); s = s.replace(/\r\n/g, '\n');
  s = fn(s); fs.writeFileSync(ROOT + file, crlf ? s.replace(/\n/g, '\r\n') : s);
}
put('assets/app.js', (s) => {
  const a = s.indexOf('/* NOOT:BEGIN */'), b = s.indexOf('/* NOOT:END */');
  if (a >= 0) return s.slice(0, a) + block + s.slice(b + '/* NOOT:END */\n'.length);
  return s.trimEnd() + '\n\n' + block;
});

const P = '.p-no';
const css = `/* NOOT:CSS ---- no tax on overtime calculator (page class p-no, also p-cc) ---- */
${P} .av-note:empty{display:none}
${P} .av-note,${P} .cb-note{margin-bottom:15px}
${P} #noBody > div{min-width:0}
${P} .no-bar{display:flex;height:22px;border-radius:7px;overflow:hidden;background:#F1EADD;margin:0 0 10px}
${P} .no-bar i{display:block;height:100%;min-width:2px}
${P} .no-leg{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:8px;align-items:baseline;margin:0 0 6px}
${P} .no-dot{width:12px;height:12px;border-radius:3px;align-self:center}
${P} .no-k{font-size:14px;color:var(--ink-soft);line-height:1.35}
${P} .no-v{font-size:14px;font-weight:600;color:var(--ink);font-variant-numeric:tabular-nums;white-space:nowrap;text-align:right}
${P} .no-base{background:#8A8F99}
${P} .no-ded{background:#37503F}
${P} .no-extra{background:#D4AC6C}
${P} .no-svg{display:block;width:100%;max-width:380px;height:auto;margin:0 auto}
${P} #noBody .dtable{width:100%}
${P} #noBody .dtable td:nth-child(n+2),${P} #noBody .dtable th:nth-child(n+2){text-align:right;font-variant-numeric:tabular-nums}
${P} #noBody .dtable td:nth-child(n+2){white-space:nowrap}
${P} #noBody #noChk.dtable td:nth-child(n+2){white-space:normal;word-break:break-word}
${P} #noBody tr.cc-flag td{background:#FBF1DC}
${P} #noBody tr.no-sum td{font-weight:700}
${P} #noBody table.no-tight{table-layout:fixed}
@media (max-width:430px){${P} #noRef td,${P} #noRef th,${P} #noRet td,${P} #noRet th{padding-left:3px;padding-right:3px;font-size:13px}}
${P} #noBody table.no-tight td,${P} #noBody table.no-tight th,${P} #noBody table.no-tight td:first-child{font-size:12px;white-space:normal;overflow-wrap:anywhere;padding-left:2px;padding-right:2px}
${P} .no-ex-t td:nth-child(n+2),${P} .no-ex-t th:nth-child(n+2){text-align:right;font-variant-numeric:tabular-nums}
${P} .no-ex-t td:nth-child(n+2){white-space:nowrap}
${P} .cb-note a,${P} .av-note a,.p-ot .cb-note a{font-weight:600;color:#8F5C13;text-decoration:underline;text-underline-offset:2px}
/* NOOT:CSSEND */
`;
put('assets/style.css', (s) => {
  const a = s.indexOf('/* NOOT:CSS ----'), b = s.indexOf('/* NOOT:CSSEND */');
  if (a >= 0) return s.slice(0, a) + css + s.slice(b + '/* NOOT:CSSEND */\n'.length);
  return s.trimEnd() + '\n\n' + css;
});
console.log('spliced');
