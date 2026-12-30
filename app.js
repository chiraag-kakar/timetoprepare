/* Time to prepare: core app. The library lives in lib.js and loads when needed. */
const $=(q,r=document)=>r.querySelector(q),$$=(q,r=document)=>[...r.querySelectorAll(q)],esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),tick=t=>esc(t).replace(/`([^`]+)`/g,'<code>$1</code>');
const LN={js:'JavaScript',cpp:'C++',py:'Python'},DN3={E:'Easy',M:'Medium',H:'Hard'};
/* what a mark means. Older versions stored 1, 2 and 3 as "Not yet", "Almost" and "Yes" */
const SN=['Not started','In progress','Needs revision','Covered'];
const ls={get:(k,d)=>{try{return JSON.parse(localStorage.getItem('dsa-'+k))??d}catch{return d}},set:(k,v)=>{try{localStorage.setItem('dsa-'+k,JSON.stringify(v))}catch{}}};
let P=[],G={},by={},ids={},KIT=null,store=null,lang=ls.get('lang','js'),form=ls.get('form','fn'),prog=ls.get('prog',{}),plan=ls.get('plan',null),chosen=ls.get('chosen',false),fastPlan=ls.get('fast',false),plans=ls.get('plans',{}),openG={};
const mine=ls.get('mine',{}),num=n=>n.toLocaleString('en');

/* Every date and time here is Indian time, whatever the clock of the device is set to.
   A calendar day is text like 2026-12-29. For arithmetic it becomes noon of that day in UTC. */
const TZ='Asia/Kolkata',isoF=new Intl.DateTimeFormat('en-CA',{timeZone:TZ,year:'numeric',month:'2-digit',day:'2-digit'}),timeF=new Intl.DateTimeFormat('en-US',{timeZone:TZ,hour:'numeric',minute:'2-digit',second:'2-digit',hour12:true});
const today=()=>{const p=Object.fromEntries(isoF.formatToParts(new Date()).map(x=>[x.type,x.value]));return p.year+'-'+p.month+'-'+p.day};
const noon=s=>new Date(s+'T12:00:00Z'),iso=d=>d.toISOString().slice(0,10),add=(d,n)=>{const x=new Date(d);x.setUTCDate(x.getUTCDate()+n);return x},fmt=(d,o)=>d.toLocaleDateString('en-GB',{...o,timeZone:'UTC'}),long=s=>fmt(noon(s),{day:'numeric',month:'long',year:'numeric'});

/* marks: only the reader sets them */
const st=k=>prog[k]?.s||0,cov=k=>st(k)===3,cday=k=>cov(k)?prog[k].c||prog[k].l||prog[k].f||'':'',pat=id=>G.pats.find(p=>p.id===id);

/* loading: small files, each fetched once, only when a page needs it */
const files={},failed=new Set();
const getJ=f=>files[f]??=fetch(f).then(r=>{if(!r.ok)throw 0;return r.json()}).catch(e=>{delete files[f];failed.add(f);throw e});
const got={},need=(f,use)=>{ // returns the data if it is here; otherwise loads it and draws the page again
  if(got[f])return got[f];
  getJ(f).then(x=>{if(!got[f]){got[f]=use?use(x)||x:x;draw(true)}},()=>draw(true));return null;
};
const waits=f=>failed.has(f)?`<p>This part did not load. <button class="tx" data-retry>Try again</button></p>`:'<div class="v" aria-busy="true"><div class="sk" style="height:24px;width:70%"></div><div class="sk" style="height:170px"></div></div>';
const detail=p=>{if(p.bo)return p;need('data/s'+p.st+'.json',x=>{for(const q of P)if(x[q.s])Object.assign(q,x[q.s])});return p.bo?p:null};
const warmUp=f=>getJ(f).catch(()=>{});
const scripts={},script=f=>scripts[f]??=new Promise((ok,no)=>{const e=document.createElement('script');e.src=f;e.onload=ok;e.onerror=()=>{delete scripts[f];e.remove();no()};document.body.append(e)});

/* saving: in this browser at once, and in the viewer's private store when signed in */
const queue={};
const push=(k,doc)=>{if(store)queue[k]=(queue[k]||Promise.resolve()).then(()=>store.doc(k).set(doc)).catch(()=>{})};
let wiped=ls.get('wiped',0);const pushCfg=()=>push('settings',{plan,wiped,plans});
function save(k,change){prog[k]={s:0,d:'',v:[],...prog[k],...change,t:Date.now()};ls.set('prog',prog);push(k,prog[k])}
const sweep=async(ids_,col)=>{for(const k of ids_){if((prog[k]?.t||0)>=wiped)continue;try{await col.doc(k).delete()}catch{return}}};
async function connect(){
  try{
    const db=await window.claude?.use?.('db'),user=await window.claude?.use?.('user'),id=db&&await user?.id();if(!id)return;
    const col=db.collection('data/users/'+id);let first=true,first0=false;
    col.onSnapshot(snap=>{
      const got={},old=[];let cfg=null,far=0;for(const d of snap.docs)if(d.id==='settings'){cfg=d.data().plan;far=d.data().wiped||0;if(d.data().plans&&!first0){plans=d.data().plans;ls.set('plans',plans)}first0=false}
      if(far>wiped){wiped=far;ls.set('wiped',wiped);prog=Object.fromEntries(Object.entries(prog).filter(([,x])=>(x.t||0)>=wiped))}
      for(const d of snap.docs)if(d.id!=='settings'){const x={...d.data()};if((x.t||0)<wiped)old.push(d.id);else got[d.id]=x}
      const before=JSON.stringify([prog,plan]);for(const k in got)if((prog[k]?.t||0)>(got[k].t||0))delete got[k];prog={...prog,...got};ls.set('prog',prog);if(cfg){plan={...cfg,days:[...cfg.days]};ls.set('plan',plan)}
      if(first&&!snap.metadata?.fromCache){first=false;store=col;for(const s in prog)if(!got[s])push(s,prog[s]);if(plan&&!cfg||wiped>far||Object.keys(plans).length&&!snap.docs.some(d=>d.id==='settings'))pushCfg();sweep(old,col)}
      if(before!==JSON.stringify([prog,plan]))view()==='today'?draw(true):remark();
    },()=>{});
  }catch{}
}

/* code */
function wrap(code,l,fn){
  const ind=(t,n)=>t.split('\n').map(x=>x?' '.repeat(n)+x:x).join('\n');
  if(l==='cpp')return 'class Solution {\npublic:\n'+ind(code,4)+'\n};';
  if(l==='js'){const i=code.indexOf('function '+fn+'(');return code.slice(0,i)+'class Solution {\n'+ind(code.slice(i+9),2)+'\n}'}
  const names=[...code.matchAll(/^def (\w+)\(/gm)].map(m=>m[1]).join('|'),call=new RegExp('(?<![\\w.])('+names+')\\(','g'),imp=[],body=[];let inside=false;
  for(let x of code.split('\n')){if(x[0]===' '&&!x.trim().startsWith('def '))x=x.replace(call,'self.$1(');if(x.startsWith('def ')){inside=true;x=x.replace(/^def (\w+)\(/,'def $1(self, ')}(inside?body:imp).push(x)}
  const top=imp.join('\n').replace(/^\n+|\n+$/g,'');return (top?top+'\n\n':'')+'class Solution:\n'+ind(body.join('\n'),4);
}
window.__wrap=wrap;
const KW={js:'const let var function return if else for of in while do new class constructor this true false null undefined continue break',py:'def return if elif else for in while not and or is None True False class import from lambda nonlocal continue break pass self',cpp:'int long double char bool string void auto const return if else for while do new class struct public private using namespace template true false nullptr continue break vector unordered_map unordered_set map set pair queue stack deque priority_queue include unsigned',sql:'select from where group by order having join left right inner outer on using as and or not in is null union all distinct case when then else end with recursive over partition limit offset insert update delete set create function returns begin return if like between exists desc asc interval',sh:'if then else fi for while do done in case esac function awk sed grep sort uniq cat tr'};
function paint(code,l){
  const kw=new Set(KW[l].split(' ')),re=l==='sql'?/(--.*|#.*)|('(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*")|\b(\d[\w.]*)\b|([A-Za-z_]\w*)/g:l==='py'||l==='sh'?/(#.*)|('(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*")|\b(\d[\w.]*)\b|([A-Za-z_]\w*)/g:/(\/\/.*|\/\*[\s\S]*?\*\/)|('(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"|`(?:\\.|[^`\\])*`)|\b(\d[\w.]*)\b|([A-Za-z_]\w*)/g;
  let out='',at=0;for(const m of code.matchAll(re)){out+=esc(code.slice(at,m.index));at=m.index+m[0].length;const c=m[1]?'c':m[2]?'t':m[3]?'n':kw.has(l==='sql'?(m[4]||'').toLowerCase():m[4])?'k':'';out+=c?`<span class="${c}">${esc(m[0])}</span>`:esc(m[0])}
  return out+esc(code.slice(at));
}

