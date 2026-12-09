/* rebuilds the REFI block of assets/app.js from md-files/rf-engine.js + md-files/rf-ui.js: node md-files/rf-splice.js */
const fs = require('fs');
let a = fs.readFileSync('assets/app.js', 'utf8'); const crlf = a.includes('\r\n'); a = a.replace(/\r\n/g, '\n');
const s = a.indexOf('/* REFI:BEGIN */'), e = a.indexOf('/* REFI:END */') + '/* REFI:END */\n'.length;
const blk = '/* REFI:BEGIN */\n' + fs.readFileSync('md-files/rf-engine.js', 'utf8').replace(/\r\n/g, '\n').trim() + '\n\n' + fs.readFileSync('md-files/rf-ui.js', 'utf8').replace(/\r\n/g, '\n').trim() + '\n/* REFI:END */\n';
a = a.slice(0, s) + blk + a.slice(e);
fs.writeFileSync('assets/app.js', crlf ? a.replace(/\n/g, '\r\n') : a); console.log('spliced');
