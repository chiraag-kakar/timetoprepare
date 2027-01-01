/* practice: goal paths, module tests, mock interviews, SQL and drills. Loaded before app.js, used only after it */
const HUB=[['paths','Goal paths','Five plans with hours: what to read, week by week'],['mocks','Mock interviews','Six timed scripts with a grading sheet'],['tests','Module tests','Five questions and one unseen task for every module'],['sql','SQL problems','Write the query here and run it on a real database'],['jscode','JavaScript and concurrency','debounce, Promise.all, a lock, a worker pool and more'],['r-est','Estimation drills','Traffic, storage and cost in your head'],['r-beh','Behavioural questions','With a weak and a strong answer for each'],['r-api','API design drills','From a product sentence to endpoints'],['r-schema','Schema design drills','From a product sentence to tables and indexes']];
const vPractice=()=>`<section class="v"><h1>Practice</h1><p class="lead">Reading shows you the way. Practice shows you whether you can go it alone. Start with a path, then use the tests and the mock interviews to find what is missing.</p></section><section class="v"><div class="two2">${HUB.map(([h,t,x])=>`<a class="area" href="#${h}"><b>${t}</b><small>${x}</small></a>`).join('')}</div></section>`;

/* goal paths: every page comes from the Core set */
const pathSteps=p=>p.w.flatMap(w=>w[2]).map(k=>stepOf[k]).filter(Boolean),hrs=m=>Math.round(m/60);
const vPaths=()=>`<section class="v"><p class="mute"><a href="#practice">Practice</a></p><h1>Goal paths</h1><p class="lead">Choose the interview you have, and follow one list. Each path uses only the most important pages. The hours are an estimate: reading, writing the code yourself, and a second round for what you forgot.</p></section><section class="v">${G.paths.map(p=>{const a=pathSteps(p),m=a.reduce((s,x)=>s+mins(x),0);return `<a class="area" href="#g-${p.id}"><b>${esc(p.t)}</b><small>${esc(p.x)}</small><small>${p.w.length} weeks · about ${hrs(m*1.6)} hours · ${Math.ceil(m*1.6/60/p.w.length)} hours a week · ${a.length} pages</small>${meter('path-'+p.id,a.map(z=>z.k),1)}</a>`}).join('')}</section><section class="txt"><h2>How to use a path</h2><ul><li>Tick a page only when you could explain it without looking.</li><li>At the end of each week take the module test of the modules you touched.</li><li>Less time? Keep the order and drop from the end of each week. Never drop the mock interviews.</li></ul></section>`;
function vPath(id){
  const p=G.paths.find(x=>x.id===id);if(!p)return lost('Path','#paths','All paths');
  const a=pathSteps(p),nx=a.find(x=>!cov(x.k)),m=a.reduce((s,x)=>s+mins(x),0);
  return `<section class="v"><p class="mute"><a href="#paths">Goal paths</a></p><h1>${esc(p.t)}</h1><p class="lead">${esc(p.x)}</p><p>About ${hrs(m*1.6)} hours in ${p.w.length} weeks, with time for a second round.</p>${meter('path-'+p.id,a.map(z=>z.k),1)}${nx?`<a class="go" href="#${nx.h}"><small>Next on this path</small><b>${esc(nx.n)}</b><span>${mins(nx)} min</span></a>`:'<p class="go">You have covered this path. Now take the mock interviews again.</p>'}${jumps(p.w.map((w,i)=>['w'+i,'Week '+(i+1)]))}</section>${p.w.map(([t,also,ks],i)=>{const L=ks.map(k=>stepOf[k]).filter(Boolean);return `<section class="mod" id="w${i}"><div class="mh"><h2>Week ${i+1}: ${esc(t)}</h2>${meter('pw-'+id+i,L.map(z=>z.k))}</div><p class="mute">About ${hm(L.reduce((s,x)=>s+mins(x),0))}, then the second round.</p><div>${L.map(line).join('')}</div>${also.length?`<p><b>Then practise:</b> ${also.map(([h,n])=>`<a href="#${h}">${esc(n)}</a>`).join(', ')}</p>`:''}</section>`}).join('')}`;
}

