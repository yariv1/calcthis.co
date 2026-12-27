const fs = require('fs');
const f = 'C:/Users/yariv/Utility Website/calcthis/md-files/gen-whatsnew-page.js';
let s = fs.readFileSync(f, 'utf8');
const marker = "const ENTRIES = [\n";
const crlf = s.indexOf("const ENTRIES = [\r\n") >= 0;
const m = crlf ? "const ENTRIES = [\r\n" : marker;
const nl = crlf ? "\r\n" : "\n";
const add = "  ['2026-12-27', 'December 27, 2026', [" + nl +
"    'New: ' + A('college-savings-calculator', 'College Savings Calculator') + ' — how much of the bill your savings cover, with built-in College Board 2026-27 prices for four school types, a timeline of the account against each year\\'s bill, the year money runs out, the monthly amount for 25, 50, 75 and 100 percent, 529 against a taxable account, the gap as a student loan and up to three children.'," + nl +
"  ]]," + nl;
if (s.indexOf(m) < 0) throw new Error('marker');
s = s.replace(m, () => m + add);
fs.writeFileSync(f, s);