const copies=[],isHeap=(c,l)=>l==='js'&&/new Heap\(/.test(c)&&!/class Heap/.test(c);
const block=(code,l,pick='<span></span>',copy='')=>{copies.push([copy||code,isHeap(code,l)]);return `<div class="cb"><div class="ch">${pick}<button class="tx" data-copy="${copies.length-1}">Copy</button></div><pre tabindex="0"><code>${paint(code,l)}</code></pre></div>${isHeap(code,l)?'<p class="sm mute">JavaScript has no heap of its own. Copy adds a small Heap class for you.</p>':''}`};
const segs=(name,cur,list,label)=>`<div class="seg" role="group" aria-label="${label}">${list.map(([k,t])=>`<button data-${name}="${k}" aria-pressed="${cur===k}">${t}</button>`).join('')}</div>`;
const showCode=x=>block(x[lang],lang,'<span></span>',lang!=='js'&&!x.k&&!x.c?wrap(x[lang],lang,x.fn):'');
const step_=(p,k)=>{const c=lang==='js'?p[k==='b'?'cb':'cm']:p[k+lang];return c?block(c,lang,'<span></span>',lang!=='js'&&!p.k?wrap(c,lang,p.fn):''):''};

/* text: a small part of Markdown, enough for the pages here */
const md=t=>tick(t).split(/(<code>.*?<\/code>)/).map((x,i)=>i%2?x:x.replace(/(^|[^*\w])\*([^*\s][^*]*)\*(?!\*)/g,'$1<i>$2</i>')).join('').replace(/\*\*(.+?)\*\*/g,'<b>$1</b>');
const sup=t=>md(t).replace(/\^(\d+)/g,'<sup>$1</sup>');
function text(src,slot={},ordered=false){
  const L=src.split('\n'),out=[];let i=0;
  const list=(re,tag)=>{const it=[];while(i<L.length&&(re.test(L[i])||/^\s{2,}\S/.test(L[i])&&it.length)){if(re.test(L[i]))it.push([L[i].replace(re,''),[]]);else it[it.length-1][1].push(L[i].trim().replace(/^- /,''));i++}
    out.push(`<${tag}>${it.map(([a,b])=>`<li>${md(a)}${b.length?`<ul>${b.map(x=>`<li>${md(x)}</li>`).join('')}</ul>`:''}</li>`).join('')}</${tag}>`)};
  while(i<L.length){const l=L[i];let m;
    if(!l.trim()){i++}
    else if(m=l.match(/^\[\[(\w+)\]\]$/)){out.push(slot[m[1]]?.()??'');i++}
    else if(m=l.match(/^(##+) (.*)/)){out.push(`<h${m[1].length}>${md(m[2])}</h${m[1].length}>`);i++}
    else if(m=l.match(/^```(\w*)/)){const c=[];i++;while(i<L.length&&!L[i].startsWith('```'))c.push(L[i++]);i++;out.push(`<pre tabindex="0">${KW[m[1]]?paint(c.join('\n'),m[1]):esc(c.join('\n'))}</pre>`)}
    else if(/^- /.test(l))list(/^- /,ordered?'ol':'ul')
    else if(/^\d+\. /.test(l))list(/^\d+\. /,'ol')
    else{const c=[];while(i<L.length&&L[i].trim()&&!/^(- |\d+\. |#|```|\[\[)/.test(L[i]))c.push(L[i++]);out.push(`<p>${c.map(md).join('<br>')}</p>`)}
  }
  return out.join('');
}

/* the drawing of a system or of its classes, all of it visible at once */
let dn=0;
function diagram(box,arrow,K){
  const M='m'+ ++dn,C=K?3:4,hw=K?51:41,W=360,cw=W/C,rows=Math.max(...box.map(b=>b[2]))+1,rh=74,at=Object.fromEntries(box.map(b=>[b[0],[b[1]*cw+cw/2,b[2]*rh+38]]));
  const edge=(a,b)=>{const [x,y]=at[a],[u,v]=at[b],dx=u-x,dy=v-y,k=Math.min((hw+(K?1:0))/Math.abs(dx||1e-6),(K?20:19)/Math.abs(dy||1e-6)),q=Math.min((hw+(K?1:4))/Math.abs(dx||1e-6),(K?20:23)/Math.abs(dy||1e-6));return [x+dx*k,y+dy*k,u-dx*q,v-dy*q]};
  const x0=(Math.min(...box.map(b=>b[1]))+Math.max(...box.map(b=>b[1]))+1-C)*cw/2,nm=i=>box.find(b=>b[0]===i)[3],say=arrow.map(([a,b,r])=>nm(a)+({h:' has ',i:' is a kind of '}[r]||(K?' uses ':' to '))+nm(b)).join('; ');
  return `<figure class="dg"><svg viewBox="${x0} 0 ${W} ${rows*rh+4}" class="sk2" role="img" aria-label="${esc('Drawing. '+say)}"><defs><marker id="${M}u" viewBox="0 0 8 8" refX="${K?8:6}" refY="4" markerWidth="10" markerHeight="10" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path d="M0 0L8 4L0 8z"/></marker>${K?`<marker id="${M}i" viewBox="0 0 12 12" refX="11" refY="6" markerWidth="13" markerHeight="13" markerUnits="userSpaceOnUse" orient="auto"><path class="tri" d="M1 1L11 6L1 11z"/></marker><marker id="${M}h" viewBox="0 0 14 8" refX="0" refY="4" markerWidth="14" markerHeight="8" markerUnits="userSpaceOnUse" orient="auto"><path d="M0 4L7 0L14 4L7 8z"/></marker>`:''}</defs>${arrow.map(([a,b,r='u'])=>{const [x,y,u,v]=edge(a,b);return `<line x1="${x}" y1="${y}" x2="${u}" y2="${v}" ${r==='h'?`marker-start="url(#${M}h)"`:`marker-end="url(#${M}${r})"`}${K&&r==='u'?' class="use"':''}/>`}).join('')}${box.map(b=>`<g><rect x="${at[b[0]][0]-hw}" y="${at[b[0]][1]-19}" width="${hw*2}" height="38" rx="10"/><text x="${at[b[0]][0]}" y="${at[b[0]][1]+4.5}">${esc(b[3])}</text></g>`).join('')}</svg>${K?'<figcaption><span>◆ has</span><span>▷ is a kind of</span><span>┄ uses</span></figcaption>':''}</figure>`;
}

/* the order of everything */
const CH=[[1,49,128],[11,15,42],[3,424,76],[56,560,253],[20,739,84],[33,875,4],[206,143,25],[104,236,124],[215,23,295],[200,994,127],[207,721,743],[78,39,51],[70,322,300],[62,1143,72],[208,380,146]],KEYCODE=['p217','ttwo','tlongest','p1094','tnextgreater','tfirsttrue','tlinked','p102','ttopk','tbfs','tdsu','tbacktrack','tmemo','tknapsack','theapds'];
let STEPS=[],stepOf={},byKey={},partOf={};
const inStage=i=>P.filter(p=>(p.st||0)===i);
function lay(){
  const pg={};for(const [part,,,pages] of G.book)for(const [id,q,n,k,l] of pages){partOf[id]=part;pg[id]={h:'h-'+id,k:'bk-'+id,q,n,part,id,lld:k,l}}
  for(const [i,ch] of G.levels){for(const c of ch)STEPS.push({...pg[c],tr:'dsa',g:i});for(const p of inStage(i))STEPS.push({h:'p-'+p.s,k:p.s,q:p.ask,n:p.t,tr:'dsa',g:i,puzzle:1,d:p.d})}
  G.days.forEach(([,,ids_],i)=>{for(const c of ids_)STEPS.push({...pg[c],tr:'days',g:i})});
  STEPS.forEach((x,i)=>{x.i=i;stepOf[x.h]=x;byKey[x.k]=x});
}
const LVN={m:'Mid',s:'Senior',a:'Architect'},tagOf=z=>z.puzzle?DN3[z.d]:z.tr==='dsa'?'Concept':z.id.startsWith('t_')?'Case study':LVN[z.l]||(z.lld?'LLD':'');
const group=x=>x.tr==='dsa'?'DSA level '+(x.g+1)+': '+G.stages[x.g][0]:G.tracks[G.days[x.g][3]]+': '+G.days[x.g][0];
const nextStep=t=>STEPS.find(x=>!cov(x.k)&&(!t||x.tr===t));
const MODS=()=>[...G.stages.map(([t,x],i)=>({id:'dsa'+i,tr:'dsa',t:'Level '+(i+1)+': '+t,x,a:STEPS.filter(z=>z.tr==='dsa'&&z.g===i)})),...G.days.map(([t,x,,l],i)=>({id:'m'+i,tr:'days',l,t,x,a:STEPS.filter(z=>z.tr==='days'&&z.g===i)}))];

/* the reader's marks, in rows and on pages. After a change every copy on screen is drawn again */
const data_=(k,kind,n)=>`data-mk="${esc(k)}" data-kind="${kind}"${n?` data-n="${esc(n.n)}" data-h="${esc(n.h)}"`:''}`;
const box_=(k,name,n)=>`<span class="bx" ${data_(k,'box',n)}><input type="checkbox" data-cov${cov(k)?' checked':''} aria-label="Covered: ${esc(name)}"></span>`;
const flag=k=>`<span class="fl" ${data_(k,'flag')}>${[1,2].includes(st(k))?`<span class="s${st(k)}">${SN[st(k)]}</span>`:''}</span>`;
const row_=(k,h,name,sub,tag,n)=>`<div class="it">${box_(k,name,n)}<a href="#${h}"><b>${esc(name)}</b>${sub?`<small>${tick(sub)}</small>`:''}</a><em>${flag(k)}${tag}</em></div>`;
const line=z=>row_(z.k,z.h,z.n,z.q,tagOf(z)),item=p=>line(byKey[p.s]);
const panel=(k,name,n)=>{const s=st(k);return `<div class="mk" ${data_(k,'panel',n)}><p><b>Your progress on this page</b></p><div class="chs" role="group" aria-label="Your progress">${SN.map((t,i)=>`<button data-set="${i}" aria-pressed="${s===i}">${t}</button>`).join('')}</div>${s===3?`<p class="mute sm">Covered on <label><span class="vh">Day covered</span><input type="date" data-cday value="${cday(k)}" max="${today()}"></label></p>`:'<p class="mute sm">Only your click changes this. Opening or reading a page never marks it.</p>'}</div>`};
const sets={},meter=(id,keys,bar)=>{sets[id]=[keys,bar];const d=keys.filter(cov).length;return `<span class="mt" data-set-of="${id}">${bar?`<i class="pb"><u style="width:${keys.length?d/keys.length*100:0}%"></u></i>`:''}<span class="cnt">${d} of ${keys.length} covered</span></span>`};
function mark(k,s,n,day){
  const o=prog[k]||{},t=today();save(k,{s,l:t,f:o.f||t,c:s===3?day||(o.s===3?cday(k):t):'',...n});remark();
}
function remark(){
  const f=document.activeElement,host=f?.closest?.('[data-mk]'),w=host&&[host.dataset.mk,host.dataset.kind,f.dataset.set!==undefined?`[data-set="${f.dataset.set}"]`:'input'];
  for(const e of $$('#view [data-mk]')){const k=e.dataset.mk,n=e.dataset.h?{n:e.dataset.n,h:e.dataset.h}:null,t=document.createElement('template');t.innerHTML=e.dataset.kind==='box'?box_(k,$('input',e).getAttribute('aria-label').slice(9),n):e.dataset.kind==='flag'?flag(k):panel(k,'',n);e.replaceWith(t.content)}
  for(const e of $$('#view [data-set-of]')){const x=sets[e.dataset.setOf];if(x)e.outerHTML=meter(e.dataset.setOf,...x)}
  if(view()==='plan')draw(true);side();
  if(w)$$('#view [data-mk]').find(e=>e.dataset.mk===w[0]&&e.dataset.kind===w[1])?.querySelector(w[2])?.focus({preventScroll:true});
}
document.addEventListener('change',e=>{const h=e.target.closest?.('[data-mk]');if(!h)return;const k=h.dataset.mk,n=h.dataset.h?{n:h.dataset.n,h:h.dataset.h}:{};
  if('cov' in e.target.dataset)mark(k,e.target.checked?3:0,n);else if('cday' in e.target.dataset&&/^\d{4}-\d\d-\d\d$/.test(e.target.value)&&e.target.value<=today())mark(k,3,n,e.target.value)});

/* the clock and the calendar */
let month='',shown='';
const perDay=()=>{const m={};for(const k in prog){if(k.startsWith('warm-'))continue;const d=cday(k);if(d)m[d]=(m[d]||0)+1}return m};
const cell=(d,C,t)=>`<td class="${d===t?'now':''}${C[d]?' has':''}"${d===t?' aria-current="date"':''}><span>${+d.slice(8)}</span>${C[d]?`<small>${C[d]}<span class="vh"> covered</span></small>`:''}</td>`;
function calendar(m){
  const C=perDay(),t=today(),a=noon(m+'-01'),off=(a.getUTCDay()+6)%7,n=new Date(Date.UTC(+m.slice(0,4),+m.slice(5),0)).getUTCDate(),D=[...Array(off).fill(''),...Array.from({length:n},(_,i)=>m+'-'+String(i+1).padStart(2,'0'))];while(D.length%7)D.push('');
  const R=[];for(let i=0;i<D.length;i+=7)R.push(D.slice(i,i+7));
  return `<div class="cal"><div class="calh"><button data-month="-1" aria-label="Month before">‹</button><b aria-live="polite">${fmt(a,{month:'long',year:'numeric'})}</b><button data-month="1" aria-label="Month after">›</button></div><table><thead><tr>${['Mo','Tu','We','Th','Fr','Sa','Su'].map(x=>`<th scope="col">${x}</th>`).join('')}</tr></thead><tbody>${R.map(r=>`<tr>${r.map(d=>d?cell(d,C,t):'<td></td>').join('')}</tr>`).join('')}</tbody></table></div>`;
}
const totals=()=>{const C=perDay(),t=today(),mon=iso(add(noon(t),-((noon(t).getUTCDay()+6)%7)));let w=0;for(const d in C)if(d>=mon&&d<=t)w+=C[d];return {day:C[t]||0,week:w,mon}};
function side(){
  const t=today(),{day,week,mon}=totals(),C=perDay();shown=t;month||=t.slice(0,7);
  $('#sidecal').innerHTML=calendar(month)+`<p class="sm">You covered <b>${day}</b> today and <b>${week}</b> this week. <a href="#plan">Open the tracker</a></p>`;
  $('#wk').innerHTML=Array.from({length:7},(_,i)=>{const d=iso(add(noon(mon),i));return `<span class="${d===t?'now':''}${C[d]?' has':''}"><i>${'MTWTFSS'[i]}</i><b>${+d.slice(8)}</b></span>`}).join('');
  for(const e of $$('[data-date]'))e.textContent=fmt(noon(t),e.dataset.date==='long'?{weekday:'long',day:'numeric',month:'long',year:'numeric'}:{weekday:'short',day:'numeric',month:'short',year:'numeric'});
}
function clock(){
  const s=timeF.format(new Date()).toLowerCase()+' IST';for(const e of $$('[data-time]'))e.textContent=s;
  if(shown&&today()!==shown){month='';side();if(view()==='plan')draw(true)}
}
const ticking=()=>{clock();setTimeout(ticking,1000-Date.now()%1000+5)};
const room=()=>document.documentElement.style.setProperty('--hh',Math.round($('#top').offsetHeight+$('#bar').offsetHeight)+'px');
addEventListener('resize',room);

/* views */
const HERO=`<svg viewBox="0 0 520 250" role="img" aria-label="A desk with a clock, books, a laptop and a cup of tea"><circle cx="260" cy="124" r="112" fill="var(--soft)"/><path d="M34 226H486" stroke="var(--half)" stroke-width="6" stroke-linecap="round"/><g transform="translate(-22 0)"><rect x="70" y="204" width="92" height="19" rx="4" fill="var(--clay)"/><rect x="78" y="186" width="80" height="18" rx="4" fill="var(--hot)"/><rect x="72" y="169" width="86" height="17" rx="4" fill="var(--half)"/><path d="M82 213h30M90 195h22M84 177h34" stroke="var(--bg)" stroke-width="3" stroke-linecap="round"/><path d="M112 169c-2-24 4-38 18-46-1 18-4 32-14 46zM108 169c-6-18-16-26-28-28 2 14 10 24 24 28z" fill="#8a8f5c"/></g><g><circle cx="260" cy="118" r="78" fill="var(--bg)" stroke="var(--clay)" stroke-width="9"/><path d="M260 24v12M244 24h32" stroke="var(--clay)" stroke-width="9" stroke-linecap="round"/><path d="M206 190l-12 32M314 190l12 32" stroke="var(--clay)" stroke-width="9" stroke-linecap="round"/><path d="M260 54v9M260 173v9M196 118h9M315 118h9" stroke="var(--half)" stroke-width="5" stroke-linecap="round"/><path class="hand" d="M224 116l28 31 50-58" fill="none" stroke="var(--hot)" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/><path class="sec2" d="M260 118V66" stroke="var(--clay)" stroke-width="2.5" stroke-linecap="round" opacity=".55"/></g><g><rect x="352" y="158" width="88" height="58" rx="7" fill="var(--ink)"/><rect x="359" y="165" width="74" height="44" rx="3" fill="var(--bg)"/><path d="M366 176h22M372 185h34M372 194h20" stroke="var(--clay)" stroke-width="3.5" stroke-linecap="round"/><path d="M396 176h14M398 194h24" stroke="var(--hot)" stroke-width="3.5" stroke-linecap="round"/><path d="M340 219h112" stroke="var(--ink)" stroke-width="8" stroke-linecap="round"/></g><g transform="translate(-26 4)"><path d="M174 196h26v18a8 8 0 01-8 8h-10a8 8 0 01-8-8z" fill="var(--hot)"/><path d="M200 201h5a6 6 0 010 13h-5" fill="none" stroke="var(--hot)" stroke-width="4"/><path class="steam" d="M182 188c-4-6 4-8 0-15M192 188c-4-6 4-8 0-15" fill="none" stroke="var(--half)" stroke-width="3" stroke-linecap="round"/></g></svg>`;
function door(tr,t,x,h){const a=STEPS.filter(z=>z.tr===tr),d=a.filter(z=>cov(z.k)).length,n=nextStep(tr);return `<div class="door2"><a class="dt" href="#${h}"><b>${t}</b><small>${x}</small>${meter('door-'+tr,a.map(z=>z.k),1)}</a>${n?`<a class="btn" href="#${n.h}">${d?'Go on':'Begin'}<small>${esc(n.n)}</small></a>`:'<p>All covered.</p>'}</div>`}
function vToday(){
  if(!chosen)return `<section class="land"><div class="hero">${HERO}</div><h1>Time to prepare</h1><p class="lead">Choose your language for code. You can change it later.</p><div class="lang">${[['js','JavaScript'],['py','Python'],['cpp','C++']].map(([k,t])=>`<button data-choose="${k}">${t}</button>`).join('')}</div></section>`;
  const rev=Object.keys(prog).filter(k=>st(k)===2).length;
  return `<section class="land"><div class="hero">${HERO}</div><h1>Time to prepare</h1><div class="two2">${door('dsa','DSA','Every problem, fully explained','dsa')}${door('days','System design and engineering','From the basics to architect level','sys')}</div><p class="foot"><a href="#plan">${rev?`Tracker (${rev} to revise)`:'Tracker and plan'}</a><a href="#all">See everything</a><a href="#me">Settings</a></p></section>`;
}
const jumps=a=>`<div class="chs jp">${a.map(([id,t])=>`<button data-jump="${id}">${esc(t)}</button>`).join('')}</div>`;
const module=(m,lvl='h2')=>`<section class="mod" id="m-${m.id}"><div class="mh"><${lvl}>${esc(m.t)}</${lvl}>${meter('mod-'+m.id,m.a.map(z=>z.k))}</div>${m.x?`<p class="mute">${esc(m.x)}</p>`:''}<div>${m.a.map(line).join('')}</div></section>`;
function vDsa(){
  const M=MODS().filter(m=>m.tr==='dsa');
  return `<section class="v"><h1>DSA</h1><p class="lead">${P.length} problems and the concepts behind them, from easy to hard. Read the concept first, then go down the list. Tick the box when you have covered something.</p>${jumps(M.map(m=>[m.id,m.t]))}</section>${M.map(m=>module(m)).join('')}
  <section class="v"><h2>More to practise</h2><ul class="txt"><li><a href="#library">Library</a>: all other LeetCode problems by level, and the whole CSES set, with solutions.</li><li><a href="#toolkit">Toolkit</a>: which pattern fits which question, code templates and syntax.</li><li><a href="#learn">Data structures and algorithms at a glance</a></li></ul></section>`;
}
function vSys(){
  const M=MODS().filter(m=>m.tr==='days');
  return `<section class="v"><h1>System design and engineering</h1><p class="lead">In order, from the basics to architect questions. Every page explains its topic from the start and ends with interview questions and full answers.</p>${jumps(M.map(m=>[m.id,m.t]))}</section>${G.tracks.map((t,l)=>`<section class="trk"><h2 class="tk">${l<4?'Level '+(l+1)+': ':''}${esc(t)}</h2>${M.filter(m=>m.l===l).map(m=>module(m,'h3')).join('')}</section>`).join('')}`;
}

/* the tracker: what is covered, on which day, and a plan for the rest */
const units=tr=>tr==='dsa'?G.stages.map(([t],i)=>[i,'Level '+(i+1)+': '+t]):G.tracks.map((t,i)=>[i,t]),unitOf=x=>x.tr==='dsa'?x.g:G.days[x.g][3];
const myPlan=tr=>plans[tr]||{lv:tr==='dsa'?[0,1,2,3]:[0,1],n:tr==='dsa'?3:2,per:'day',on:false},inPlan=(tr,p=myPlan(tr))=>STEPS.filter(x=>x.tr===tr&&p.lv.includes(unitOf(x)));
const keepPlan=(tr,c)=>{plans={...plans,[tr]:{...myPlan(tr),start:today(),...plans[tr],...c,on:true}};ls.set('plans',plans);pushCfg();draw(true)};
const TN={dsa:'DSA',days:'System design and engineering'};
const nameOf=k=>{const x=byKey[k];return x?[x.n,x.h]:prog[k]?.h?[prog[k].n,prog[k].h]:null};
const rowOf=k=>{const x=byKey[k];if(x)return line(x);const n=nameOf(k);return n?row_(k,n[1],n[0],'','Library',{n:n[0],h:n[1]}):''};
function planOf(tr){
  const p=myPlan(tr),A=inPlan(tr),L=A.filter(x=>!cov(x.k)),done=A.length-L.length,perDay_=p.per==='day'?p.n:p.n/7,days=L.length?Math.ceil(L.length/perDay_):0,t=today(),{mon}=totals(),got_=A.filter(x=>{const d=cday(x.k);return p.per==='day'?d===t:d>=mon}).length,left=Math.max(0,p.n-got_),end=add(noon(t),Math.max(0,days-1));
  return `<section class="v pl" id="plan-${tr}"><h2>Plan: ${TN[tr]}</h2><p>${!A.length?'Choose at least one part below.':!L.length?'You have covered everything in this plan. Add another part, or revise.':`At <b>${p.n} ${p.per==='day'?'a day':'a week'}</b> you finish on <b>${fmt(end,{day:'numeric',month:'long',year:'numeric'})}</b>. ${done} of ${A.length} covered, ${L.length} left.`}</p>
  <div class="q"><h3>How much</h3><div class="row"><span class="num"><button class="btn sq" data-of="${tr}" data-pn="-1" aria-label="Fewer"${p.n<2?' disabled':''}>−</button><output aria-live="polite">${p.n}</output><button class="btn sq" data-of="${tr}" data-pn="1" aria-label="More">+</button></span><div class="chs">${[['day','a day'],['week','a week']].map(([k,x])=>`<button data-of="${tr}" data-per="${k}" aria-pressed="${p.per===k}">${x}</button>`).join('')}</div></div></div>
  <div class="q"><h3>Or finish in</h3><div class="chs">${[2,3,4,8,12,26].map(w=>`<button data-of="${tr}" data-weeks="${w}">${w===26?'6 months':w+' weeks'}</button>`).join('')}</div></div>
  <div class="q"><h3>What to include</h3><div class="chs">${units(tr).map(([i,x])=>`<button data-of="${tr}" data-lv="${i}" aria-pressed="${p.lv.includes(i)}">${x}</button>`).join('')}</div></div>
  ${A.length&&L.length?`<div><h3>${p.per==='day'?'For today':'For this week'}</h3>${left?`<div>${L.slice(0,left).map(line).join('')}</div>`:`<p>Done: you covered ${got_} ${p.per==='day'?'today':'this week'}. ${L.length?`Next is <a href="#${L[0].h}">${esc(L[0].n)}</a>.`:''}</p>`}</div>`:''}</section>`;
}
function vTracker(){
  const K=Object.keys(prog).filter(k=>!k.startsWith('warm-')&&nameOf(k)),of=s=>K.filter(k=>st(k)===s),{day,week}=totals(),M=MODS(),all=tr=>STEPS.filter(x=>x.tr===tr).map(x=>x.k),D={};
  for(const k of of(3)){const d=cday(k);if(d)(D[d]??=[]).push(k)}
  const inMonth=Object.keys(D).filter(d=>d.startsWith(month)).sort().reverse(),blk=(t,a,none)=>`<section class="v"><h2>${t}</h2>${a.length?`<div>${a.map(rowOf).join('')}</div>`:`<p class="mute">${none}</p>`}</section>`;
  return `<section class="v"><h1>Tracker</h1><p class="lead">Nothing here is automatic. Something counts as covered only when you tick it, in a list or on its page.</p>
  <div class="stats"><div><b>${day}</b><span>covered today</span></div><div><b>${week}</b><span>covered this week</span></div><div><b>${of(1).length}</b><span>in progress</span></div><div><b>${of(2).length}</b><span>to revise</span></div></div>
  <div class="tot"><p><b>DSA</b></p>${meter('all-dsa',all('dsa'),1)}<p><b>System design and engineering</b></p>${meter('all-days',all('days'),1)}</div></section>
  <section class="v" id="t-cal"><h2>Calendar</h2><p class="mute">The small number is how many you covered on that day, in Indian time.</p>${calendar(month||=today().slice(0,7))}
  <h3>Covered in ${fmt(noon(month+'-01'),{month:'long',year:'numeric'})}</h3>${inMonth.length?`<ul class="txt">${inMonth.map(d=>`<li><b>${fmt(noon(d),{weekday:'short',day:'numeric',month:'long'})}</b>: ${D[d].map(k=>{const [n,h]=nameOf(k);return `<a href="#${h}">${esc(n)}</a>`}).join(', ')}</li>`).join('')}</ul>`:'<p class="mute">Nothing is marked in this month.</p>'}</section>
  ${blk('Needs revision',of(2),'Nothing is waiting for revision.')}${blk('In progress',of(1),'Nothing is in progress.')}
  ${planOf('dsa')}${planOf('days')}
  <section class="v"><h2>Progress by part</h2>${[['dsa','DSA'],['days','System design and engineering']].map(([tr,t])=>`<h3>${t}</h3><div class="bars">${M.filter(m=>m.tr===tr).map(m=>`<div><button data-goto="${m.id}" data-tr="${tr}">${esc(m.t)}</button>${meter('bar-'+m.id,m.a.map(z=>z.k),1)}</div>`).join('')}</div>`).join('')}</section>`;
}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset,h=b.closest('[data-mk]');
  if('set' in d&&h){mark(h.dataset.mk,+d.set,h.dataset.h?{n:h.dataset.n,h:h.dataset.h}:{});return}
  if(d.month){const f=d.month,inV=b.closest('#view'),x=noon((month||today().slice(0,7))+'-15');x.setUTCMonth(x.getUTCMonth()+ +f);month=iso(x).slice(0,7);side();if(view()==='plan')draw(true);$(`${inV?'#view':'#sidecal'} [data-month="${f}"]`)?.focus({preventScroll:true});return}
  if(d.goto){jumpTo='m-'+d.goto;location.hash=d.tr==='dsa'?'#dsa':'#sys';return}
  if(!d.of)return;const tr=d.of,p=myPlan(tr);
  if('lv' in d){const i=+d.lv;keepPlan(tr,{lv:p.lv.includes(i)?p.lv.filter(x=>x!==i):[...p.lv,i].sort((a,b)=>a-b)});$(`[data-of="${tr}"][data-lv="${i}"]`)?.focus({preventScroll:true})}
  else if(d.pn){keepPlan(tr,{n:Math.min(p.per==='day'?20:140,Math.max(1,p.n+ +d.pn))});$(`[data-of="${tr}"][data-pn="${d.pn}"]`)?.focus({preventScroll:true})}
  else if(d.per){keepPlan(tr,{per:d.per,n:d.per==='week'&&p.per==='day'?p.n*7:d.per==='day'&&p.per==='week'?Math.max(1,Math.round(p.n/7)):p.n});$(`[data-of="${tr}"][data-per="${d.per}"]`)?.focus({preventScroll:true})}
  else if(d.weeks){const L=inPlan(tr).filter(x=>!cov(x.k)).length,w=+d.weeks,n=L/(w*7);keepPlan(tr,n<1?{per:'week',n:Math.max(1,Math.ceil(L/w))}:{per:'day',n:Math.ceil(n)});$(`[data-of="${tr}"][data-weeks="${w}"]`)?.focus({preventScroll:true})}});
let jumpTo='';

/* everything at a glance */
const seen_={q:'',k:''};
const hit_=x=>{const k=seen_.k,q=seen_.q.trim().toLowerCase();if(k==='todo'&&cov(x.k))return false;if(k&&k!=='todo'&&(('EMH'.includes(k)?x.d:x.l)!==k))return false;return !q||(x.n+' '+x.q+' '+(x.puzzle?(by[x.k].g||[]).join(' '):(got['data/asks.json']?.[x.id]||[]).join(' '))).toLowerCase().includes(q)};
function allRows(){
  const M=MODS().map(m=>({...m,t:m.tr==='dsa'?'DSA level '+m.t.slice(6):m.t,b:m.a.filter(hit_)})),n=M.reduce((s,m)=>s+m.b.length,0),free=!seen_.q&&!seen_.k;
  return `${free?jumps(M.map(m=>[m.id,m.t])):`<p class="mute">${n===1?'1 match':n+' matches'}</p>`}${M.filter(m=>m.b.length).map(m=>module({...m,a:m.b,x:''})).join('')||'<p>Nothing fits. Try a shorter word.</p>'}`;
}
function vAll(){
  need('data/asks.json');
  return `<section class="v"><h1>Everything at a glance</h1><p class="lead">${STEPS.length} pages. Go straight to any of them, in any order. The <a href="#library">library</a> has thousands more problems.</p><input type="search" id="af" value="${esc(seen_.q)}" placeholder="Filter: graph, Kafka, RAG, Netflix…" aria-label="Filter everything" autocomplete="off" spellcheck="false"><div class="chs" role="group" aria-label="Show">${[['','All'],['E','Easy'],['M','Medium'],['H','Hard'],['m','Mid'],['s','Senior'],['a','Architect'],['todo','Not covered yet']].map(([k,t])=>`<button data-show="${k}" aria-pressed="${seen_.k===k}">${t}</button>`).join('')}</div></section><div id="ar">${allRows()}</div>`;
}
/* settings, and starting again */
let ask_='',undo_=null,pt='dsa';
const codes=()=>Object.keys(mine).length,doneN=()=>Object.values(prog).filter(x=>x.s).length;
function vMe(){
  const R=[['prog','Reset progress',doneN()?`${doneN()} marks are removed, on all your devices.`:'Nothing is marked yet.',doneN()],['code','Clear my code',codes()?`Your own code for ${codes()} ${codes()===1?'problem':'problems'} is removed from this browser.`:'You have not written any code here yet.',codes()],['set','Reset settings','Language, plans and filters go back to how they were. You choose your language again.',1],['all','Reset everything','Progress, code and settings. As on the first day.',1]];
  return `<section class="v"><h1>Settings</h1><div class="q"><h3>Language for code</h3><div class="chs" role="group" aria-label="Language">${['js','py','cpp'].map(k=>`<button data-lang="${k}" aria-pressed="${lang===k}">${LN[k]}</button>`).join('')}</div></div></section>
  <section class="v"><h2>What the marks mean</h2><p>There are three: <b>In progress</b>, <b>Needs revision</b> and <b>Covered</b>. Only Covered counts in the tracker. Marks from the earlier version were kept: “Not yet” is now In progress, “Almost” is Needs revision, and “Yes” is Covered.</p><p class="mute">Dates and times are always in Indian Standard Time.</p></section>
  <section class="v"><h2>Start again</h2>${undo_?`<div class="meet" role="status"><p>${undo_.t}</p><button class="tx" data-undo>Undo</button></div>`:''}${R.map(([k,t,x,on])=>`<div class="rs"><div><b>${t}</b><p class="mute">${x}</p></div>${ask_===k?`<div class="row"><button class="btn" data-wipe="${k}">Yes, reset</button><button class="tx" data-ask="">Keep</button></div>`:`<button class="tx" data-ask="${k}"${on?'':' disabled'}>${k==='code'?'Clear':'Reset'}</button>`}</div>`).join('')}</section>`;
}
function wipe(k){
  const P0=k==='prog'||k==='all',C0=k==='code'||k==='all',S0=k==='set'||k==='all';
  undo_={t:{prog:'Your progress is reset.',code:'Your code is cleared.',set:'Your settings are reset.',all:'Everything is reset.'}[k],prog:P0&&{...prog},mine:C0&&{...mine},set:S0&&{lang,form,plan,plans,fastPlan,chosen,path:ls.get('path','path')}};
  if(P0){const ids_=Object.keys(prog),col=store;prog={};wiped=Date.now();ls.set('prog',prog);ls.set('wiped',wiped)
    ;if(col)Promise.all(Object.values(queue)).then(()=>sweep(ids_,col))}
  if(C0){for(const x in mine)delete mine[x];ls.set('mine',mine)}
  if(S0){lang='js';form='fn';plan=null;plans={};pt='dsa';fastPlan=false;chosen=false;openG={};seen_.q=seen_.k='';for(const [a,b] of [['lang','js'],['form','fn'],['plan',null],['plans',{}],['pt','dsa'],['fast',false],['chosen',false],['path','path']])ls.set(a,b);if(typeof B!=='undefined')B.o='path'}
  if(P0||S0)pushCfg();ask_='';draw(true);
}
function undoWipe(){
  const u=undo_;undo_=null;if(!u)return;
  if(u.prog){for(const k in u.prog)if(!prog[k]){prog[k]={...u.prog[k],t:Date.now()};push(k,prog[k])}ls.set('prog',prog)}
  if(u.mine){for(const k in u.mine)mine[k]??=u.mine[k];ls.set('mine',mine)}
  if(u.set){({lang,form,plan,plans,fastPlan,chosen}=u.set);for(const [a,b] of [['lang',lang],['form',form],['plan',plan],['plans',plans],['fast',fastPlan],['chosen',chosen],['path',u.set.path]])ls.set(a,b);if(typeof B!=='undefined')B.o=u.set.path;pushCfg()}
  draw(true);
}
document.addEventListener('input',e=>{if(e.target.id!=='af')return;seen_.q=e.target.value;$('#ar').innerHTML=allRows()});
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if('jump' in d)(document.getElementById('m-'+d.jump)||document.getElementById(d.jump))?.scrollIntoView({behavior:'instant'})
  else if('show' in d){seen_.k=d.show;for(const x of $$('[data-show]'))x.setAttribute('aria-pressed',x===b);$('#ar').innerHTML=allRows()}
  else if('ask' in d){ask_=d.ask;draw(true)}else if('wipe' in d)wipe(d.wipe);else if('undo' in d)undoWipe()});

/* the frame every page shares */
const split=x=>{const i=x.indexOf(' · ');return i<0?[x,'']:[x.slice(0,i),x.slice(i+3)]};
const cost=x=>{if(!x)return '';const [a,b]=split(x),o=/^O|^about|^almost/i.test(a);return `<p class="cost">${o?'Time '+esc(a):esc(a)}${b?`, memory ${esc(b)}`:''}</p>`};
const lost=(t,h,n)=>`<section class="v"><h1>${t} not found</h1><p><a href="${h}">${n}</a></p></section>`;
const sec=(t,h)=>h?`<section class="txt"><h2>${t}</h2>${h}</section>`:'';
const frame=o=>`<article class="story"><header class="v">${o.where?`<p class="mute">${o.whereH?`<a href="${o.whereH}">${esc(o.where)}</a>`:esc(o.where)}</p>`:''}<h1>${esc(o.t)}</h1>${o.tags||''}${panel(o.key,o.t,o.n)}</header>${o.body}<footer class="v">${panel(o.key,o.t,o.n)}<nav class="pn" aria-label="Neighbouring pages">${o.prev?`<a href="#${o.prev[0]}"><small>Before</small>${esc(o.prev[1])}</a>`:'<span></span>'}${o.next?`<a href="#${o.next[0]}"><small>Next</small>${esc(o.next[1])}</a>`:''}</nav></footer></article>`;
const nb=(x,d)=>{const y=x&&STEPS[x.i+d];return y&&y.tr===x.tr?[y.h,y.n]:null},back=x=>x&&(x.tr==='dsa'?'#dsa':'#sys');

/* one page of the book */
const CPP='#include <bits/stdc++.h>\nusing namespace std;\n\n';
function vPage(id){
  const x=stepOf['h-'+id];if(!x)return lost('Page','#today','Back to the start');
  const f='data/b-'+x.part+'.json',b=need(f)?.[id];let body;
  if(!b)body=waits(f);
  else{
    const z=x.lld?need('data/z-'+id+'.json'):null;
    const slot={code:()=>x.lld?z?block(z[lang][1],lang,`<span class="mute sm">${LN[lang]}</span>`,lang==='cpp'?CPP+z[lang][1]:'')+`<h3>What it prints</h3><pre tabindex="0">${esc(z.out)}</pre>`:waits('data/z-'+id+'.json'):b.c?`<pre tabindex="0">${esc(b.c)}</pre>`:'',
      diagram:()=>b.box?diagram(b.box,b.arrow):'',classes:()=>b.cls?diagram(b.cls,b.rel,1):'',
      api:()=>(b.api?`<h3>The interface</h3><pre class="wr">${b.api.map(esc).join('\n')}</pre>`:'')+(b.schema?`<h3>Data tables</h3><pre class="wr">${b.schema.map(esc).join('\n')}</pre>`:''),
      levels:()=>`<h2>What is expected at each level</h2>${[['Mid',b.lm],['Senior',b.ls],['Architect',b.la]].map(([t,y])=>`<p><b>${t}.</b> ${md(y)}</p>`).join('')}`,
      key:()=>{const kc=KEYCODE[b.ch],isT=kc[0]==='t',q=ids[+kc.slice(1)],src=isT?kit():detail(q),t=src&&(isT?src.tpl.find(y=>y.k===kc.slice(1)):src);return t?(isT?`<p>${tick(t.note)}</p>`:`<p>This is the full solution of <a href="#p-${q.s}">${esc(q.t)}</a>.</p>`)+showCode(t):waits(isT?'data/kit.json':'data/s'+q.st+'.json')}};
    body=`<div class="txt">${text(b.md,slot)}${b.src?`<p class="mute">Read the original: ${b.src.map(([t,u])=>`<a href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a>`).join(', ')}</p>`:''}</div>`;
  }
  const g=(b?.g||[]),tags=x.l||g.length?`<p class="tags">${x.l?`<span class="d${{m:'E',s:'M',a:'H'}[x.l]}">${LVN[x.l]}</span>`:''}${g.map(t=>`<span>${esc(t)}</span>`).join('')}</p>`:'';
  return frame({where:group(x),whereH:back(x),t:x.n,key:x.k,tags,body,prev:nb(x,-1),next:nb(x,1)});
}
/* famous lists and companies: reachable from search, never in the way */
const LISTS={blind:['Blind 75','b'],grind:['Grind 75','g'],neetcode:['NeetCode 150','n']};
function vList(k){
  if(LISTS[k])return `<section class="v"><h1>${LISTS[k][0]}</h1></section><section>${P.filter(p=>p.L.includes(LISTS[k][1])).map(item).join('')}</section>`;
  if(!lists())return `<section class="v"><h1>One moment</h1>${waits('data/lists.json')}</section>`;
  const c=+k,a=P.map(p=>[p,p.c.find(x=>x[0]===c)?.[1]??-1]).filter(x=>x[1]>=0).sort((x,y)=>y[1]-x[1]);
  return `<section class="v"><h1>${esc(G.cos[c]||'Not found')}</h1></section><section>${a.map(x=>item(x[0])).join('')}</section>`;
}
const lists=()=>need('data/lists.json',x=>{G.cos=x.cos;for(const p of P)p.c=x.c[p.id]||[]});
/* one problem: the whole question, then the whole solution, in one piece */
const SIG=(e,a)=>e.mode.startsWith('class')?Array.isArray(a[0])?a[0].map((k,i)=>k+'('+a[1][i].map(z=>JSON.stringify(z)).join(', ')+')').join(', '):'':a.map((z,i)=>e.params[i]+' = '+JSON.stringify(z)).join('\n');
const show_=v=>JSON.stringify(v)?.replace(/,/g,', ')??'nothing';
const cKey=p=>'j'+p.id+lang,lines=t=>Math.min(26,t.split('\n').length),keepMine=(k,v,same)=>{if(v===same)delete mine[k];else mine[k]=v;ls.set('mine',mine)};
function vProblem(s){
  const p=by[s];if(!p)return lost('Page','#dsa','Back to DSA');
  const x=stepOf['p-'+s],full=detail(p),tf='data/t'+p.st+'.json',e=need(tf)?.[s];let body;
  if(!e||!full)body=waits(e?'data/s'+p.st+'.json':tf);
  else{
    const T=p.x,ex=e.tests.slice(0,e.n).filter(t=>SIG(e,t[0])).slice(0,2),code=mine[cKey(p)]??e.st[lang];
    const E=[1,2].map(i=>T['X'+i]?`<div class="exm"><h3>Example ${i}</h3>${text(T['X'+i])}</div>`:ex[i-1]?`<div class="exm"><h3>Example ${i}</h3><pre>${esc(SIG(e,ex[i-1][0]))}\n<i>${e.mode.includes('arg0')?'after':'output'}</i> ${esc(show_(ex[i-1][1]))}</pre>${T['E'+i]?text(T['E'+i]):''}</div>`:'').join('');
    body=sec('The problem',text(T.Q))+sec('Examples',E)+(e.lim.length?sec('Limits',`<ul>${e.lim.map(z=>`<li>${sup(z)}</li>`).join('')}</ul>`):'')
      +`<p><button class="tx" data-jump="try">Want to try first? Go to the code editor</button></p>`
      +sec('Understand it first',text(T.U))
      +sec('Start simple: brute force',cost(p.br[0])+text(T.B)+step_(p,'b'))
      +(p.be&&T.M?sec('A better way',cost(p.be[0])+text(T.M)+step_(p,'m')):'')
      +sec('The best way: the key idea',cost(p.bo[0])+text(T.I))
      +sec('The solution, step by step',text(T.S,{},true))
      +sec(`The full code in ${LN[lang]}`,showCode(p))
      +sec('Walk through an example',text(T.W,{},true))
      +sec('Why it works, and what it costs',text(T.P))
      +sec('Common mistakes',text(T.T))
      +`<section class="txt meet"><h2>Remember this</h2>${text(T.R)}</section>`
      +(p.v?.length?sec('Similar problems to practise',`<ul>${p.v.map(v=>`<li><a href="${by[v[0]]?'#p-'+v[0]:`https://leetcode.com/problems/${v[0]}/`}"${by[v[0]]?'':' target="_blank" rel="noopener"'}>${esc(v[2])}</a>${DN3[v[3]]?` (${DN3[v[3]].toLowerCase()})`:''}. ${tick(v[4])}</li>`).join('')}</ul>`):'')
      +`<section class="v lab" id="try"><h2>Now write it yourself</h2><p>Close your eyes, say the steps, then write the code from memory. ${e.tests.length} tests check it.</p><textarea id="jd" spellcheck="false" autocapitalize="off" autocorrect="off" aria-label="Your code" rows="${Math.max(9,lines(code)+2)}">${esc(code)}</textarea><div class="row">${lang==='cpp'?'<a class="btn" id="ce" target="_blank" rel="noopener" href="https://godbolt.org">Run the tests</a><button class="tx" data-cppcopy>Copy with tests</button>':'<button class="btn" data-judge>Run the tests</button>'}<button class="tx" data-jreset>Start over</button></div>${lang==='cpp'?'<p class="mute sm">C++ opens in Compiler Explorer, a free online compiler, with the tests added. Your code is sent there.</p>':''}<div id="jo" aria-live="polite"></div><p class="mute sm"><a href="https://leetcode.com/problems/${p.s}/" target="_blank" rel="noopener">The original on LeetCode</a></p></section>`;
  }
  return frame({where:x&&group(x),whereH:back(x),t:p.t,key:s,tags:`<p class="tags"><span class="d${p.d}">${DN3[p.d]}</span>${(p.g||[]).map(t=>`<span>${esc(t)}</span>`).join('')}</p>`,body,prev:nb(x,-1),next:nb(x,1)});
}
const spec=p=>got['data/t'+p.st+'.json']?.[p.s];
async function goJudge(p){
  const o=$('#jo'),e=spec(p),code=$('#jd').value,b=$('[data-judge]');b.disabled=true;o.innerHTML=`<p class="mute">${lang==='py'?'Starting Python…':'Running…'}</p>`;
  try{await script('judge.js');const heap=(await getJ('data/kit.json')).heap,R=await judge(lang,code,e,heap,(d,n)=>{if(o.isConnected)o.innerHTML=`<p class="mute">${d} of ${n}</p>`});if(!o.isConnected)return;
    const n=e.tests.length,ok=R.rows.filter(z=>z.ok).length,bad=R.rows.find(z=>!z.ok),t=bad&&e.tests[bad.i],says=(bad||R.rows[0])?.say;
    o.innerHTML=R.fatal?`<p class="oops">${esc(R.fatal)}</p>`:`<p class="out2 ${ok===n?'ok':''}">${ok===n?'All '+n+' tests passed':ok+' of '+n+' passed'}</p><div class="cl dots2">${e.tests.map((_,i)=>{const z=R.rows.find(y=>y.i===i);return `<span class="${!z?'':z.ok?'on':'hot'}">${i+1}</span>`}).join('')}</div>${R.late!==undefined?`<p>Test ${R.late+1} took too long and was stopped. Is there an endless loop, or too much work?</p>`:''}${bad?`<div><b>Test ${bad.i+1}</b><pre>${esc(SIG(e,t[0])||'a prepared structure')}\n<i>expected</i> ${esc(show_(t[1]))}\n<i>${bad.err?'error':'yours'}</i> ${esc(bad.err||show_(bad.got))}</pre></div>`:ok===n?'<p>Now say out loud what it costs in time and memory, then read the solution above again and compare.</p>':''}${says?.length?`<div><b>Printed</b><pre>${esc(says.join('\n'))}</pre></div>`:''}`;
  }catch{o.innerHTML='<p class="oops">The tests could not be loaded. Please try again.</p>'}
  b.disabled=false;
}
let ceT=0;const linkCE=()=>{const a=$('#ce'),p=by[view().slice(2)];if(!a||!p||!spec(p))return;clearTimeout(ceT);ceT=setTimeout(()=>script('judge.js').then(()=>explorer(cppAll($('#jd').value,spec(p),CPP_PRE))).then(u=>{if(a.isConnected)a.href=u}).catch(()=>{}),250)};
document.addEventListener('input',e=>{if(e.target.id!=='jd')return;const p=by[view().slice(2)];keepMine(cKey(p),e.target.value,spec(p).st[lang]);e.target.rows=Math.max(9,lines(e.target.value)+2);linkCE()});
document.addEventListener('keydown',e=>{if(e.target.id!=='jd')return;if(e.key==='Tab'&&!e.shiftKey){e.preventDefault();e.target.setRangeText(lang==='js'?'  ':'    ',e.target.selectionStart,e.target.selectionEnd,'end');e.target.dispatchEvent(new Event('input',{bubbles:true}))}else if(e.key==='Enter'&&(e.metaKey||e.ctrlKey)){e.preventDefault();($('[data-judge]')||$('#ce'))?.click()}else if(e.key==='Enter'){const t=e.target,l=t.value.slice(0,t.selectionStart).split('\n').pop(),d=l.match(/^\s*/)[0]+(/[:{]\s*$/.test(l)?lang==='js'?'  ':'    ':'');if(d){e.preventDefault();t.setRangeText('\n'+d,t.selectionStart,t.selectionEnd,'end');t.dispatchEvent(new Event('input',{bubbles:true}))}}});
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset,p=by[view().slice(2)];if('judge' in d)goJudge(p);else if('jreset' in d){delete mine[cKey(p)];ls.set('mine',mine);$('#jd').value=spec(p).st[lang];$('#jo').innerHTML='';linkCE()}else if('cppcopy' in d)script('judge.js').then(()=>navigator.clipboard.writeText(cppAll($('#jd').value,spec(p),CPP_PRE))).then(()=>{b.textContent='Copied'},()=>{b.textContent='Could not copy'});});

/* data structures and algorithms at a glance, all on one page */
const con=i=>G.con.find(c=>c.i===i);
const kit=()=>need('data/kit.json',x=>{KIT=x});
function topic(c,h){
  let code='';if(c.code&&h==='h1'){const isT=c.code[0]==='t',q=ids[+c.code.slice(1)],src=isT?kit():detail(q),t=src&&(isT?src.tpl.find(x=>x.k===c.code.slice(1)):src);code=t?`<h2>${isT?esc(t.t):'The code worth knowing'}</h2>${isT?`<p>${tick(t.note)}</p>`:''}${showCode(t)}`:waits(isT?'data/kit.json':'data/s'+q.st+'.json')}
  return `<section class="txt"><${h}>${h==='h1'?esc(c.n):`<a href="#c-${c.i}">${esc(c.n)}</a>`}</${h}><p>${esc(c.a)}</p><p><b>Use it when:</b> ${esc(c.w)}</p>${c.c.length?`<p><b>Cost:</b></p><ul>${c.c.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:''}${code}${h==='h1'?`<h2>Problems that use it</h2><div>${c.p.map(q=>item(ids[q])).join('')}</div>`:`<p><b>Problems:</b> ${c.p.map(q=>`<a href="#p-${ids[q].s}">${esc(ids[q].t)}</a>`).join(', ')}</p>`}</section>`;
}
function vLearn(){return `<section class="v"><h1>Data structures and algorithms at a glance</h1></section>${[['d','Data structures'],['a','Algorithms']].map(([k,t])=>`<section class="v"><h2 class="tk">${t}</h2></section>${G.con.filter(c=>c.k===k).map(c=>topic(c,'h3')).join('')}`).join('')}`}
const vConcept=i=>{const c=con(i);return c?topic(c,'h1'):lost('Topic','#learn','See all topics')};
const W={start:['What are you given?',{'An array or a string':'arr','A grid':'grid','A linked list':['list'],'A tree':'tree','Links, pairs or a graph':'graph','A class with operations to support':'des','Only a number or two':'num'}],
arr:['What must you return?',{'Something about one contiguous part':'con','A pair, a triplet or one position':'pair','Every possible result':['back'],'The best total, or the number of ways':'dp','The k-th, the top k or the most frequent':['heap'],'The next greater or smaller item':['monostack'],'The value of nested or bracketed text':['stack'],'Something about overlapping intervals':['interval'],'The smallest limit that still works':['bsans'],'The same items moved around or parsed':['twoptr','sim'],'Where some text or word appears':'str'}],
con:['What is the rule about?',{'A sum, and values can be negative':['prefix'],'Something that only gets worse as the part grows':['window'],'The max or min of every window':['deque'],'The largest sum':['dp1'],'Being a palindrome':['dp2']}],
pair:['Is the data sorted?',{'Yes, and O(log n) is expected':['bs'],'Yes, or I may sort it':['twoptr','sort'],'No, and I need O(n) or the original positions':['hash']}],
dp:['What does each choice depend on?',{'Only how far along I am':['dp1'],'Two positions, or a position and a mode':['dp2'],'A range, a small set (n up to 20) or the digits of n':['advdp'],'Nothing: the best local choice is always safe':['greedy']}],
str:['What are you searching for?',{'One pattern in one text':['string'],'Many words, or words by prefix':['trie']}],
grid:['What happens on the grid?',{'Count areas, spread out, or fewest steps':['graph'],'Steps have different costs':['path'],'Only move right or down; count or optimise':['dp2'],'Trace a path without reusing cells':['back','trie'],'Walk or rotate it in a set order':['sim']}],
tree:['What kind of tree question?',{'It is a binary search tree':['bst'],'Levels, depth, ancestors, or building it':['tree'],'A best path or a take-or-skip choice':['treedp']}],
graph:['What do you need?',{'A valid order':['topo'],'Who belongs together':['dsu'],'The cheapest way':['path'],'What can be reached, in equal steps':['graph']}],
num:['What about the number?',{'Cancel pairs, or treat it as a set':['bits'],'Powers, primes or digits':['math'],'Count all numbers up to it':['advdp']}],
des:['Which operation is hard?',{'Everything in O(1)':['design'],'Words by prefix':['trie'],'Range totals while values change':['range'],'Median or top values of a stream':['heap']}]};
/* every path through the questions, written out */
function paths(){
  const R=[];const go=(k,way)=>{for(const o in W[k][1]){const v=W[k][1][o];if(Array.isArray(v))R.push([[...way,o],v]);else go(v,[...way,o])}};go('start',[]);
  const T={};for(const [w,v] of R)(T[w[0]]??=[]).push([w.slice(1),v]);
  return Object.keys(T).map(t=>`<h3>${t}</h3><ul>${T[t].map(([w,v])=>`<li>${w.length?w.join(', then: ')+': ':''}<b>${v.map(i=>esc(pat(i).name)).join('</b> or <b>')}</b></li>`).join('')}</ul>`).join('');
}
function vToolkit(){
  const lim=[['up to 10','n!','Try every order'],['up to 20','2ⁿ','Subsets, bitmask'],['up to 500','n³','Interval DP'],['up to 5,000','n²','Grid DP, all pairs'],['up to 100,000','n log n','Sort, heap, binary search'],['up to 1,000,000','n','Map, pointers, window'],['a billion','log n','Binary search, math']];
  const slow={js:['<code>sort()</code> without a comparator sorts as text.','<code>shift()</code> can be slow in a loop.','<code>fill([])</code> repeats the same inner array.'],cpp:['<code>int</code> overflows near 2.1 billion. Use <code>long long</code>.','<code>size() - 1</code> on an empty vector is huge.','Pass vectors with <code>&amp;</code> to avoid copies.'],py:['<code>[[0] * n] * m</code> repeats the same row.','Recursion stops near 1,000 calls.','<code>list.pop(0)</code> is slow. Use <code>deque</code>.']};
  const K=kit();if(!K)return `<section class="v"><h1>Toolkit</h1>${waits('data/kit.json')}</section>`;
  return `<section class="v"><h1>Toolkit</h1>${jumps([['k-pat','Which pattern is it?'],['k-lim','How fast must it be?'],['k-err','Easy mistakes'],['k-stl','Syntax'],['k-tpl','Templates']])}</section>
  <section class="txt" id="k-pat"><h2>Which pattern is it?</h2><p>Look at what you are given, then at what is asked.</p>${paths()}</section>
  <section class="txt" id="k-lim"><h2>How fast must it be?</h2><p>The limit on n in the problem tells you which running time is still fast enough.</p><table><tbody>${lim.map(r=>`<tr><td>n ${r[0].startsWith('a ')?'about '+r[0]:r[0]}</td><td><b>${r[1]}</b></td><td>${r[2]}</td></tr>`).join('')}</tbody></table></section>
  <section class="txt" id="k-err"><h2>Easy mistakes</h2>${Object.keys(slow).map(l=>`<h3>${LN[l]}</h3><ul>${slow[l].map(x=>`<li>${x}</li>`).join('')}</ul>`).join('')}</section>
  <section class="txt" id="k-stl"><h2>Syntax in ${LN[lang]}</h2>${K.stl.map(g=>`<h3>${esc(g.title)}</h3><p>${esc(g.intro)}</p><div>${g.rows.map(r=>`<div class="sr"><b>${esc(r[0])}${r[4]?`<small>${esc(r[4])}</small>`:''}</b><code>${paint(r[['js','cpp','py'].indexOf(lang)+1],lang)}</code></div>`).join('')}</div>`).join('')}</section>
  <section class="txt" id="k-tpl"><h2>Templates in ${LN[lang]}</h2>${K.tpl.map(t=>`<h3>${esc(t.t)}</h3><p>${tick(t.note)}</p>${showCode(t)}`).join('')}<h3>Starting file for raw input</h3>${block(K.io[form][lang],lang)}</section>`;
}
function vAbout(){
  const c=k=>P.filter(p=>(p.L||'').includes(k)).length,a=(u,t)=>`<a href="${u}" target="_blank" rel="noopener">${t}</a>`,cov=k=>G.con.filter(x=>x.k===k).map(x=>`<tr><td><a href="#c-${x.i}">${esc(x.n)}</a></td><td style="text-align:right"><b>${x.p.length}</b></td></tr>`).join('');
  return `<section class="v"><h1>How these 150 were chosen</h1><p class="lead">Each problem had to pass one test: does it teach a skill that no other problem here teaches? The full list is at the bottom.</p><ol style="margin:0;padding-left:20px" class="v"><li>Cover every classic data structure and algorithm.</li><li>Prefer the problem that people meet most often.</li><li>Prefer the one with more useful variations.</li><li>Keep all of Blind 75.</li><li>Drop repeats, even when a famous list includes them.</li></ol></section>
  <section class="two"><div class="v"><h2>Data structures</h2><table><tbody>${cov('d')}</tbody></table></div><div class="v"><h2>Algorithms</h2><table><tbody>${cov('a')}</tbody></table></div></section><p class="sm mute">Problems per topic. One problem can count in several.</p>
  <section class="two"><div class="v"><h2>Famous lists</h2><table><tbody><tr><td>${a('https://www.teamblind.com/post/New-Year-Gift---Curated-List-of-Top-75-LeetCode-Questions-to-Save-Your-Time-OaM1orEU','Blind 75')}, the original post</td><td style="text-align:right"><b>${c('b')} of 75</b></td></tr><tr><td>${a('https://www.techinterviewhandbook.org/grind75','Grind 75')}, by the same author</td><td style="text-align:right"><b>${c('g')} of 75</b></td></tr><tr><td>${a('https://neetcode.io/practice','NeetCode 150')}</td><td style="text-align:right"><b>${c('n')} of 150</b></td></tr><tr><td>NeetCode 150, with variations</td><td style="text-align:right"><b>150 of 150</b></td></tr></tbody></table></div>
  <div class="v"><h2>How well known they are</h2><p>With variations, the set holds 655 problems. That includes the 100 most popular LeetCode problems and 189 of the top 200.</p><p>Popularity comes from public lists that show which companies use a problem: 656 companies, up to mid-August 2026. If you ever want those tags, type a company name into the search.</p><p>Every solution was run on sample cases in its own language, 451 in total. That is a check, not LeetCode's full judge.</p></div></section><section><div class="v"><h2>The skill each problem adds</h2><div>${P.map(p=>`<div class="dy" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,240px),1fr))"><a href="#p-${p.s}"><b>${esc(p.t)}</b></a><span>${esc(p.w)}</span></div>`).join('')}</div></div></section>`;
}

/* search everything */
const pal=$('#pal'),pq=$('#pq'),PAGES=[['Start','#today'],['DSA','#dsa'],['System design and engineering','#sys'],['Tracker and plan','#plan'],['Everything at a glance','#all'],['Settings and reset','#me'],['Library','#library'],['How things work','#learn'],['Toolkit','#toolkit'],['Which pattern is it?','#toolkit'],['How these 150 were chosen','#about'],['How the library was made','#about-library']];let pick=0,hits=[];
function find_(){
  const q=pq.value.trim().toLowerCase(),R=[],put=(t,h,k,key=t,b=0)=>{const s=key.toLowerCase(),i=s.indexOf(q);if(i<0)return;R.push([(i===0?0:/[ .]/.test(s[i-1]||'')?1:2)+b,t,h,k])};
  if(!q){for(const [t,h] of PAGES.slice(0,4))R.push([0,t,h,'Page']);const n=nextStep();if(n)R.unshift([0,n.n,'#'+n.h,'Next'])}
  else{
    PAGES.forEach(([t,h])=>put(t,h,'Page'));for(const x of STEPS)if(!x.puzzle){put(x.n,'#'+x.h,'Page');if(q.length>3)put(x.q,'#'+x.h,'Page',x.q,3)}for(const c of G.con)put(c.n,'#c-'+c.i,'Topic');for(const p of P)put(p.t,'#p-'+p.s,'Problem');
    for(const k in LISTS)put(LISTS[k][0],'#f-'+k,'List');G.cos?.forEach((c,i)=>put(c,'#f-'+i,'Company'));
    if(typeof LC!=='undefined'){for(const p of LC)if(!p.core)put(p.t,'#l-'+p.id,'LeetCode',p.t,.5);for(const p of CS)put(p.t,'#x-'+p.id,'CSES',p.t,.6);if(/^\d+$/.test(q)){const p=lcBy[q],c=csBy[q];if(p)R.push([-1,p.t,href(p),'LeetCode '+q]);if(c)R.push([-1,c.t,'#x-'+q,'CSES '+q])}}
    R.sort((a,b)=>a[0]-b[0]||a[1].length-b[1].length);
  }
  hits=R.slice(0,12);pick=0;$('#pl').innerHTML=hits.map((r,i)=>`<li role="presentation"><a id="h${i}" role="option" aria-selected="${!i}" href="${esc(r[2])}"><b>${esc(r[1])}</b><span class="sm mute">${r[3]}</span></a></li>`).join('')||'<li class="mute" style="padding:14px">Nothing found.</li>';pq.setAttribute('aria-activedescendant',hits.length?'h0':'');
}
function openPal(){if(pal.open||!P.length)return;pq.value='';find_();pal.showModal();pq.focus();needLib(find_);getJ('data/lists.json').then(()=>{lists();find_()},()=>{})}
/* the library arrives on demand */
const isLib=()=>/^(library|[lxk]-|about-l)/.test(view());let libHere=false;
const needLib=then=>{script('lib.js').then(()=>loadLib()).then(()=>{if(!libHere){libHere=true;if(isLib())draw(true)}then?.()},()=>{if(!failed.has('lib')){failed.add('lib');if(isLib())draw(true)}});return typeof LX!=='undefined'&&LX};

/* own history, so that the buttons know when there is nowhere to go */
let H=[],at=-1,jump=false;try{const x=JSON.parse(sessionStorage.getItem('dsa-h'));if(x&&x.H[x.at]?.[0]===location.hash)({H,at}=x)}catch{}
const keepH=()=>{try{sessionStorage.setItem('dsa-h',JSON.stringify({H:H.slice(-60),at:at-Math.max(0,H.length-60)}))}catch{}};
const marks=()=>{$('#bk').disabled=at<1;$('#fw').disabled=at>=H.length-1};
function moved(){ // returns where to scroll
  const h=location.hash;let y=0;
  if(H[at]&&!jump)H[at][1]=lastY;
  if(jump){jump=false;y=H[at][1]}
  else if(H[at]?.[0]===h)y=0;
  else if(at>0&&H[at-1][0]===h){at--;y=H[at][1]}
  else if(H[at+1]?.[0]===h){at++;y=H[at][1]}
  else{H=H.slice(0,at+1);H.push([h,0]);at++}
  marks();keepH();return y;
}
const go=n=>{if(!H[at+n])return;H[at][1]=scrollY;at+=n;jump=true;if(location.hash===H[at][0]){jump=false;draw()}else location.hash=H[at][0]||'#today'};

/* routing and events */
const V={today:vToday,dsa:vDsa,sys:vSys,all:vAll,me:vMe,plan:vTracker,library:()=>needLib()?vLib():hold(),learn:vLearn,toolkit:vToolkit,about:vAbout,'about-library':()=>needLib()?vAboutLib():hold()},OLD={home:'today',days:'sys',problems:'dsa',tracker:'plan',recognise:'toolkit',refresher:'toolkit',templates:'toolkit',drill:'today',language:'me'};
const hold=()=>`<section class="v"><h1>Library</h1>${waits('lib')}</section>`;
const PRE={p:vProblem,h:vPage,c:vConcept,l:r=>needLib()?vItem(lcBy[r]):hold(),f:vList,x:r=>needLib()?vItem(csBy[r]):hold(),k:r=>needLib()?vLike(r):hold()};
const view=()=>{const h=OLD[location.hash.slice(1)]||location.hash.slice(1);return /^[pclxkfh]-/.test(h)||V[h]?h:'today'};
let last='',lastY=0;addEventListener('scroll',()=>{lastY=scrollY},{passive:true});
function draw(keep,y=0){
  const v=view(),same=v===last,here=scrollY,f=document.activeElement?.id;copies.length=0;
  if(!same&&/^[lx]-/.test(v)&&typeof ver!=='undefined')ver=-1;
  $('#view').innerHTML=v[1]==='-'?PRE[v[0]](v.slice(2)):V[v]();linkCE();
  for(const a of $$('#top nav a'))a.toggleAttribute('data-on',a.hash.slice(1)===v||a.hash===back(stepOf[v]));
  if(!same)document.title=(v==='today'?'':($('#view h1')?.textContent||'Page')+' · ')+'Time to prepare';
  if(!same||!keep)scrollTo(0,y);else if(scrollY!==here)scrollTo(0,here);
  if(jumpTo&&!keep){const e=document.getElementById(jumpTo);jumpTo='';e?.scrollIntoView({behavior:'instant'})}
  if(f&&!/^(bk|fw|find)$/.test(f)&&keep)document.getElementById(f)?.focus({preventScroll:true});last=v;room();toc();ahead();
}
/* on wide screens: the headings of a long page, beside the calendar */
function toc(){const v=view(),H=/^[phxl]-/.test(v)?$$('#view .story h2'):[];H.forEach((h,i)=>h.id||=('s'+i));$('#toc').innerHTML=H.length>2?`<p><b>On this page</b></p>${H.map(h=>`<button data-jump="${h.id}">${esc(h.textContent)}</button>`).join('')}`:''}
/* fetch what the next click will probably need */
const idle=f=>(window.requestIdleCallback||(g=>setTimeout(g,400)))(f);
function ahead(){idle(()=>{const v=view(),x=stepOf[v],z=x?STEPS[x.i+1]:nextStep();if(z)warmUp(z.puzzle?'data/s'+by[z.k].st+'.json':'data/b-'+z.part+'.json');if(/^(library|[lxk]-)/.test(v))needLib(()=>aheadLib())})}
document.addEventListener('pointerover',e=>{const a=e.target.closest?.('a[href^="#"]');if(!a)return;const h=a.hash.slice(1);if(h.startsWith('p-')&&by[h.slice(2)])warmUp('data/s'+(by[h.slice(2)].st||0)+'.json');else if(stepOf[h])warmUp('data/b-'+stepOf[h].part+'.json');else if(h==='toolkit')warmUp('data/kit.json');else if(h==='library')needLib();else if(typeof aheadLib!=='undefined')aheadLib(h)});
document.addEventListener('click',async e=>{
  const t=e.target.closest('button,a');if(!t)return;const d=t.dataset;
  if(t.id==='bk')go(-1);else if(t.id==='fw')go(1);else if(t.id==='find')openPal();
  else if(t.closest('#pal')){pal.close();if(t.hash===location.hash)scrollTo(0,0)}
  else if(d.lang){lang=d.lang;ls.set('lang',lang);draw(true)}
  else if(d.choose){lang=d.choose;chosen=true;ls.set('lang',lang);ls.set('chosen',true);draw()}
  else if('retry' in d){failed.clear();draw(true)}
  else if(d.copy){let [c,h]=copies[+d.copy];try{if(h)c+='\n\n'+(await getJ('data/kit.json')).heap;await navigator.clipboard.writeText(c);t.textContent='Copied'}catch{t.textContent='Select and copy by hand'}setTimeout(()=>t.textContent='Copy',1600)}
  else if(typeof libClick!=='undefined')libClick(d);
});
document.addEventListener('keydown',e=>{
  if((e.key==='k'&&(e.metaKey||e.ctrlKey))||(e.key==='/'&&!/^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName))){e.preventDefault();openPal();return}
  if(pal.open){if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();if(!hits.length)return;$('#h'+pick).setAttribute('aria-selected','false');pick=(pick+(e.key==='ArrowDown'?1:-1)+hits.length)%hits.length;const x=$('#h'+pick);x.setAttribute('aria-selected','true');x.scrollIntoView({block:'nearest'});pq.setAttribute('aria-activedescendant','h'+pick)}else if(e.key==='Enter'&&hits.length){e.preventDefault();$('#h'+pick).click()}}
});
pal.addEventListener('click',e=>{if(e.target===pal)pal.close()});
document.addEventListener('input',e=>{if(e.target===pq)find_()});
async function start(){
  side();ticking();
  try{const b=await getJ('data/boot.json');P=b.p;G=b}catch{$('#view').innerHTML='<section class="v"><h1>Time to prepare</h1><p>The problems did not load. Check your connection and reload the page.</p></section>';return}
  P.forEach(p=>{p.st??=0;p.L??='';by[p.s]=ids[p.id]=p});lay();
  moved();draw();addEventListener('hashchange',()=>draw(false,moved()));idle(connect);
}
window.claude?.hot?.ready?window.claude.hot.ready(start):start();
