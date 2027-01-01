// Splices md-files/sln-block.js into assets/app.js (STUDENT:BEGIN/END) and writes the page CSS into assets/style.css (STUDENT:CSS), derived from the DEBT:CSS rules.
// Run after every edit of sln-block.js.
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..') + '/';
const block = fs.readFileSync(ROOT + 'md-files/sln-block.js', 'utf8').replace(/\r\n/g, '\n').trimEnd() + '\n';
function put(file, fn) {
  let s = fs.readFileSync(ROOT + file, 'utf8'); const crlf = s.includes('\r\n'); s = s.replace(/\r\n/g, '\n');
  s = fn(s); fs.writeFileSync(ROOT + file, crlf ? s.replace(/\n/g, '\r\n') : s);
}
put('assets/app.js', (s) => {
  const a = s.indexOf('/* STUDENT:BEGIN */'), b = s.indexOf('/* STUDENT:END */');
  if (a >= 0) return s.slice(0, a) + block + s.slice(b + '/* STUDENT:END */\n'.length);
  return s.trimEnd() + '\n\n' + block;
});
put('assets/style.css', (s) => {
  const ca = s.indexOf('/* DEBT:CSS ----'), cb = s.indexOf('/* DEBT:CSSEND */');
  let base = s.slice(ca, cb).split('\n').slice(1).join('\n')
    .replace(/\.p-db\b/g, '.p-sln').replace(/#dbBody/g, '#slnBody').replace(/\bdb-/g, 'sln-');
  const extra = `.p-sln .sln-card .seg{width:100%}
.p-sln .sln-card .fld > .seg{margin-top:0}
.p-sln #slnPre{margin:4px 0 8px}
.p-sln .sln-l-pre{stroke-linecap:round}
`;
  const css = '/* STUDENT:CSS ---- student loan payoff calculator (page class p-sln, also p-cc) ---- */\n' + base.trimEnd() + '\n' + extra + '/* STUDENT:CSSEND */\n';
  const a = s.indexOf('/* STUDENT:CSS ----'), b = s.indexOf('/* STUDENT:CSSEND */');
  if (a >= 0) return s.slice(0, a) + css + s.slice(b + '/* STUDENT:CSSEND */\n'.length);
  return s.trimEnd() + '\n\n' + css;
});
console.log('spliced');
