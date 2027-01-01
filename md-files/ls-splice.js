// Splices md-files/ls-block.js into assets/app.js (LEASE:BEGIN/END) and writes the page CSS into assets/style.css (LEASE:CSS), derived from the CARD:CSS rules.
// Run after every edit of ls-block.js.
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..') + '/';
const block = fs.readFileSync(ROOT + 'md-files/ls-block.js', 'utf8').replace(/\r\n/g, '\n').trimEnd() + '\n';
function put(file, fn) {
  let s = fs.readFileSync(ROOT + file, 'utf8'); const crlf = s.includes('\r\n'); s = s.replace(/\r\n/g, '\n');
  s = fn(s); fs.writeFileSync(ROOT + file, crlf ? s.replace(/\n/g, '\r\n') : s);
}
put('assets/app.js', (s) => {
  const a = s.indexOf('/* LEASE:BEGIN */'), b = s.indexOf('/* LEASE:END */');
  if (a >= 0) return s.slice(0, a) + block + s.slice(b + '/* LEASE:END */\n'.length);
  return s.trimEnd() + '\n\n' + block;
});
put('assets/style.css', (s) => {
  const ca = s.indexOf('/* CARD:CSS ----'), cb = s.indexOf('/* CARD:CSS END */');
  let base = s.slice(ca, cb).split('\n').slice(1).join('\n')
    .replace(/\.p-cd\b/g, '.p-ls').replace(/#cdBody/g, '#lsBody').replace(/\bcd-/g, 'ls-').replace(/^\.ls-embed[^\n]*\n/gm, '').replace(/^@media print[^\n]*\n/gm, '').replace(/^\.p-ls \.ls-(pow)[^\n]*\n/gm, '');
  base = base.replace(/\.ls-embed [^\n]*\n/g, '');
  const extra = `.p-ls .ls-sw-dash{background:none;border-top:2px dashed #1F1B16;height:0;width:16px;align-self:center}
.p-ls .ls-svg{display:block;width:100%;height:auto;max-width:420px;margin:6px auto 0}
.p-ls .ls-t{background:#6B5F52}
.p-ls #lsBody table.ls-stack td:nth-child(2):not([data-h]){justify-content:flex-end}
.p-ls #lsBody > div{min-width:0}
.p-ls .content a{color:#8F5C13;text-decoration:underline;text-underline-offset:2px}
.p-ls .content a:hover{color:var(--amber)}
.p-ls .cb-note a,.p-ls .av-note a{font-weight:600;color:#8F5C13;text-decoration:underline;text-underline-offset:2px}
.p-ls .ls-ex{margin:10px 0 0;text-align:center}
`;
  const css = '/* LEASE:CSS ---- car lease calculator (page class p-ls, also p-cc) ---- */\n' + base.trimEnd() + '\n' + extra + '/* LEASE:CSSEND */\n';
  const a = s.indexOf('/* LEASE:CSS ----'), b = s.indexOf('/* LEASE:CSSEND */');
  if (a >= 0) return s.slice(0, a) + css + s.slice(b + '/* LEASE:CSSEND */\n'.length);
  return s.trimEnd() + '\n\n' + css;
});
console.log('spliced');
