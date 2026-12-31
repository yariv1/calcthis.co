// Splices md-files/db-block.js into assets/app.js (DEBT:BEGIN/END) and writes the page CSS into assets/style.css (DEBT:CSS), derived from the CARD:CSS rules.
// Run after every edit of db-block.js.
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..') + '/';
const block = fs.readFileSync(ROOT + 'md-files/db-block.js', 'utf8').replace(/\r\n/g, '\n').trimEnd() + '\n';
function put(file, fn) {
  let s = fs.readFileSync(ROOT + file, 'utf8'); const crlf = s.includes('\r\n'); s = s.replace(/\r\n/g, '\n');
  s = fn(s); fs.writeFileSync(ROOT + file, crlf ? s.replace(/\n/g, '\r\n') : s);
}
put('assets/app.js', (s) => {
  const a = s.indexOf('/* DEBT:BEGIN */'), b = s.indexOf('/* DEBT:END */');
  if (a >= 0) return s.slice(0, a) + block + s.slice(b + '/* DEBT:END */\n'.length);
  return s.trimEnd() + '\n\n' + block;
});
put('assets/style.css', (s) => {
  const ca = s.indexOf('/* CARD:CSS ----'), cb = s.indexOf('/* CARD:CSS END */');
  let base = s.slice(ca, cb).split('\n').slice(1).join('\n')
    .replace(/\.p-cd\b/g, '.p-db').replace(/#cdBody/g, '#dbBody').replace(/\bcd-/g, 'db-').replace(/\.db-embed[^\n]*\n/g, '').replace(/^\.db-embed[^\n]*\n/gm, '').replace(/^@media print[^\n]*\n/gm, '').replace(/^\.p-db \.db-(pow)[^\n]*\n/gm, '');
  base = base.replace(/\.db-embed [^\n]*\n/g, '');
  const extra = `.p-db .db-sw-dash{background:none;border-top:2px dashed #1F1B16;height:0;width:16px;align-self:center}
.p-db .db-svg{display:block;width:100%;height:auto;max-width:420px;margin:6px auto 0}
.p-db #dbBody table.db-stack td:nth-child(2):not([data-h]){justify-content:flex-end}
.p-db #dbBody > div{min-width:0}
.p-db .content a{color:#8F5C13;text-decoration:underline;text-underline-offset:2px}
.p-db .content a:hover{color:var(--amber)}
.p-db .cb-note a,.p-db .av-note a{font-weight:600;color:#8F5C13;text-decoration:underline;text-underline-offset:2px}
`;
  const css = '/* DEBT:CSS ---- debt payoff calculator (page class p-db, also p-cc) ---- */\n' + base.trimEnd() + '\n' + extra + '/* DEBT:CSSEND */\n';
  const a = s.indexOf('/* DEBT:CSS ----'), b = s.indexOf('/* DEBT:CSSEND */');
  if (a >= 0) return s.slice(0, a) + css + s.slice(b + '/* DEBT:CSSEND */\n'.length);
  return s.trimEnd() + '\n\n' + css;
});
console.log('spliced');
