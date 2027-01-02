/* Extra hostile fuzz for coast-fire-calculator (not a gate): random junk in every field, random control order, invariants after every step. Run: node md-files/qa/fuzz-cf.js */
const { serve, launch, viewport, load } = require('./run.js');
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '../..') + '/';
(async () => {
  const { srv, port } = await serve(), ch = await launch(), c = ch.c, fails = []; let steps = 0;
  try {
    for (const mobile of [false, true]) {
      await viewport(c, mobile); await load(c, 'http://127.0.0.1:' + port + '/coast-fire-calculator/');
      const r = await c.eval(`(async function(){
        var IDS=['cfAge','cfRetAge','cfSpend','cfInv','cfMonth','cfRate','cfInfl','cfWr','cfLife','cfPost','cfLeave','cfSs','cfSsAge','cfOth','cfPart','cfPartAge','cfRise','cfAfter','cfLump','cfLumpAge'];
        var POOL=['','0','1','-1','abc','12abc','1e9','99999999999999','.','5.','0.0001','30','65','100','17','16','101','7.5','1,000','$50,000','50%','−3','３０','  40 ','1e400','Infinity','NaN','0x10'];
        var seed=77;function R(){seed=(seed*1664525+1013904223)%4294967296;return seed/4294967296}function pick(a){return a[Math.floor(R()*a.length)]}
        var fails=[],n=0;
        function set(id,v){var e=document.getElementById(id);e.focus();e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}))}
        function check(tag){n++;var t=document.body.innerText;
          if(/NaN|undefined|Infinity|\\[object/.test(t))fails.push(tag+': bad text '+(t.match(/.{30}(NaN|undefined|Infinity|\\[object).{10}/)||[''])[0]);
          if(document.documentElement.scrollWidth>document.documentElement.clientWidth+1)fails.push(tag+': horizontal scroll');
          var body=document.getElementById('cfBody').style.display!=='none',big=document.getElementById('cfBig').textContent;
          if(body&&!/\\d/.test(big))fails.push(tag+': body shown with big='+big);
          if(!body&&big!=='—')fails.push(tag+': body hidden but big='+big);
          if(body){var hv=document.getElementById('cfHint').style.display!=='none';
            [].forEach.call(document.querySelectorAll('#cfBody table'),function(tb){if(tb.offsetParent&&tb.getBoundingClientRect().width>tb.parentNode.clientWidth+1)fails.push(tag+': table wider '+tb.id)});
            var rows=[].map.call(document.querySelectorAll('#cfSchT tbody tr'),function(r){return [].map.call(r.children,function(c){return c.textContent})});
            rows.forEach(function(r){r.forEach(function(x){if(/-\\$|\\$-/.test(x))fails.push(tag+': negative sign misplaced '+x)})});
            var ch=document.querySelector('#cfChart svg');if(!ch)fails.push(tag+': no chart');}
        }
        var ctr=['cfAdvBtn','cfClear','cfEx','cfFut'];
        for(var i=0;i<700;i++){
          var k=R();
          if(k<0.55){set(pick(IDS),pick(POOL))}
          else if(k<0.7){var id=pick(IDS);set(id,String(Math.floor(R()*120)))}
          else if(k<0.85){var b=document.getElementById(pick(ctr));if(b&&b.offsetParent)b.click()}
          else if(k<0.92){var cs=document.getElementById('cfCur');var os=cs.querySelectorAll('.csel-opt');var o=os[Math.floor(R()*os.length)];if(o)o.click()}
          else {set('cfAge',pick(['30','25','45']));set('cfRetAge',pick(['65','50','60']));set('cfSpend',pick(['60000','24000','150000']))}
          check('step'+i);
          if(fails.length>20)break;
        }
        return JSON.stringify({n:n,fails:fails});
      })()`);
      const o = JSON.parse(r); steps += o.n; o.fails.forEach((f) => fails.push((mobile ? 'mobile ' : 'desktop ') + f));
    }
  } finally { try { ch.proc.kill(); } catch (e) { /* gone */ } srv.close(); }
  console.log('fuzz steps', steps, 'fails', fails.length); fails.slice(0, 20).forEach((f) => console.log(' -', f));
  process.exit(0);
})();
