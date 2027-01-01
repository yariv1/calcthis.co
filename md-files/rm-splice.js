// Splices md-files/rm-block.js into assets/app.js (RMDC:BEGIN/END) and writes the page CSS into assets/style.css (RMDC:CSS), derived from the CDEP:CSS rules.
// Run after every edit of rm-block.js.
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..') + '/';
const block = fs.readFileSync(ROOT + 'md-files/rm-block.js', 'utf8').replace(/\r\n/g, '\n').trimEnd() + '\n';
function put(file, fn) {
  let s = fs.readFileSync(ROOT + file, 'utf8'); const crlf = s.includes('\r\n'); s = s.replace(/\r\n/g, '\n');
  s = fn(s); fs.writeFileSync(ROOT + file, crlf ? s.replace(/\n/g, '\r\n') : s);
}
put('assets/app.js', (s) => {
  const a = s.indexOf('/* RMDC:BEGIN */'), b = s.indexOf('/* RMDC:END */');
  if (a >= 0) return s.slice(0, a) + block + s.slice(b + '/* RMDC:END */\n'.length);
  return s.trimEnd() + '\n\n' + block;
});
put('assets/style.css', (s) => {
  const ca = s.indexOf('/* CDEP:CSS ----'), cb = s.indexOf('/* CDEP:CSSEND */');
  const base = s.slice(ca, cb).split('\n').slice(1).join('\n')
    .replace(/\.p-cx\b/g, '.p-rm').replace(/#cxBody/g, '#rmBody').replace(/\bcx-/g, 'rm-');
  const extra = `.p-rm .rm-svg{display:block;width:100%;height:auto;max-width:460px;margin:6px auto 0}
.p-rm .rm-rib{max-width:420px}
.p-rm #rmSpW{margin-top:0}
.p-rm #rmSp.seg,.p-rm #rmKind.seg{width:100%}
`;
  const css = '/* RMDC:CSS ---- RMD calculator (page class p-rm, also p-cc) ---- */\n' + base.trimEnd() + '\n' + extra + '/* RMDC:CSSEND */\n';
  const a = s.indexOf('/* RMDC:CSS ----'), b = s.indexOf('/* RMDC:CSSEND */');
  if (a >= 0) return s.slice(0, a) + css + s.slice(b + '/* RMDC:CSSEND */\n'.length);
  return s.trimEnd() + '\n\n' + css;
});
console.log('spliced');
