// Splices md-files/cf-block.js into assets/app.js (COAST:BEGIN/END) and writes the page CSS into assets/style.css (COASTF:CSS), derived from the RMDC:CSS rules.
// Run after every edit of cf-block.js.
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..') + '/';
const block = fs.readFileSync(ROOT + 'md-files/cf-block.js', 'utf8').replace(/\r\n/g, '\n').trimEnd() + '\n';
function put(file, fn) {
  let s = fs.readFileSync(ROOT + file, 'utf8'); const crlf = s.includes('\r\n'); s = s.replace(/\r\n/g, '\n');
  s = fn(s); fs.writeFileSync(ROOT + file, crlf ? s.replace(/\n/g, '\r\n') : s);
}
put('assets/app.js', (s) => {
  const a = s.indexOf('/* COAST:BEGIN */'), b = s.indexOf('/* COAST:END */');
  if (a >= 0) return s.slice(0, a) + block + s.slice(b + '/* COAST:END */\n'.length);
  return s.trimEnd() + '\n\n' + block;
});
put('assets/style.css', (s) => {
  const ca = s.indexOf('/* RMDC:CSS ----'), cb = s.indexOf('/* RMDC:CSSEND */');
  let base = s.slice(ca, cb).split('\n').slice(1).join('\n')
    .replace(/\.p-rm\b/g, '.p-cf').replace(/#rmBody/g, '#cfBody').replace(/#rmSpW/g, '#cfSpW').replace(/\brm-/g, 'cf-');
  base = base.split('\n').filter((l) => l.indexOf('#cfSpW') < 0 && l.indexOf('.ci-ta') < 0).join('\n');
  const extra = `.p-cf .cf-bar{transition:none}
.p-cf .cf-need,.p-cf .cf-bal{stroke-linecap:round;stroke-linejoin:round}
.p-cf #cfChart,.p-cf #cfLadder{min-width:0}
`;
  const css = '/* COASTF:CSS ---- coast FIRE calculator (page class p-cf, also p-cc) ---- */\n' + base.trimEnd() + '\n' + extra + '/* COASTF:CSSEND */\n';
  const a = s.indexOf('/* COASTF:CSS ----'), b = s.indexOf('/* COASTF:CSSEND */');
  if (a >= 0) return s.slice(0, a) + css + s.slice(b + '/* COASTF:CSSEND */\n'.length);
  return s.trimEnd() + '\n\n' + css;
});
console.log('spliced');