/* a clock for timed work. It only counts; nothing is stopped */
let clockEnd=0,clockT=0;
const timer=m=>`<p class="row tmr"><button class="btn" data-timer="${m}">Start ${m} minutes</button><b id="left" role="timer"></b></p>`;
function runTimer(m){clearInterval(clockT);clockEnd=Date.now()+m*6e4;const f=()=>{const e=$('#left');if(!e)return clearInterval(clockT);const s=Math.round((clockEnd-Date.now())/1000);e.textContent=s>0?`${Math.floor(s/60)}:${String(s%60).padStart(2,'0')} left`:'Time is up. Say your last sentence, then grade yourself.';if(s<=0)clearInterval(clockT)};f();clockT=setInterval(f,1000)}

/* module tests: the questions come from the lessons of the module */
const exams=()=>ls.get('exams',{});let exam={};
const testMods=()=>MODS().filter(m=>m.a.some(z=>!z.puzzle)&&m.a.length>1||m.id==='dsa11');
const vTests=()=>`<section class="v"><p class="mute"><a href="#practice">Practice</a></p><h1>Module tests</h1><p class="lead">Five questions from the module, then one task that you have not covered yet, with a clock. Four right answers and a finished task mean that you can move on.</p></section><section>${testMods().map(m=>{const r=exams()[m.id];return `<div class="it"><a href="#e-${m.id}"><b>${esc(m.t)}</b><small>${esc(m.x||'')}</small></a><em>${r?`Best: ${r.b} of 6<small>${fmt(noon(r.d),{day:'numeric',month:'short'})}</small>`:'Not taken'}</em></div>`}).join('')}</section>`;
const qsOf=(t,x)=>{const a=t.indexOf('\n## Interview questions\n');return a<0?[]:t.slice(a+24).split(/\n## /)[0].split(/\n(?=\*\*[^*\n]+\*\*)/).map(z=>z.trim().match(/^\*\*([^*\n]+)\*\*\s*([\s\S]+)$/)).filter(Boolean).map(m=>({q:m[1],a:m[2],x}))};
const mix=(a,seed)=>{let s=seed*9301+49297;return a.map(v=>[(s=(s*9301+49297)%233280)/233280,v]).sort((p,q)=>p[0]-q[0]).map(z=>z[1])};
function vExam(id){
  const m=testMods().find(x=>x.id===id);if(!m)return lost('Test','#tests','All tests');
  const L=m.a.filter(z=>!z.puzzle),F=[...new Set(L.map(z=>'data/b-'+z.part+'.json'))];if(F.some(f=>!need(f)))return `<section class="v"><h1>${esc(m.t)}</h1>${waits(F.find(f=>!got[f]))}</section>`;
  if(exam.id!==id)exam={id,n:(exams()[id]?.n||0)+1,r:{}};
  const all=L.flatMap(z=>qsOf(got['data/b-'+z.part+'.json'][z.id].md,z)),Q=mix(all,exam.n).slice(0,5),open_=m.a.filter(z=>z.puzzle&&!cov(z.k)),pool=open_.length?open_:m.a.filter(z=>z.puzzle),des=L.filter(z=>/^Design /.test(z.q)),T=pool.length?mix(pool,exam.n+7)[0]:des.length?mix(des,exam.n+7)[0]:mix(L,exam.n+7)[0],mn=T.puzzle?{E:20,M:30,H:45}[T.d]:/^Design /.test(T.q)?45:10;
  const mk=(i,y,n)=>`<p class="chs" role="group" aria-label="How did it go?">${[[1,y],[0,n]].map(([v,t])=>`<button data-grade="${i},${v}" aria-pressed="${exam.r[i]===v}">${t}</button>`).join('')}</p>`,done=Object.keys(exam.r).length,ok=Object.values(exam.r).reduce((s,x)=>s+x,0),tot=Q.length+1;
  return `<section class="v"><p class="mute"><a href="#tests">Module tests</a></p><h1>Test: ${esc(m.t)}</h1><p class="lead">Say each answer aloud before you open it. Be strict: “nearly” is a no.</p></section>
  <section class="txt"><h2>Part 1: five questions</h2>${Q.map((z,i)=>`<details class="qa"><summary><b>${i+1}. ${md(z.q)}</b></summary>${text(z.a)}<p class="sm">From <a href="#${z.x.h}">${esc(z.x.n)}</a></p></details>${mk(i,'I had it','I did not')}`).join('')}</section>
  <section class="txt"><h2>Part 2: one task, ${mn} minutes</h2><p><b>${T.puzzle?esc(T.n):'Without opening the page'}:</b> ${tick(T.q)}</p>${timer(mn)}<p><a href="#${T.h}${''}">${T.puzzle?'Open the problem. Go directly to the editor and do not read the solution':'Open the page only after you have finished, and compare'}</a></p>${mk(5,'Finished in time','Not finished')}</section>
  <section class="txt meet" role="status"><h2>${done<tot?`${done} of ${tot} graded`:`${ok} of ${tot} right`}</h2><p>${done<tot?'Grade all parts to see what to do next.':ok>=5?'You can move on. The questions come back in the review after some days.':ok>=3?'Nearly. Read the pages of the questions you missed, and take a new test tomorrow.':'Go through the module again before you move on. That is normal on the first try.'}</p>${done===tot?'<button class="tx" data-newtest>New questions</button>':''}</section>`;
}

/* mock interviews */
const vMocks=()=>{const M=need('data/mock.json');return `<section class="v"><p class="mute"><a href="#practice">Practice</a></p><h1>Mock interviews</h1><p class="lead">Do these aloud, with a clock, best with a friend who reads the interviewer's lines. Afterwards fill in the grading sheet honestly.</p></section><section>${M?M.map(x=>`<div class="it"><a href="#i-${x.id}"><b>${esc(x.t)}</b><small>${esc(x.x)}</small></a><em>${esc(x.l)}<small>${x.p.reduce((s,y)=>s+y[0],0)} min</small></em></div>`).join(''):waits('data/mock.json')}</section>`};
function vMock(id){
  const M=need('data/mock.json');if(!M)return `<section class="v"><h1>Mock interview</h1>${waits('data/mock.json')}</section>`;const x=M.find(z=>z.id===id);if(!x)return lost('Mock interview','#mocks','All mock interviews');
  let at=0;const tot=x.p.reduce((s,y)=>s+y[0],0),g=ls.get('mock-'+id,{}),sum=x.g.reduce((s,_,i)=>s+(g[i]||0),0),n=x.g.filter((_,i)=>g[i]).length;
  return `<section class="v"><p class="mute"><a href="#mocks">Mock interviews</a></p><h1>${esc(x.t)}</h1><p class="lead">${esc(x.x)}</p>${timer(tot)}</section><section class="txt"><h2>The script</h2>${x.p.map(([m,t,b])=>{const a=at;at+=m;return `<h3>Minute ${a} to ${at}: ${esc(t)}</h3>${text(b)}`}).join('')}</section>
  <section class="txt"><h2>What a strong candidate did</h2><p class="mute">Open this only after the interview.</p><details class="qa"><summary><b>Show the notes for the interviewer</b></summary>${text(x.n)}</details></section>
  <section class="txt"><h2>Grading sheet</h2><p>1 is missing, 2 is weak, 3 is what the level needs, 4 is clearly above it.</p>${x.g.map(([t,b],i)=>`<p><b>${esc(t)}.</b> ${md(b)}</p><p class="chs" role="group" aria-label="${esc(t)}">${[1,2,3,4].map(v=>`<button data-mark4="${id},${i},${v}" aria-pressed="${g[i]===v}">${v}</button>`).join('')}</p>`).join('')}<div class="meet" role="status"><p><b>${n<x.g.length?`${n} of ${x.g.length} graded`:`${sum} of ${4*x.g.length} points`}.</b> ${n<x.g.length?'':Math.min(...x.g.map((_,i)=>g[i]))<2?'One part is missing completely. In a real interview that alone can decide. Repair it first.':sum>=3*x.g.length?'This would probably pass. Repeat with another script.':'Not yet. Take the two lowest lines and work on those pages.'}</p></div></section>`;
}

/* drills: a question, and an answer that stays closed */
const DR={est:'Estimation drills',beh:'Behavioural questions',api:'API design drills',schema:'Schema design drills'};
function vDrill(k){
  if(!DR[k])return lost('Drills','#practice','Practice');const D=need('data/drills.json');if(!D)return `<section class="v"><h1>${DR[k]}</h1>${waits('data/drills.json')}</section>`;
  const {x,q}=D[k];return `<section class="v"><p class="mute"><a href="#practice">Practice</a></p><h1>${DR[k]}</h1><p class="lead">${tick(x)}</p></section><section class="txt">${q.map(([t,a],i)=>`<details class="qa"><summary><b>${i+1}. ${md(t)}</b></summary>${text(a)}</details>`).join('')}</section>`;
}

/* SQL */
const sqlAll=()=>need('data/sql.json'),sqlDone=()=>ls.get('sqldone',{});
function vSql(){
  const S=sqlAll();if(!S)return `<section class="v"><h1>SQL problems</h1>${waits('data/sql.json')}</section>`;const d=sqlDone(),T=[...new Set(S.q.map(z=>z.g))];
  return `<section class="v"><p class="mute"><a href="#practice">Practice</a></p><h1>SQL problems</h1><p class="lead">${S.q.length} problems from easy to hard. Your query runs in this browser, on SQLite. It must be right on the data that you see and on a second data set that you do not see.</p><p>${Object.keys(d).length} of ${S.q.length} solved here. New to this? Read <a href="#h-dt_norm">Normalisation</a> and <a href="#h-dt_window">Window functions</a> first.</p></section>${T.map(g=>`<section class="mod"><h2>${esc(g)}</h2><div>${S.q.filter(z=>z.g===g).map(z=>`<div class="it"><a href="#q-${z.s}"><b>${esc(z.t)}</b><small>${tick(z.w)}</small></a><em>${d[z.s]?'<span class="fl"><span>Solved</span></span>':''}${DN3[z.d]}</em></div>`).join('')}</div></section>`).join('')}`;
}
const grid=(r,max=12)=>r?`<div style="overflow-x:auto"><table class="gt"><thead><tr>${r.cols.map(c=>`<th scope="col">${esc(c)}</th>`).join('')}</tr></thead><tbody>${r.rows.slice(0,max).map(w=>`<tr>${w.map(v=>`<td>${v===null?'<i>NULL</i>':esc(String(v))}</td>`).join('')}</tr>`).join('')}</tbody></table></div>${r.rows.length>max?`<p class="sm mute">And ${r.rows.length-max} more rows.</p>`:''}${r.rows.length?'':'<p class="mute">No rows.</p>'}`:'';
function vSqlQ(s){
  const S=sqlAll();if(!S)return `<section class="v"><h1>SQL</h1>${waits('data/sql.json')}</section>`;const i=S.q.findIndex(z=>z.s===s),z=S.q[i];if(!z)return lost('Problem','#sql','All SQL problems');
  const D=S.sets[z.set],pv=S.q[i-1],nx=S.q[i+1],code=mine['q'+s]??'';
  return `<article class="story"><header class="v"><p class="mute"><a href="#sql">SQL problems</a>: ${esc(z.g)}</p><h1>${esc(z.t)}</h1><p class="tags"><span class="d${z.d}">${DN3[z.d]}</span></p></header>${sec('The problem',text(z.q))}${sec('The tables',`<pre class="wr">${esc(D.show)}</pre>${D.note?text(D.note):''}<button class="tx" data-sqltab="${z.set}">Show the rows</button><div id="tabs"></div>`)}
  <section class="v lab"><h2>Your query</h2><textarea id="sq" spellcheck="false" autocapitalize="off" autocorrect="off" aria-label="Your SQL query" rows="9" placeholder="SELECT …">${esc(code)}</textarea><div class="row"><button class="btn" data-sqlrun="${s}">Run and check</button><button class="tx" data-sqlreset="${s}">Clear</button></div><div id="so" role="status"></div></section>
  <section class="txt"><h2>Help, one step at a time</h2><details class="qa"><summary><b>A hint</b></summary>${text(z.h)}</details><details class="qa"><summary><b>The solution</b></summary><pre tabindex="0">${esc(z.a)}</pre>${text(z.e)}</details><details class="qa"><summary><b>What the interviewer asks next</b></summary>${text(z.f)}</details></section>
  <nav class="pn" aria-label="Neighbouring pages">${pv?`<a href="#q-${pv.s}"><small>Before</small>${esc(pv.t)}</a>`:'<span></span>'}${nx?`<a href="#q-${nx.s}"><small>Next</small>${esc(nx.t)}</a>`:''}</nav></article>`;
}
let sqlW=null;
const sqlRun=d=>new Promise(done=>{sqlW?.terminate();const w=sqlW=new Worker('/sqlw.js');let t=setTimeout(()=>end({fatal:'The SQL engine did not start. Check your connection.'}),30000);const end=x=>{clearTimeout(t);w.terminate();done(x)};w.onmessage=e=>{if(e.data.ready){clearTimeout(t);t=setTimeout(()=>end({fatal:'Stopped after 5 seconds. Does a recursive part never end, or is a join condition missing?'}),5000)}else end(e.data)};w.onerror=e=>end({fatal:e.message||'The SQL engine did not start.'});w.postMessage(d)});
const cellOf=v=>typeof v==='number'?String(Math.round(v*1e4)/1e4):v===null?'\u0000':String(v),sameRows=(a,b,ord)=>{const f=r=>{const x=r.rows.map(w=>w.map(cellOf).join('\u0001'));return ord?x:x.sort()};const x=f(a),y=f(b);return x.length===y.length&&x.every((v,i)=>v===y[i])};
async function sqlCheck(s){
  const S=got['data/sql.json'],z=S.q.find(x=>x.s===s),D=S.sets[z.set],o=$('#so'),code=$('#sq').value.trim();if(!code){o.innerHTML='<p>Write a query first.</p>';return}
  o.innerHTML='<p class="mute">Running…</p>';const R=await sqlRun({sets:[D.a,D.b],code,want:z.a});if(!o.isConnected)return;
  if(R.fatal){o.innerHTML=`<p><b>${esc(R.fatal)}</b></p>`;return}
  const [p,q]=R.out;if(p.err){o.innerHTML=`<p><b>The database says:</b> ${esc(p.err)}</p>`;return}
  const wide=p.got.cols.length!==p.want.cols.length,A=!wide&&sameRows(p.got,p.want,z.o),B=A&&q&&!q.err&&sameRows(q.got,q.want,z.o);
  if(B){const d=sqlDone();d[s]=today();ls.set('sqldone',d)}
  const unord=!A&&!wide&&z.o&&sameRows(p.got,p.want,0);
  o.innerHTML=B?`<p><b>Right, on both data sets.</b> Now open “What the interviewer asks next”.</p>${grid(p.got)}`:A?`<p><b>Right on the rows that you see, but wrong on the second data set.</b> Think of ties, NULL, people without any row, and equal dates.</p>${grid(p.got)}`:`<p><b>${wide?`Your result has ${p.got.cols.length} columns, but ${p.want.cols.length} are asked for.`:unord?'The rows are right, but the order is not.':'Not yet.'}</b></p><h3>Your result</h3>${grid(p.got)}<h3>Expected</h3>${grid(p.want)}`;
}
document.addEventListener('input',e=>{if(e.target.id==='sq'){const k='q'+view().slice(2);if(e.target.value)mine[k]=e.target.value;else delete mine[k];ls.set('mine',mine)}});
document.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if('timer' in d)runTimer(+d.timer);
  else if('grade' in d){const [i,v]=d.grade.split(',').map(Number);exam.r[i]=v;if(Object.keys(exam.r).length===6){const E=exams(),n=Object.values(exam.r).reduce((s,x)=>s+x,0),o=E[exam.id];E[exam.id]={b:Math.max(n,o?.b||0),d:today(),n:exam.n};ls.set('exams',E)}
    const open_=$$('#view .qa').map(x=>x.open),L=$('#left')?.textContent;draw(true);$$('#view .qa').forEach((x,j)=>x.open=open_[j]);if(L&&clockEnd>Date.now())runTimer((clockEnd-Date.now())/6e4);$(`[data-grade="${i},${v}"]`)?.focus({preventScroll:true})}
  else if('newtest' in d){exam={id:exam.id,n:exam.n+1,r:{}};draw(true);scrollTo(0,0)}
  else if('mark4' in d){const [id,i,v]=d.mark4.split(','),g=ls.get('mock-'+id,{});g[i]=+v;ls.set('mock-'+id,g);const op=$$('#view .qa').map(x=>x.open);draw(true);$$('#view .qa').forEach((x,j)=>x.open=op[j]);if(clockEnd>Date.now())runTimer((clockEnd-Date.now())/6e4);$(`[data-mark4="${d.mark4}"]`)?.focus({preventScroll:true})}
  else if('sqlrun' in d){b.disabled=true;await sqlCheck(d.sqlrun);b.disabled=false}
  else if('sqlreset' in d){delete mine['q'+d.sqlreset];ls.set('mine',mine);$('#sq').value='';$('#so').innerHTML=''}
  else if('sqltab' in d){const D=got['data/sql.json'].sets[d.sqltab],o=$('#tabs');o.innerHTML='<p class="mute">Loading…</p>';const R=await Promise.all([0]).then(async()=>{const r=[];for(const t of D.tabs)r.push([t,await sqlRun({sets:[D.a],code:'select * from '+t})]);return r});if(o.isConnected)o.innerHTML=R.map(([t,x])=>`<h3>${esc(t)}</h3>${x.fatal?esc(x.fatal):grid(x.out[0].got,40)}`).join('')}
});
