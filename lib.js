/* the library: every LeetCode problem and all CSES tasks. Needs app.js. */
let LX=null,LC=[],lcBy={},CS=[],csBy={},WAY=null,ver=-1,B={o:ls.get('path','path')};
const ROUND=[['First steps','You know the idea. Now see it in new clothes.'],['Getting playful','One small twist in each puzzle.'],['Real puzzles','You have to look twice.'],['Two ideas at once','Things you know start to combine.'],['Deep water','For the pure joy of a hard problem.']],TRK=['','SQL','JavaScript','Pandas','Shell','Threads'],ASKED=5,CUT=[1330,1560,1800,2150];
const b36=s=>{const o=[];for(let i=0;i<(s||'').length;i+=2)o.push(parseInt(s.substr(i,2),36));return o},slug=t=>t.toLowerCase().replace(/['’`]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
let libGo;
const loadLib=()=>libGo??=Promise.all([getJ('lc/index.json'),getJ('lc/cses.json')]).then(([m,c])=>{
  /* each row is one short line: id|title|level|technique|builds on|rating|topics|companies|which|flags|track|slug|what is new */
  LC=m.rows.map((l,i)=>{const x=l.split('|'),k=parseInt(x[3],36),g=+x[9]||0,r=+x[5];return {i,id:+x[0],t:x[1],d:x[2],k,c:+x[4]||0,r,lv:CUT.filter(v=>r>=v).length,T:x[6]||'',n:+x[7]||0,co:x[8]||'',est:g&1,paid:g&2,core:g&4,exact:g&8,none:g&16,trk:+x[10]||0,s:x[11]||slug(x[1]),tw:x[12]||'',st:m.stage[k]}});LC.forEach(p=>lcBy[p.id]=p);
  CS=c.rows.map((x,i)=>({i,id:x[0],t:x[1],sec:x[2],c:x[3],ask:x[4],br:x[5],be:x[6],bo:x[7],src:x[8]}));CS.forEach(p=>csBy[p.id]=p);
  LX={...m,rows:0,sec:c.sec,q:c.q||{}};
  /* ticks from an early version, stored under the parent problem, become marks of their own */
  const byS={};for(const p of LC)byS[p.s]=p;
  for(const k of Object.keys(prog)){const v=prog[k].v;if(!v?.length)continue;for(const x of v){const p=byS[x];if(p&&!p.core&&!st('lc-'+x))save('lc-'+x,{s:2,n:p.t,h:'l-'+p.id})}save(k,{v:[]})}
}).catch(e=>{libGo=null;throw e});
const fileOf=p=>{let a=0,b=LX.starts.length-1;while(a<b){const m=(a+b+1)>>1;if(LX.starts[m]<=p.i)a=m;else b=m-1}return 'lc/c'+a+'.json'};
const ways=()=>need('lc/ways.json',x=>{WAY=x});
function aheadLib(h=view()){if(!LX)return;const p=h[0]==='l'?lcBy[h.slice(2)]:h[0]==='x'?csBy[h.slice(2)]:0;if(h[1]!=='-'||!p)return;if(p.ask){if(p.src)warmUp('lc/x'+p.sec+'.json')}else{warmUp('lc/ways.json');if(!p.none)warmUp(fileOf(p))}}
const pid=i=>ids[i],libKey=p=>p.ask?'cs-'+p.id:p.core?p.s:'lc-'+p.s;
const href=p=>p.ask?'#x-'+p.id:p.core?'#p-'+p.s:'#l-'+p.id,meta=p=>p.core?null:{n:p.t,h:href(p).slice(1)};
const lrow=p=>row_(libKey(p),href(p).slice(1),p.t,p.ask||'',p.ask||p.trk?'':DN3[p.d]||'',meta(p));
const isWeak=p=>p.ask?p.c===121:LX.weak.includes(p.k),inPath=p=>B.o==='all'||p.trk||p.core||p.n>=ASKED;
function group_(L){let at=-1;return L.map(p=>(p.trk||p.st===at?'':`<h4 class="tg">${G.stages[at=p.st][0]}</h4>`)+lrow(p)).join('')}
const part=(id,t,x,a,html)=>`<section class="mod" id="m-${id}"><div class="mh"><h3>${t}</h3>${meter('lib-'+id,a.map(libKey))}</div>${x?`<p class="mute">${x}</p>`:''}<div>${html}</div></section>`;
const roundPart=l=>LC.filter(p=>inPath(p)&&!p.trk&&p.lv===l),trkPart=t=>LC.filter(p=>p.trk===t);
function vLib(){
  const L=ROUND.map(([t,x],l)=>['g'+l,t,x,roundPart(l)]),T=[1,2,3,4,5].map(t=>['t'+t,TRK[t],'',trkPart(t)]),C=LX.sec.map((n,i)=>['s'+i,'CSES: '+esc(n.replace(' Problems','')),'',CS.filter(p=>p.sec===i)]);
  return `<section class="v"><h1>Library</h1><p class="lead">All other LeetCode problems by level, and the whole CSES set. Each entry is a short <b>reference</b>: the idea and the code. The ${P.length} problems in <a href="#dsa">DSA</a> are <b>full lessons</b>.</p><p>CSES questions are written out here in my own words. LeetCode does not allow its questions to be copied, so for those you get the idea and the code here, and the question itself opens on LeetCode.</p>${jumps([...L,...T,...C].map(([k,t])=>[k,t.replace('&amp;','&')]))}<p class="mute">${B.o==='path'?`The LeetCode part shows the well-known ones. <button class="tx" data-path="all">Show all ${num(LC.length)}</button>`:'The LeetCode part shows everything. <button class="tx" data-path="path">Only the well-known ones</button>'}</p></section>
  <section><h2 class="tk">LeetCode</h2>${L.concat(T).map(([k,t,x,a])=>part(k,t,x,a,group_(a))).join('')}</section><section><h2 class="tk">CSES</h2>${C.map(([k,t,x,a])=>part(k,t,x,a,a.map(lrow).join(''))).join('')}</section><p class="mute"><a href="#about-library">How the library was made</a></p>`;
}
function codeOf(p){
  if(p.ask){const f=p.src?need('lc/x'+p.sec+'.json'):{};if(!f)return 'wait';return p.src?[['','','',p.src,{cpp:f[p.id]}]]:[]}
  if(p.none)return [];const f=need(fileOf(p));return f?f[p.id]||[]:'wait';
}
const SRC={d:['doocs/leetcode','https://github.com/doocs/leetcode','CC BY-SA 4.0'],w:['walkccc/LeetCode','https://github.com/walkccc/LeetCode','MIT'],a:['actium/cses','https://github.com/actium/cses','public domain'],z:['mdmzfzl/CSES-Solutions','https://github.com/mdmzfzl/CSES-Solutions','Apache 2.0'],e:['0x5eba/CSES-solutions','https://github.com/0x5eba/CSES-solutions','MIT']},LN2={...LN,sql:'SQL',sh:'Shell'};
function libCode(p){
  const V_=codeOf(p);if(V_==='wait')return waits(p.ask?'lc/x'+p.sec+'.json':fileOf(p));
  if(!V_.length)return `<p class="mute">There is no code for this one yet.${pid(p.c)?` Look at <a href="#p-${pid(p.c).s}">${esc(pid(p.c).t)}</a>, it is close.`:''}</p>`;
  let i=ver;if(i<0||i>=V_.length)i=Math.max(0,V_.findIndex(v=>v[4][lang]));const v=V_[i],ks=['js','cpp','py','sql','sh'].filter(k=>v[4][k]),l=v[4][lang]?lang:ks[0],s=SRC[v[3]];
  return `${v[1]?cost(v[1]+(v[2]?' · '+v[2]:'')):''}${block(v[4][l],l,!v[4][lang]&&!p.ask&&!p.trk?`<span class="mute sm">Only in ${LN2[l]}</span>`:'<span></span>')}
  <p class="mute sm">${V_.length>1?`<button class="tx sm" data-ver="${(i+1)%V_.length}">Another way to write it</button><br>`:''}${v[3]==='m'?'I wrote this code and have not tested it yet. ':''}${s?`Code from <a href="${s[1]}" target="_blank" rel="noopener">${s[0]}</a>, ${s[2]}${v[3]==='d'&&l==='js'?', types removed':''}. I have not run it.`:''}</p>`;
}
function vItem(p){
  if(!p)return lost('Problem','#library','Open the library');
  const cs=!!p.ask,c=pid(p.c),T=cs?null:LX.tech[p.k],W_=cs?null:ways(),way=cs?[p.br,p.be,p.bo]:W_?W_[p.k]:null,A=cs?CS:LC.filter(q=>q.trk===p.trk&&(inPath(q)||q===p)),at_=A.indexOf(p),site=cs?'CSES':'LeetCode',url=cs?`https://cses.fi/problemset/task/${p.id}`:`https://leetcode.com/problems/${p.s}/`,q=cs&&LX.q[p.id];
  const V_=codeOf(p),own=!cs&&V_!=='wait'&&V_.some(v=>v[1]),near=q=>q&&[href(q).slice(1),q.t];
  const w=(k,t)=>way?.[k]?sec(t,`${k===2&&own?'':cost(way[k][1])}<p>${tick(way[k][0])}</p>`):'';
  const body=sec('The problem',cs?`${q?text(q):`<p>${tick(p.ask)}</p>`}<p class="mute">Written in my own words. <a href="${url}" target="_blank" rel="noopener">CSES</a> has the exact input format and limits, and lets you submit.</p>`:`<p>LeetCode does not allow its questions to be copied. <a href="${url}" target="_blank" rel="noopener">Read the question on LeetCode</a>, then come back here for the idea and the code.</p>`)
    +sec('Which idea it uses',`<p><b>${esc(cs?pat(c.p).name:T[0])}.</b> ${p.tw?tick(p.tw):cs?'':esc(T[2])}</p>${c?`<p>${isWeak(p)?'The closest problem with a full explanation is':'It builds on'} <a href="#p-${c.s}">${esc(c.t)}</a>. ${esc(c.w)}</p>`:''}`)
    +(way?`${cs?'':'<p class="mute">The three ways below describe the pattern in general. This problem may need a small change.</p>'}${w(0,'The simple way')}${w(1,'A better way')}${w(2,'The best way')}`:waits('lc/ways.json'))+sec('The code',libCode(p));
  return frame({where:'Library: '+site,whereH:'#library',t:p.t,key:libKey(p),n:meta(p),tags:!cs&&DN3[p.d]?`<p class="tags"><span class="d${p.d}">${DN3[p.d]}</span></p>`:'',body,prev:near(A[at_-1]),next:near(A[at_+1])});
}
function vLike(id){
  const c=pid(+id);if(!c)return lost('Problem','#library','Open the library');
  const a=LC.filter(p=>p.c===c.id&&!p.core),e=a.filter(p=>p.exact),r=a.filter(p=>!p.exact),b=CS.filter(p=>p.c===c.id),sec=(t,L)=>L.length?`<section class="v"><h2>${t}</h2><div>${L.map(lrow).join('')}</div></section>`:'';
  return `<section class="v"><h1>What grows from ${esc(c.t)}</h1><p class="lead">${esc(c.w)}</p></section>${sec('Closest relatives',e)}${sec('Further out',r)}${sec('On CSES',b)}`;
}
function vAboutLib(){
  const nc=LC.filter(p=>p.none).length,m=CS.filter(p=>p.src==='m').length,l=CS.filter(p=>p.src&&p.src!=='m').length,a=(u,t)=>`<a href="${u}" target="_blank" rel="noopener">${t}</a>`;
  return `<section class="v"><h1>How the library was made</h1><p class="lead">${num(LC.length)} LeetCode problems and all ${CS.length} CSES tasks, each with a place, a pattern and three ways to solve it.</p></section>
  <section class="two"><div class="v"><h2>The order</h2><p>LeetCode problems are split into five rounds by contest rating. Older problems have no rating, so theirs is an estimate and marked “about”. Inside a round you follow the ten playbook stages, then the technique, then the rating.</p><p>“Well-known ones” keeps your 150 and every problem that public lists connect with at least ${ASKED} companies.</p><p>CSES keeps its own order inside each topic. The topics are sorted from easy to hard.</p></div>
  <div class="v"><h2>The links to the first 150</h2><p>I linked 505 variations by hand. The rest were matched by topic and by the code of the solution. When I compared that method with my hand-made links, it picked the same pattern in about 7 of 10 cases. Treat a link as a hint.</p><p>For LeetCode, the simple and better ways describe the pattern, not the single problem. For CSES they are written for each task.</p></div></section>
  <section class="two"><div class="v"><h2>The solutions</h2><table><tbody><tr><td>LeetCode, with code</td><td style="text-align:right"><b>${num(LC.length-nc)}</b></td></tr><tr><td>LeetCode, idea only</td><td style="text-align:right"><b>${nc}</b></td></tr><tr><td>CSES, code from open libraries</td><td style="text-align:right"><b>${l}</b></td></tr><tr><td>CSES, code by me, not tested yet</td><td style="text-align:right"><b>${m}</b></td></tr><tr><td>CSES, idea only</td><td style="text-align:right"><b>${CS.length-l-m}</b></td></tr></tbody></table><p>I have not run the library code. Submit it to be sure.</p></div>
  <div class="v"><h2>Thanks to</h2><p>${a(SRC.d[1],SRC.d[0])}, ${a('https://creativecommons.org/licenses/by-sa/4.0/','CC BY-SA 4.0')}. JavaScript was made from its TypeScript by removing the types; that code stays under the same licence.</p><p>${a(SRC.w[1],SRC.w[0])}, MIT. ${a('https://github.com/zerotrac/leetcode_problem_rating','zerotrac ratings')}, MIT.</p><p>${a(SRC.a[1],SRC.a[0])}, public domain. ${a(SRC.z[1],SRC.z[0])}, Apache 2.0. ${a(SRC.e[1],SRC.e[0])}, MIT.</p><h3>Full licence texts</h3><pre id="lic" tabindex="0">${lic()}</pre></div></section>`;
}
const lic=()=>{if(got.lic)return esc(got.lic);fetch('/lc/licenses.txt').then(r=>r.text()).then(t=>{got.lic=t;if($('#lic'))$('#lic').textContent=t},()=>{if($('#lic'))$('#lic').textContent='Did not load.'});return 'Loading…'};
function libClick(d){
  if(d.path){B.o=d.path;ls.set('path',d.path);draw(true)}
  else if(d.ver){ver=+d.ver;draw(true)}
}
