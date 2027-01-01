/* Time to prepare: core app. The library lives in lib.js and loads when needed. */
const $=(q,r=document)=>r.querySelector(q),$$=(q,r=document)=>[...r.querySelectorAll(q)],esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),tick=t=>esc(t).replace(/`([^`]+)`/g,'<code>$1</code>');
const LN={js:'JavaScript',cpp:'C++',py:'Python'},DN3={E:'Easy',M:'Medium',H:'Hard'};
/* what a mark means. Older versions stored 1, 2 and 3 as "Not yet", "Almost" and "Yes" */
const SN=['Not started','In progress','Needs revision','Covered'];
const ls={get:(k,d)=>{try{return JSON.parse(localStorage.getItem('dsa-'+k))??d}catch{return d}},set:(k,v)=>{try{localStorage.setItem('dsa-'+k,JSON.stringify(v))}catch{}}};
let keepL=null,P=[],G={},by={},ids={},KIT=null,store=null,lang=ls.get('lang','js'),form=ls.get('form','fn'),prog=ls.get('prog',{}),plan=ls.get('plan',null),chosen=ls.get('chosen',false),fastPlan=ls.get('fast',false),plans=ls.get('plans',{}),openG={};
const mine=ls.get('mine',{}),num=n=>n.toLocaleString('en');

/* Dates and times are Indian time, or the time of this device if the reader chose that in the settings.
   A calendar day is text like 2026-12-29. For arithmetic it becomes noon of that day in UTC. */
let tz=ls.get('tz','ist'),isoF,timeF,tzTag='IST',tzName='Indian time';
function setTZ(k){
  tz=k;const timeZone=k==='dev'?undefined:'Asia/Kolkata';
  isoF=new Intl.DateTimeFormat('en-CA',{timeZone,year:'numeric',month:'2-digit',day:'2-digit'});timeF=new Intl.DateTimeFormat('en-US',{timeZone,hour:'numeric',minute:'2-digit',second:'2-digit',hour12:true});
  tzTag=k==='dev'?new Intl.DateTimeFormat('en-US',{timeZoneName:'short'}).formatToParts(new Date()).find(x=>x.type==='timeZoneName')?.value||'':'IST';tzName=k==='dev'?'the time of this device':'Indian time';
}
setTZ(tz);
const today=()=>{const p=Object.fromEntries(isoF.formatToParts(new Date()).map(x=>[x.type,x.value]));return p.year+'-'+p.month+'-'+p.day};
const noon=s=>new Date(s+'T12:00:00Z'),iso=d=>d.toISOString().slice(0,10),add=(d,n)=>{const x=new Date(d);x.setUTCDate(x.getUTCDate()+n);return x},fmt=(d,o)=>d.toLocaleDateString('en-GB',{...o,timeZone:'UTC'}),long=s=>fmt(noon(s),{day:'numeric',month:'long',year:'numeric'});

/* marks: only the reader sets them */
const st=k=>prog[k]?.s||0,cov=k=>st(k)===3,cday=k=>cov(k)?prog[k].c||prog[k].l||prog[k].f||'':'',pat=id=>G.pats.find(p=>p.id===id);

/* loading: small files, each fetched once, only when a page needs it */
const files={},failed=new Set();
const getJ=f=>files[f]??=fetch('/'+f).then(r=>{if(!r.ok)throw 0;return r.json()}).catch(e=>{delete files[f];failed.add(f);throw e});
const got={},need=(f,use)=>{ // returns the data if it is here; otherwise loads it and draws the page again
  if(got[f])return got[f];
  getJ(f).then(x=>{if(!got[f]){got[f]=use?use(x)||x:x;draw(true)}},()=>draw(true));return null;
};
const waits=f=>failed.has(f)?`<p>This part did not load. <button class="tx" data-retry>Try again</button></p>`:'<div class="v" aria-busy="true"><div class="sk" style="height:24px;width:70%"></div><div class="sk" style="height:170px"></div></div>';
const detail=p=>{if(p.bo)return p;need('data/s'+p.st+'.json',x=>{for(const q of P)if(x[q.s])Object.assign(q,x[q.s])});return p.bo?p:null};
const warmUp=f=>getJ(f).catch(()=>{});
const scripts={},script=f=>scripts[f]??=new Promise((ok,no)=>{const e=document.createElement('script');e.src='/'+f;e.onload=ok;e.onerror=()=>{delete scripts[f];e.remove();no()};document.body.append(e)});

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
const langPick=()=>keepL!==null?'<span class="sm"><b>JavaScript only</b></span>':segs('lang',lang,[['js','JS'],['py','Python'],['cpp','C++']],'Language for code');
const showCode=x=>block(x[lang],lang,langPick(),lang!=='js'&&!x.k&&!x.c?wrap(x[lang],lang,x.fn):'');
const step_=(p,k)=>{const c=lang==='js'?p[k==='b'?'cb':'cm']:p[k+lang];return c?block(c,lang,langPick(),lang!=='js'&&!p.k?wrap(c,lang,p.fn):''):''};

/* text: a small part of Markdown, enough for the pages here */
const link_=(t,u)=>`<a href="${u}"${u[0]==='#'?'':' target="_blank" rel="noopener"'}>${t}</a>`;
const md=t=>tick(t).split(/(<code>.*?<\/code>)/).map((x,i)=>i%2?x:x.replace(/\[([^\]]+)\]\((#[\w-]+|https:\/\/[^)\s]+)\)/g,(m,t,u)=>link_(t,u)).replace(/(^|[^*\w])\*([^*\s][^*]*)\*(?!\*)/g,'$1<i>$2</i>')).join('').replace(/\*\*(.+?)\*\*/g,'<b>$1</b>');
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
    else if(l[0]==='|'){
      const rows=[];while(i<L.length&&L[i][0]==='|')rows.push(L[i++].trim().replace(/^\||\|$/g,'').split('|').map(x=>x.trim()));
      const [h,,...b]=rows,bare=!h.some(Boolean);
      out.push(`<div class="tw" tabindex="0" role="region" aria-label="Table"><table${rows[0].length>3?' class="wd"':''}>${bare?'':`<thead><tr>${h.map(x=>x?`<th scope="col">${md(x)}</th>`:'<td></td>').join('')}</tr></thead>`}<tbody>${b.map(r=>`<tr>${r.map((x,j)=>j?`<td>${md(x)}</td>`:`<th scope="row">${md(x)}</th>`).join('')}</tr>`).join('')}</tbody></table></div>`)}
    else if(/^- /.test(l))list(/^- /,ordered?'ol':'ul')
    else if(/^\d+\. /.test(l))list(/^\d+\. /,'ol')
    else{const c=[];while(i<L.length&&L[i].trim()&&!/^(- |\d+\. |#|```|\[\[|\|)/.test(L[i]))c.push(L[i++]);out.push(`<p>${c.map(md).join('<br>')}</p>`)}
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
const CH=[[1,49,128],[11,15,42],[3,424,76],[56,560,253],[20,739,84],[33,875,4],[206,143,25],[104,236,124],[215,23,295],[200,994,127],[207,721,743],[78,39,51],[70,322,300],[62,1143,72],[208,380,146]],KEYCODE=['p217','ttwo','tlongest','p1094','tnextgreater','tfirsttrue','tlinked','p102','ttopk','tbfs','tdsu','tbacktrack','tmemo','tknapsack','theapds','p56','p435','p136','p28'];
let STEPS=[],stepOf={},byKey={},partOf={};
const inStage=i=>P.filter(p=>(p.st||0)===i);
function lay(){
  const pg={};for(const [part,,,pages] of G.book)for(const [id,q,n,k,l,pr] of pages){partOf[id]=part;pg[id]={h:'h-'+id,k:'bk-'+id,q,n,part,id,lld:k,l,pr}}
  G.groups.forEach((gs,i)=>gs.forEach(([,ch],sg)=>{for(const c of ch)STEPS.push({...pg[c],tr:'dsa',g:i,sg});for(const p of inStage(i))if(p.sg===sg)STEPS.push({h:'p-'+p.s,k:p.s,q:p.ask,n:p.t,tr:'dsa',g:i,sg,puzzle:1,d:p.d,pr:p.pr})}));
  G.days.forEach(([,,ids_],i)=>{for(const c of ids_)STEPS.push({...pg[c],tr:'days',g:i})});
  STEPS.forEach((x,i)=>{x.i=i;stepOf[x.h]=x;byKey[x.k]=x});
}
const PRN=['','Core','Useful','Deep dive'],prTag=x=>x.pr?`<span class="p${x.pr}">${PRN[x.pr]}</span>`:'';
const LVN={m:'Mid',s:'Senior',a:'Architect'},tagOf=z=>z.puzzle?DN3[z.d]:z.tr==='dsa'?'Concept':z.id.startsWith('t_')?'Case study':LVN[z.l]||(z.lld?'LLD':'');
/* four areas. The plan still counts AI and FDE as parts of engineering */
const AREAS=[['dsa','DSA','Every core problem, fully explained'],['sys','System design','From the basics to architect level, plus full stack, AWS, security and data'],['ai','AI engineering','Models, retrieval, agents, and twelve interview questions'],['fde','Forward deployed engineer','Discovery, integration and launch with a customer'],['beh','Behavioural','How the round is graded, and seven stories of your own']];
const areaOf=x=>x.tr==='dsa'?'dsa':G.days[x.g][3]===5?'ai':G.days[x.g][3]===6?'fde':G.days[x.g][3]===11?'beh':G.days[x.g][3]===10?'dsa':'sys',AN=Object.fromEntries(AREAS.map(x=>[x[0],x[1]])),inArea=k=>STEPS.filter(x=>areaOf(x)===k);
/* how long a page takes: reading, plus writing the code or trying the design yourself */
const metaOf=x=>G.meta[x.puzzle?x.h:x.id]||[10,'',[],[]],mins=x=>metaOf(x)[0],hm=m=>m<60?m+' min':Math.floor(m/60)+' h'+(m%60?' '+m%60+' min':'');
const group=x=>x.tr==='dsa'?'DSA level '+(x.g+1)+': '+G.stages[x.g][0]:G.tracks[G.days[x.g][3]]+': '+G.days[x.g][0];
const nextStep=t=>STEPS.find(x=>!cov(x.k)&&(!t||areaOf(x)===t));
const MODS=()=>[...G.stages.map(([t,x],i)=>({id:'dsa'+i,tr:'dsa',t:'Level '+(i+1)+': '+t,x,a:STEPS.filter(z=>z.tr==='dsa'&&z.g===i)})),...G.days.map(([t,x,,l],i)=>({id:'m'+i,tr:'days',l,t,x,a:STEPS.filter(z=>z.tr==='days'&&z.g===i)}))];

/* the reader's marks, in rows and on pages. After a change every copy on screen is drawn again */
const data_=(k,kind,n)=>`data-mk="${esc(k)}" data-kind="${kind}"${n?` data-n="${esc(n.n)}" data-h="${esc(n.h)}"`:''}`;
const box_=(k,name,n)=>`<span class="bx" ${data_(k,'box',n)}><input type="checkbox" data-cov${cov(k)?' checked':''} aria-label="Covered: ${esc(name)}"></span>`;
const flag=k=>`<span class="fl" ${data_(k,'flag')}>${[1,2].includes(st(k))?`<span class="s${st(k)}">${SN[st(k)]}</span>`:''}</span>`;
const row_=(k,h,name,sub,tag,n)=>`<div class="it">${box_(k,name,n)}<a href="#${h}"><b>${esc(name)}</b>${sub?`<small>${tick(sub)}</small>`:''}</a><em>${flag(k)}${tag}</em></div>`;
const line=z=>row_(z.k,z.h,z.n,z.q,tagOf(z)+`<small class="min">${z.pr===1?'<b>Core</b> · ':z.pr===3?'Deep dive · ':''}${mins(z)} min</small>`),item=p=>line(byKey[p.s]);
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
  const s=timeF.format(new Date()).toLowerCase()+' '+tzTag;for(const e of $$('[data-time]'))e.textContent=s;
  if(shown&&today()!==shown){month='';side();if(view()==='plan')draw(true)}
}
const ticking=()=>{clock();setTimeout(ticking,1000-Date.now()%1000+5)};
const room=()=>document.documentElement.style.setProperty('--hh',Math.round($('#top').offsetHeight+$('#bar').offsetHeight)+'px');
addEventListener('resize',room);

/* what was opened last, in this browser only. This is not a mark: it says nothing about progress */
let recent=ls.get('recent',[]),resume=null;
const seePage=v=>{if(!/^[phlx]-/.test(v)||!$('#view .story'))return;const k=$('#view [data-kind=panel]')?.dataset.mk;if(!k)return;recent=[{k,h:v,n:$('#view h1').textContent,y:recent.find(x=>x.k===k)?.y||0},...recent.filter(x=>x.k!==k)].slice(0,12);ls.set('recent',recent)};
const leavePage=y=>{const x=recent.find(x=>x.h===last);if(x){x.y=Math.round(y);ls.set('recent',recent)}};
function goOn(){ // the page that was left, or the one after it if it is covered
  for(const x of recent){if(!cov(x.k))return {h:x.h,n:x.n,y:x.y,s:byKey[x.k],again:1};const s=byKey[x.k],z=s&&STEPS.slice(s.i+1).find(z=>z.tr===s.tr&&!cov(z.k));if(z)return {h:z.h,n:z.n,s:z}}
  const z=nextStep();return z&&{h:z.h,n:z.n,s:z};
}

/* views */
const HERO=`<svg viewBox="0 0 520 250" role="img" aria-label="A desk with a clock, books, a laptop and a cup of tea"><circle cx="260" cy="124" r="112" fill="var(--soft)"/><path d="M34 226H486" stroke="var(--half)" stroke-width="6" stroke-linecap="round"/><g transform="translate(-22 0)"><rect x="70" y="204" width="92" height="19" rx="4" fill="var(--clay)"/><rect x="78" y="186" width="80" height="18" rx="4" fill="var(--hot)"/><rect x="72" y="169" width="86" height="17" rx="4" fill="var(--half)"/><path d="M82 213h30M90 195h22M84 177h34" stroke="var(--bg)" stroke-width="3" stroke-linecap="round"/><path d="M112 169c-2-24 4-38 18-46-1 18-4 32-14 46zM108 169c-6-18-16-26-28-28 2 14 10 24 24 28z" fill="#8a8f5c"/></g><g><circle cx="260" cy="118" r="78" fill="var(--bg)" stroke="var(--clay)" stroke-width="9"/><path d="M260 24v12M244 24h32" stroke="var(--clay)" stroke-width="9" stroke-linecap="round"/><path d="M206 190l-12 32M314 190l12 32" stroke="var(--clay)" stroke-width="9" stroke-linecap="round"/><path d="M260 54v9M260 173v9M196 118h9M315 118h9" stroke="var(--half)" stroke-width="5" stroke-linecap="round"/><path class="hand" d="M224 116l28 31 50-58" fill="none" stroke="var(--hot)" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/><path class="sec2" d="M260 118V66" stroke="var(--clay)" stroke-width="2.5" stroke-linecap="round" opacity=".55"/></g><g><rect x="352" y="158" width="88" height="58" rx="7" fill="var(--ink)"/><rect x="359" y="165" width="74" height="44" rx="3" fill="var(--bg)"/><path d="M366 176h22M372 185h34M372 194h20" stroke="var(--clay)" stroke-width="3.5" stroke-linecap="round"/><path d="M396 176h14M398 194h24" stroke="var(--hot)" stroke-width="3.5" stroke-linecap="round"/><path d="M340 219h112" stroke="var(--ink)" stroke-width="8" stroke-linecap="round"/></g><g transform="translate(-26 4)"><path d="M174 196h26v18a8 8 0 01-8 8h-10a8 8 0 01-8-8z" fill="var(--hot)"/><path d="M200 201h5a6 6 0 010 13h-5" fill="none" stroke="var(--hot)" stroke-width="4"/><path class="steam" d="M182 188c-4-6 4-8 0-15M192 188c-4-6 4-8 0-15" fill="none" stroke="var(--half)" stroke-width="3" stroke-linecap="round"/></g></svg>`;
const weekStrip=()=>{const {day,week}=totals(),n=s=>Object.keys(prog).filter(k=>st(k)===s&&nameOf(k)).length;return `<p>You covered <b>${day}</b> today and <b>${week}</b> this week. ${n(2)?`<b>${n(2)}</b> ${n(2)===1?'page needs':'pages need'} revision.`:'Nothing is waiting for revision.'}</p>`};
function vToday(){
  const g=goOn(),began=recent.length||Object.keys(prog).length;
  return `<section class="home"><div class="hh"><div><h1>Time to prepare</h1><p class="lead">${began?'Welcome back.':'For mid-level, senior and staff engineering interviews.'}</p></div><div class="hero">${HERO}</div></div>
  ${g?`<a class="go" href="#${g.h}"${g.again?` data-resume="${g.y||0}"`:''}><small>${g.again?'Continue where you left off':began?'Next for you':'Begin here'}</small><b>${esc(g.n)}</b><span>${g.s?`${esc(group(g.s))} · ${mins(g.s)} min`:'Library'}</span></a>`:'<p class="go">You have covered everything here.</p>'}
  <nav class="tiles" aria-label="Areas">${[...AREAS.map(([k,t])=>{const a=inArea(k).map(z=>z.k);return [k,k==='fde'?'Forward deployed':t,`${a.filter(cov).length} of ${a.length} covered`]}),['practice','Practice','SQL, drills, mocks']].map(([k,t,x])=>`<a class="area" href="#${k}"><b>${t}</b><small>${x}</small></a>`).join('')}</nav>
  <div class="hf">${weekStrip()}<p class="row"><a class="tx" href="#paths">Choose a goal path</a><a class="tx" href="#all">Find a page</a><a class="tx" href="#library">Library</a><a class="tx" href="#me">Settings</a><a class="tx" href="#quality">How it is checked</a></p></div></section>`;
}
const jumps=()=>'';
const module=(m,lvl='h2')=>`<section class="mod" id="m-${m.id}"><div class="mh"><${lvl}>${esc(m.t)}</${lvl}>${meter('mod-'+m.id,m.a.map(z=>z.k))}</div>${m.x?`<p class="mute">${esc(m.x)}</p>`:''}${m.tr==='dsa'&&G.groups[+m.id.slice(3)].length>1?G.groups[+m.id.slice(3)].map(([t],i)=>`<h3 class="gr">${esc(t)}</h3><div>${m.a.filter(z=>z.sg===i).map(line).join('')}</div>`).join(''):`<div>${m.a.map(line).join('')}</div>`}</section>`;
function vDsa(only){
  if(only>=0){const m=MODS().find(x=>x.id==='dsa'+only);return `<section class="v"><p class="mute"><a href="#practice">Practice</a></p><h1>${esc(G.stages[only][0])}</h1><p class="lead">${esc(G.stages[only][1])} The tests run here, in your browser.</p></section>${module(m)}`}
  const M=MODS().filter(m=>m.tr==='dsa'||m.a.length&&areaOf(m.a[0])==='dsa');
  return `<section class="v"><h1>DSA</h1><p class="lead">${P.length} problems and the concepts behind them, from easy to hard, in groups by pattern. Read the concept first, then go down the list. <b>Core</b> is what is asked most. Leave “Deep dive” for the end.</p>${toFilter('dsa')}${jumps(M.map(m=>[m.id,m.t]))}</section>${M.map(m=>module(m)).join('')}
  <section class="v"><h2>More to practise</h2><ul class="txt"><li><a href="#library">Library</a>: all other LeetCode problems by level, and the whole CSES set. These are short references with the idea and the code, not full lessons.</li><li><a href="#toolkit">Toolkit</a>: which pattern fits which question, code templates and syntax.</li><li><a href="#learn">Data structures and algorithms at a glance</a></li></ul></section>`;
}
const LEAD={sys:'In order, from the basics to architect questions. After the architect level come full stack, AWS, security and data engineering. Every page explains its topic from the start and ends with interview questions and full answers.',ai:'From tokens to agents in production. The module “AI system design questions” answers twelve typical interview questions, and one small example goes through a whole RAG system.',fde:'How to find the real problem at a customer, connect to their systems, and launch. With a sample brief, an integration map and a pilot agreement.',beh:'Technical rounds decide whether you can do the work. This one decides at which level, and whether they want to work with you. Read these five pages, then practise with the <a href="#r-beh">fifteen questions</a> and the <a href="#i-behavioural">mock interview</a>.'};
const toFilter=k=>`<p><button class="tx" data-tofilter="${k}">Filter these pages by topic, level or progress</button></p>`;
function vArea(k){
  const M=MODS().filter(m=>m.tr==='days'&&areaOf(m.a[0])===k),T=[...new Set(M.map(m=>m.l))];
  return `<section class="v"><h1>${AN[k]}</h1><p class="lead">${LEAD[k]}</p>${toFilter(k)}${M.length>1?jumps(M.map(m=>[m.id,m.t])):''}</section>${T.map(l=>`<section class="trk">${T.length>1?`<h2 class="tk">${l<4?'Level '+(l+1)+': ':''}${esc(G.tracks[l])}</h2>`:''}${M.filter(m=>m.l===l).map(m=>module(m,T.length>1?'h3':'h2')).join('')}</section>`).join('')}`;
}

/* the tracker: what is covered, on which day, and a plan for the rest */
const units=tr=>tr==='dsa'?G.stages.map(([t],i)=>[i,'Level '+(i+1)+': '+t]):G.tracks.map((t,i)=>[i,t]),unitOf=x=>x.tr==='dsa'?x.g:G.days[x.g][3];
const myPlan=tr=>plans[tr]||{lv:tr==='dsa'?[0,1,2,3]:[0,1],n:tr==='dsa'?3:2,per:'day',on:false},inPlan=(tr,p=myPlan(tr))=>STEPS.filter(x=>x.tr===tr&&p.lv.includes(unitOf(x)));
const keepPlan=(tr,c)=>{plans={...plans,[tr]:{...myPlan(tr),start:today(),...plans[tr],...c,on:true}};ls.set('plans',plans);pushCfg();draw(true)};
const TN={dsa:'DSA',days:'System design, AI, FDE and behavioural'};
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
/* a week measured in time and not in pages */
const budget=()=>plans.week?.h??5,saved=()=>store?'Your progress is saved in your private storage and in this browser.':'Your progress is saved <b>only in this browser, on this device</b>. It does not appear on your other devices, and it is gone if you delete the data of this website.';
function weekPlan(){
  const h=budget(),{mon}=totals(),done=STEPS.filter(x=>cday(x.k)>=mon).reduce((s,x)=>s+mins(x),0),room_=h*60-done,L=[];let sum=0;
  const rev=STEPS.filter(x=>st(x.k)===2),q=['dsa','days'].map(tr=>inPlan(tr).filter(x=>!cov(x.k)&&st(x.k)!==2));
  const put=x=>{if(sum+mins(x)>room_)return false;L.push(x);sum+=mins(x);return true};
  for(const x of rev)if(L.length<8)put(x);
  for(let i=0,miss=0;miss<2&&L.length<40;i++){const x=q[i%2][0];if(x&&put(x)){q[i%2].shift();miss=0}else miss++}
  return `<section class="v" id="t-week"><h2>This week, by time</h2><div class="row"><span class="num"><button class="btn sq" data-hours="-1" aria-label="One hour less"${h<2?' disabled':''}>−</button><output aria-live="polite">${h} h</output><button class="btn sq" data-hours="1" aria-label="One hour more"${h>39?' disabled':''}>+</button></span><p>a week. ${done?`You have covered pages for about <b>${hm(done)}</b> since Monday.`:'Nothing is covered yet since Monday.'}</p></div>
  <p class="mute sm">First what needs revision, then the next pages from your two plans below, in turn. The times are estimates: slow reading, plus time to write the code or to try a design question yourself.</p>
  ${L.length?`<p>These fit in: about <b>${hm(sum)}</b>.</p><div>${L.map(line).join('')}</div>`:`<p>${room_<5?'Your time for this week is used up. Well done.':'Nothing in your plans fits into the time that is left. Choose more hours, or add a part to a plan below.'}</p>`}</section>`;
}
function vTracker(){
  const K=Object.keys(prog).filter(k=>!k.startsWith('warm-')&&nameOf(k)),of=s=>K.filter(k=>st(k)===s),{day,week}=totals(),M=MODS(),D={};
  for(const k of of(3)){const d=cday(k);if(d)(D[d]??=[]).push(k)}
  const inMonth=Object.keys(D).filter(d=>d.startsWith(month)).sort().reverse(),blk=(t,a,none)=>`<section class="v"><h2>${t}</h2>${a.length?`<div>${a.map(rowOf).join('')}</div>`:`<p class="mute">${none}</p>`}</section>`;
  const last_=recent.filter(x=>nameOf(x.k)||x.h).slice(0,5);
  return `<section class="v"><h1>Tracker</h1><p class="lead">Nothing here is automatic. Something counts as covered only when you tick it, in a list or on its page.</p><p class="mute sm" id="t-saved">${saved()}</p></section>
  ${blk('Needs revision',of(2),'Nothing is waiting for revision. If you are unsure about a page, mark it “Needs revision”, and it will appear here.')}${vDue()}
  <section class="v"><h2>Opened last</h2>${last_.length?`<div>${last_.map(x=>byKey[x.k]?line(byKey[x.k]):row_(x.k,x.h,x.n,'','Library',{n:x.n,h:x.h})).join('')}</div>`:'<p class="mute">Pages that you open appear here.</p>'}</section>
  ${of(1).length?blk('In progress',of(1),''):''}${weekPlan()}
  <section class="v"><h2>So far</h2><div class="stats"><div><b>${day}</b><span>covered today</span></div><div><b>${week}</b><span>covered this week</span></div><div><b>${of(1).length}</b><span>in progress</span></div><div><b>${of(2).length}</b><span>to revise</span></div></div>
  <div class="tot">${AREAS.map(([k,t])=>`<p><b>${t}</b></p>${meter('all-'+k,inArea(k).map(x=>x.k),1)}`).join('')}</div></section>
  <section class="v" id="t-cal"><h2>Calendar</h2><p class="mute">The small number is how many you covered on that day, in ${tzName}.</p>${calendar(month||=today().slice(0,7))}
  <h3>Covered in ${fmt(noon(month+'-01'),{month:'long',year:'numeric'})}</h3>${inMonth.length?`<ul class="txt">${inMonth.map(d=>`<li><b>${fmt(noon(d),{weekday:'short',day:'numeric',month:'long'})}</b>: ${D[d].map(k=>{const [n,h]=nameOf(k);return `<a href="#${h}">${esc(n)}</a>`}).join(', ')}</li>`).join('')}</ul>`:'<p class="mute">Nothing is marked in this month.</p>'}</section>
  ${planOf('dsa')}${planOf('days')}
  <section class="v"><h2>Progress by part</h2>${AREAS.map(([k,t])=>`<h3>${t}</h3><div class="bars">${M.filter(m=>m.a.length&&areaOf(m.a[0])===k).map(m=>`<div><button data-goto="${m.id}">${esc(m.t)}</button>${meter('bar-'+m.id,m.a.map(z=>z.k),1)}</div>`).join('')}</div>`).join('')}</section>`;
}
/* spaced review: a suggestion only. A page stays covered until the reader says otherwise */
const GAP=[3,10,30,90],since=d=>d?Math.round((Date.parse(today())-Date.parse(d))/864e5):0,due=()=>Object.keys(prog).filter(k=>cov(k)&&!k.startsWith('warm-')&&nameOf(k)).map(k=>[k,since(prog[k].rd||cday(k))-GAP[Math.min(prog[k].r||0,3)]]).filter(x=>x[1]>=0).sort((a,b)=>b[1]-a[1]).map(x=>x[0]);
function vDue(){const L=due();return `<section class="v" id="t-due"><h2>Do you still know it?</h2><p class="mute sm">Covered pages come back here after 3, 10, 30 and 90 days, because recalling something later is what makes it stay. Say the answer to the page's question aloud, then choose. This is only a suggestion and does not change what you have covered.</p>${L.length?`<div>${L.slice(0,8).map(k=>`${rowOf(k)}<p class="row"><button class="tx" data-know="${esc(k)}">I still know it</button><button class="tx" data-forgot="${esc(k)}">Needs revision</button></p>`).join('')}</div>${L.length>8?`<p class="mute sm">And ${L.length-8} more.</p>`:''}`:'<p class="mute">Nothing is due. The first pages come back three days after you covered them.</p>'}</section>`}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if('know' in d){save(d.know,{r:(prog[d.know]?.r||0)+1,rd:today()});draw(true)}
  else if('forgot' in d){save(d.forgot,{r:0,rd:''});mark(d.forgot,2)}
  else if('qa' in d){const L=$$('#view .qa'),o=L.some(x=>!x.open);L.forEach(x=>x.open=o);b.textContent=o?'Close all answers':'Open all answers'}});
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset,h=b.closest('[data-mk]');
  if('set' in d&&h){mark(h.dataset.mk,+d.set,h.dataset.h?{n:h.dataset.n,h:h.dataset.h}:{});return}
  if(d.month){const f=d.month,inV=b.closest('#view'),x=noon((month||today().slice(0,7))+'-15');x.setUTCMonth(x.getUTCMonth()+ +f);month=iso(x).slice(0,7);side();if(view()==='plan')draw(true);$(`${inV?'#view':'#sidecal'} [data-month="${f}"]`)?.focus({preventScroll:true});return}
  if(d.goto){jumpTo='m-'+d.goto;visit(back(MODS().find(m=>m.id===d.goto).a[0]).slice(1));return}
  if(d.hours){plans={...plans,week:{h:Math.min(40,Math.max(1,budget()+ +d.hours))}};ls.set('plans',plans);pushCfg();draw(true);$(`[data-hours="${d.hours}"]`)?.focus({preventScroll:true});return}
  if(!d.of)return;const tr=d.of,p=myPlan(tr);
  if('lv' in d){const i=+d.lv;keepPlan(tr,{lv:p.lv.includes(i)?p.lv.filter(x=>x!==i):[...p.lv,i].sort((a,b)=>a-b)});$(`[data-of="${tr}"][data-lv="${i}"]`)?.focus({preventScroll:true})}
  else if(d.pn){keepPlan(tr,{n:Math.min(p.per==='day'?20:140,Math.max(1,p.n+ +d.pn))});$(`[data-of="${tr}"][data-pn="${d.pn}"]`)?.focus({preventScroll:true})}
  else if(d.per){keepPlan(tr,{per:d.per,n:d.per==='week'&&p.per==='day'?p.n*7:d.per==='day'&&p.per==='week'?Math.max(1,Math.round(p.n/7)):p.n});$(`[data-of="${tr}"][data-per="${d.per}"]`)?.focus({preventScroll:true})}
  else if(d.weeks){const L=inPlan(tr).filter(x=>!cov(x.k)).length,w=+d.weeks,n=L/(w*7);keepPlan(tr,n<1?{per:'week',n:Math.max(1,Math.ceil(L/w))}:{per:'day',n:Math.ceil(n)});$(`[data-of="${tr}"][data-weeks="${w}"]`)?.focus({preventScroll:true})}});
let jumpTo='';

/* everything at a glance. The filters stay when you come back from a page */
const NOF={q:'',ar:'',tp:'',im:'',lv:'',pr:''},IMS=[['1','Core'],['2','Useful'],['3','Deep dive']],LVS=[['c','Concept'],['E','Easy'],['M','Medium'],['H','Hard'],['m','Mid'],['s','Senior'],['a','Architect'],['t','Case study']],PRS=[['0','Not started'],['1','In progress'],['2','Needs revision'],['3','Covered'],['n','Not covered yet']];
let seen_={...NOF};try{seen_={...NOF,...JSON.parse(sessionStorage.getItem('dsa-f')||'{}')}}catch{}
const keepF=()=>{try{sessionStorage.setItem('dsa-f',JSON.stringify(seen_))}catch{}};
const levelOf=x=>x.puzzle?x.d:x.tr!=='dsa'&&x.id.startsWith('t_')?'t':x.l||(x.lld?'m':'c'),modOf=x=>x.tr==='dsa'?'dsa'+x.g:'m'+x.g;
const hit_=x=>{const {ar,tp,lv,pr,im}=seen_,q=seen_.q.trim().toLowerCase();if(ar&&areaOf(x)!==ar||im&&x.pr!==+im||tp&&modOf(x)!==tp||lv&&levelOf(x)!==lv||pr&&(pr==='n'?cov(x.k):st(x.k)!==+pr))return false;return !q||(x.n+' '+x.q+' '+(x.puzzle?(by[x.k].g||[]).join(' '):(got['data/asks.json']?.[x.id]||[]).join(' '))).toLowerCase().includes(q)};
const modName=m=>m.tr==='dsa'?'DSA level '+m.t.slice(6):m.t,isFree=()=>Object.values(seen_).every(x=>!x);
function allRows(){
  const M=MODS().map(m=>({...m,t:modName(m),b:m.a.filter(hit_)})),n=M.reduce((s,m)=>s+m.b.length,0),t=M.reduce((s,m)=>s+m.b.reduce((s,x)=>s+mins(x),0),0);
  return `<p class="row" role="status"><span class="mute">${isFree()?`${n} pages`:`${n===1?'1 page fits':n+' pages fit'}, about ${hm(t)}`}</span>${isFree()?'':'<button class="tx" data-clearf>Clear the filters</button>'}</p>${M.filter(m=>m.b.length).map(m=>module({...m,a:m.b,x:''})).join('')||'<p>Nothing fits. Remove a filter or try a shorter word.</p>'}`;
}
function filters(){
  const pick=(k,t,o)=>`<label><span>${t}</span><select data-f="${k}" id="f-${k}">${[['','All'],...o].map(([v,x])=>`<option value="${v}"${seen_[k]===v?' selected':''}>${esc(x)}</option>`).join('')}</select></label>`,M=MODS().filter(m=>m.a.length&&(!seen_.ar||areaOf(m.a[0])===seen_.ar));
  return pick('ar','Area',AREAS.map(x=>[x[0],x[1]]))+pick('tp','Topic',M.map(m=>[m.id,modName(m)]))+pick('im','Importance',IMS)+pick('lv','Level',LVS)+pick('pr','Progress',PRS);
}
function vAll(){
  need('data/asks.json');
  return `<section class="v"><h1>Everything at a glance</h1><p class="lead">Every page here is a <b>full lesson</b>: explained from the start, with examples and questions. The <a href="#library">library</a> has thousands more problems as short <b>references</b>, with the idea and the code only.</p><input type="search" id="af" value="${esc(seen_.q)}" placeholder="Search: graph, Kafka, RAG, Netflix…" aria-label="Search in all pages" autocomplete="off" spellcheck="false"><div class="flt" id="flt">${filters()}</div></section><div id="ar">${allRows()}</div>`;
}
/* settings, and starting again */
let ask_='',undo_=null,pt='dsa';
const codes=()=>Object.keys(mine).length,doneN=()=>Object.values(prog).filter(x=>x.s).length;
function vMe(){
  const R=[['prog','Reset progress',doneN()?`${doneN()} marks are removed${store?', on all your devices':''}.`:'Nothing is marked yet.',doneN()],['code','Clear my code',codes()?`Your own code for ${codes()} ${codes()===1?'problem':'problems'} is removed from this browser.`:'You have not written any code here yet.',codes()],['set','Reset settings','Language, time zone, plans and filters go back to how they were.',1],['all','Reset everything','Progress, code and settings. As on the first day.',1]];
  return `<section class="v"><h1>Settings</h1><div class="q"><h3>Language for code</h3><div class="chs" role="group" aria-label="Language">${['js','py','cpp'].map(k=>`<button data-lang="${k}" aria-pressed="${lang===k}">${LN[k]}</button>`).join('')}</div></div><div class="q"><h3>Dates and times</h3><div class="chs" role="group" aria-label="Dates and times">${[['ist','Indian time'],['dev','This device']].map(([k,t])=>`<button data-tz="${k}" aria-pressed="${tz===k}">${t}</button>`).join('')}</div><p class="mute sm">This also decides when a new day begins in the tracker.</p></div></section>
  <section class="v"><h2>Where your progress is</h2><p>${saved()}</p></section>
  <section class="v"><h2>What the marks mean</h2><p>There are three: <b>In progress</b>, <b>Needs revision</b> and <b>Covered</b>. Only Covered counts in the tracker. Marks from the earlier version were kept: “Not yet” is now In progress, “Almost” is Needs revision, and “Yes” is Covered.</p></section>
  <section class="v"><h2>Start again</h2>${undo_?`<div class="meet" role="status"><p>${undo_.t}</p><button class="tx" data-undo>Undo</button></div>`:''}${R.map(([k,t,x,on])=>`<div class="rs"><div><b>${t}</b><p class="mute">${x}</p></div>${ask_===k?`<div class="row"><button class="btn" data-wipe="${k}">Yes, reset</button><button class="tx" data-ask="">Keep</button></div>`:`<button class="tx" data-ask="${k}"${on?'':' disabled'}>${k==='code'?'Clear':'Reset'}</button>`}</div>`).join('')}</section>`;
}
function wipe(k){
  const P0=k==='prog'||k==='all',C0=k==='code'||k==='all',S0=k==='set'||k==='all';
  undo_={t:{prog:'Your progress is reset.',code:'Your code is cleared.',set:'Your settings are reset.',all:'Everything is reset.'}[k],prog:P0&&{...prog},mine:C0&&{...mine},recent:P0&&recent,set:S0&&{tz,lang,form,plan,plans,fastPlan,chosen,path:ls.get('path','path')}};
  if(P0){const ids_=Object.keys(prog),col=store;recent=[];ls.set('recent',recent);prog={};wiped=Date.now();ls.set('prog',prog);ls.set('wiped',wiped)
    ;if(col)Promise.all(Object.values(queue)).then(()=>sweep(ids_,col))}
  if(C0){for(const x in mine)delete mine[x];ls.set('mine',mine)}
  if(S0){lang='js';form='fn';plan=null;plans={};pt='dsa';fastPlan=false;chosen=false;openG={};seen_={...NOF};keepF();setTZ('ist');ls.set('tz','ist');side();clock();for(const [a,b] of [['lang','js'],['form','fn'],['plan',null],['plans',{}],['pt','dsa'],['fast',false],['chosen',false],['path','path']])ls.set(a,b);if(typeof B!=='undefined')B.o='path'}
  if(P0||S0)pushCfg();ask_='';draw(true);
}
function undoWipe(){
  const u=undo_;undo_=null;if(!u)return;
  if(u.prog){for(const k in u.prog)if(!prog[k]){prog[k]={...u.prog[k],t:Date.now()};push(k,prog[k])}ls.set('prog',prog)}
  if(u.mine){for(const k in u.mine)mine[k]??=u.mine[k];ls.set('mine',mine)}
  if(u.recent){recent=u.recent;ls.set('recent',recent)}
  if(u.set){setTZ(u.set.tz);ls.set('tz',tz);side();clock();({lang,form,plan,plans,fastPlan,chosen}=u.set);for(const [a,b] of [['lang',lang],['form',form],['plan',plan],['plans',plans],['fast',fastPlan],['chosen',chosen],['path',u.set.path]])ls.set(a,b);if(typeof B!=='undefined')B.o=u.set.path;pushCfg()}
  draw(true);
}
document.addEventListener('input',e=>{if(e.target.id!=='af')return;seen_.q=e.target.value;keepF();$('#ar').innerHTML=allRows()});
document.addEventListener('change',e=>{const k=e.target.dataset?.f;if(!k)return;seen_[k]=e.target.value;if(k==='ar')seen_.tp='';keepF();$('#flt').innerHTML=filters();$('#ar').innerHTML=allRows();$('#f-'+k).focus({preventScroll:true})});
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if('jump' in d){const e=document.getElementById('m-'+d.jump)||document.getElementById(d.jump);b.closest('details')?.removeAttribute('open');e?.scrollIntoView({behavior:'instant'});land(e?.matches('h1,h2,h3')?e:e&&$('h1,h2,h3',e))}
  else if('clearf' in d){seen_={...NOF};keepF();draw(true);$('#af')?.focus({preventScroll:true})}
  else if('tofilter' in d){seen_={...NOF,ar:d.tofilter};keepF();visit('all')}
  else if('tz' in d){setTZ(d.tz);ls.set('tz',tz);month='';side();clock();draw(true);$(`[data-tz="${tz}"]`)?.focus({preventScroll:true})}
  else if('ask' in d){ask_=d.ask;draw(true)}else if('wipe' in d)wipe(d.wipe);else if('undo' in d)undoWipe()});

/* the frame every page shares */
const split=x=>{const i=x.indexOf(' · ');return i<0?[x,'']:[x.slice(0,i),x.slice(i+3)]};
const cost=x=>{if(!x)return '';const [a,b]=split(x),o=/^O|^about|^almost/i.test(a);return `<p class="cost">${o?'Time '+esc(a):esc(a)}${b?`, memory ${esc(b)}`:''}</p>`};
const lost=(t,h,n)=>`<section class="v"><h1>${t} not found</h1><p><a href="${h}">${n}</a></p></section>`;
const sec=(t,h)=>h?`<section class="txt"><h2>${t}</h2>${h}</section>`:'';
/* what a page is for, what to know first, and where to go from it */
const pageLink=i=>{const x=stepOf['h-'+i];return `<a href="#${x.h}">${esc(x.n)}</a>`};
const goal=x=>{if(!x)return '';const [m,o,pre]=metaOf(x),g=x.puzzle?by[x.k].w:o;return `<div class="goal"><p><b>${x.puzzle?'What you learn':'After this page you can answer'}:</b> ${tick(g)}</p>${pre.length?`<p><b>Read first:</b> ${pre.map(pageLink).join(', ')}</p>`:''}<p class="mute sm">About ${hm(m)}${x.puzzle?', with writing the code yourself':''}.</p></div>`};
const related=x=>{const L=x&&metaOf(x)[3]||[];return L.length?`<section class="txt"><h2>Related pages</h2><ul>${L.map(i=>`<li>${pageLink(i)}: ${tick(metaOf(stepOf['h-'+i])[1])}</li>`).join('')}</ul></section>`:''};
const frame=o=>`<article class="story"><header class="v">${o.where?`<p class="mute">${o.whereH?`<a href="${o.whereH}">${esc(o.where)}</a>`:esc(o.where)}</p>`:''}<h1>${esc(o.t)}</h1>${o.tags||''}${goal(o.x)}${panel(o.key,o.t,o.n)}</header>${o.body}${related(o.x)}<footer class="v"><p class="mute sm"><a href="https://github.com/chiraag-kakar/timetoprepare/issues/new?title=${encodeURIComponent('Mistake on: '+o.t)}" target="_blank" rel="noopener">Report a mistake on this page</a> · <a href="#quality">How this site is checked</a></p>${panel(o.key,o.t,o.n)}<nav class="pn" aria-label="Neighbouring pages">${o.prev?`<a href="#${o.prev[0]}"><small>Before</small>${esc(o.prev[1])}</a>`:'<span></span>'}${o.next?`<a href="#${o.next[0]}"><small>Next</small>${esc(o.next[1])}</a>`:''}</nav></footer></article>`;
const nb=(x,d)=>{const y=x&&STEPS[x.i+d];return y&&y.tr===x.tr?[y.h,y.n]:null},back=x=>x&&'#'+areaOf(x);

/* interview questions: first answer yourself, then open the answer */
const quiz=(t,slot)=>{const at=t.indexOf('\n## Interview questions\n');if(at<0)return text(t,slot);
  const rest=t.slice(at+1).split('\n').slice(1).join('\n'),cut_=rest.search(/^## /m),qs=cut_<0?rest:rest.slice(0,cut_),tail=cut_<0?'':rest.slice(cut_),L=qs.split(/\n(?=\*\*[^*\n]+\*\*)/).map(x=>x.trim()).filter(Boolean),one=x=>{const m=x.match(/^\*\*([^*\n]+)\*\*\s*([\s\S]*)$/);return m&&m[2]?`<details class="qa"><summary><b>${md(m[1])}</b></summary>${text(m[2],slot)}</details>`:text(x,slot)};
  return text(t.slice(0,at),slot)+`<h2>Interview questions</h2><p class="mute">Answer aloud first, in two or three sentences. Then open the answer and compare. <button class="tx" data-qa>Open all answers</button></p>${L.map(one).join('')}`+(tail?text(tail,slot):'')};
/* one page of the book */
const CPP='#include <bits/stdc++.h>\nusing namespace std;\n\n';
function vPage(id){
  const x=stepOf['h-'+id];if(!x)return lost('Page','#today','Back to the start');
  const f='data/b-'+x.part+'.json',b=need(f)?.[id];let body;
  if(!b)body=waits(f);
  else{
    const z=x.lld?need('data/z-'+id+'.json'):null;
    const slot={code:()=>x.lld?z?block(z[lang][1],lang,langPick(),lang==='cpp'?CPP+z[lang][1]:'')+`<h3>What it prints</h3><pre tabindex="0">${esc(z.out)}</pre>`:waits('data/z-'+id+'.json'):b.c?`<pre tabindex="0">${esc(b.c)}</pre>`:'',
      diagram:()=>b.box?diagram(b.box,b.arrow):'',classes:()=>b.cls?diagram(b.cls,b.rel,1):'',
      api:()=>(b.api?`<h3>The interface</h3><pre class="wr">${b.api.map(esc).join('\n')}</pre>`:'')+(b.schema?`<h3>Data tables</h3><pre class="wr">${b.schema.map(esc).join('\n')}</pre>`:''),
      levels:()=>`<h2>What is expected at each level</h2>${[['Mid',b.lm],['Senior',b.ls],['Architect',b.la]].map(([t,y])=>`<p><b>${t}.</b> ${md(y)}</p>`).join('')}`,
      key:()=>{const kc=KEYCODE[b.ch],isT=kc[0]==='t',q=ids[+kc.slice(1)],src=isT?kit():detail(q),t=src&&(isT?src.tpl.find(y=>y.k===kc.slice(1)):src);return t?(isT?`<p>${tick(t.note)}</p>`:`<p>This is the full solution of <a href="#p-${q.s}">${esc(q.t)}</a>.</p>`)+showCode(t):waits(isT?'data/kit.json':'data/s'+q.st+'.json')}};
    body=`<div class="txt">${quiz(b.md,slot)}${b.src?`<p class="mute">Read the original: ${b.src.map(([t,u,y])=>`<a href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a>${y?` (${esc(y)})`:''}`).join(', ')}.${id.startsWith('t_')?' Numbers and technologies are as described in these sources at the time. Sources without a year may have changed since.':''}${b.ck?` The main facts on this page were checked against published sources on ${fmt(noon(b.ck),{day:'numeric',month:'long',year:'numeric'})}.`:''}</p>`:''}</div>`;
  }
  const g=(b?.g||[]),tags=x.l||g.length?`<p class="tags">${prTag(x)}${x.l?`<span class="d${{m:'E',s:'M',a:'H'}[x.l]}">${LVN[x.l]}</span>`:''}${g.map(t=>`<span>${esc(t)}</span>`).join('')}</p>`:'';
  return frame({x,where:group(x),whereH:back(x),t:x.n,key:x.k,tags,body,prev:nb(x,-1),next:nb(x,1)});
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
      +(T.L?sec('The limit that decides',text(T.L)):'')
      +sec('Start simple: brute force',cost(p.br[0])+text(T.B)+step_(p,'b'))
      +(p.be&&T.M?sec('A better way',cost(p.be[0])+text(T.M)+step_(p,'m')):'')
      +sec('The best way: the key idea',cost(p.bo[0])+text(T.I))
      +sec('The solution, step by step',text(T.S,{},true))
      +sec(`The full code in ${LN[lang]}`,showCode(p))
      +sec('Walk through an example',text(T.W,{},true))
      +sec('Why it works, and what it costs',text(T.P))
      +(T.V?sec('What stays true at every step',text(T.V)):'')
      +sec('Common mistakes',text(T.T))
      +(T.F?sec('An input that breaks a tempting shortcut',text(T.F)):'')
      +(T.C?sec('Compare it with its neighbours',text(T.C)):'')
      +(T.N?sec('What the interviewer asks next',text(T.N)):'')
      +`<section class="txt meet"><h2>Remember this</h2>${text(T.R)}</section>`
      +(p.v?.length?sec('Similar problems to practise',`<ul>${p.v.map(v=>`<li><a href="${by[v[0]]?'#p-'+v[0]:`https://leetcode.com/problems/${v[0]}/`}"${by[v[0]]?'':' target="_blank" rel="noopener"'}>${esc(v[2])}</a>${DN3[v[3]]?` (${DN3[v[3]].toLowerCase()})`:''}. ${tick(v[4])}</li>`).join('')}</ul>`):'')
      +`<section class="v lab" id="try"><h2>Now write it yourself</h2><p>Close your eyes, say the steps, then write the code from memory. ${e.tests.length} tests check it.</p><div class="row jh">${langPick()}<p class="sm" id="jcan">${lang==='cpp'?'<b>C++ does not run on this page.</b> “Run the tests” opens Compiler Explorer, a free online compiler, with the tests added. Your code is sent there.':`<b>${LN[lang]} runs right here</b>, in your browser. Nothing is sent anywhere.`}</p></div><textarea id="jd" aria-describedby="jcan" spellcheck="false" autocapitalize="off" autocorrect="off" aria-label="Your code" rows="${Math.max(9,lines(code)+2)}">${esc(code)}</textarea><div class="row">${lang==='cpp'?'<a class="btn" id="ce" target="_blank" rel="noopener" href="https://godbolt.org">Run the tests</a><button class="tx" data-cppcopy>Copy with tests</button>':'<button class="btn" data-judge>Run the tests</button>'}<button class="tx" data-jreset>Start over</button></div><p id="js" class="vh" role="status"></p><div id="jo"></div><p class="mute sm"><a href="https://leetcode.com/problems/${p.s}/" target="_blank" rel="noopener">The original on LeetCode</a></p></section>`;
  }
  return frame({x,where:x&&group(x),whereH:back(x),t:p.t,key:s,tags:`<p class="tags">${prTag(p)}<span class="d${p.d}">${DN3[p.d]}</span>${(p.g||[]).map(t=>`<span>${esc(t)}</span>`).join('')}</p>`,body,prev:nb(x,-1),next:nb(x,1)});
}
const spec=p=>got['data/t'+p.st+'.json']?.[p.s];
/* one large input after the normal tests: is it still right, and fast enough? */
async function speed_(p,code,e,heap,o){
  let d;try{d=await getJ('data/speed.json')}catch{return null}const g=d.s[p.s],py=lang==='py',n=g&&(py?g.m:g.n),js=detail(p)?.js;if(!n||!js)return null;
  if(o.isConnected)o.innerHTML='<p class="mute">The answers are right. Now one large input…</p>';
  const B=await big(js,e,heap,d.help,py&&g.gp?{...g,g:g.gp}:g,n);if(!B||!o.isConnected)return null;
  const lim=py?6000:3000,few=R=>`Right, but it read about ${Number(R.many.toPrecision(2)).toLocaleString('en')} values. The list is sorted, so about ${Math.ceil(Math.log2(n))*2} reads are enough. How can each step rule out half?`,R=await judge(lang,code,B,heap,()=>{},lim),z=R.rows.find(x=>!x.ok)||R.rows[0],N=(z&&z.i&&!z.ok?800:(py?g.zp:g.z)||n).toLocaleString('en');
  return R.fatal?null:R.late!==undefined?[0,`Correct, but too slow. A large input (size ${N}) was stopped after ${lim/1000} seconds. Which work do you repeat?`]:z?.err?[0,`Correct on small inputs, but a large one (size ${N}) ended with an error: ${z.err}`]:!z?null:!z.ok?[0,`Right on the small tests, but wrong on a ${z.i?'random':'large'} input (size about ${N}). Look for limits, equal values and positions near the end.`]:R.many?[0,few(R)]:[1,`A large input (size ${N}) is ${g.free?'fast enough':'right and fast enough'}, too${z.ms>=1?`: ${Math.round(z.ms)} ms`:''}.`];
}
async function goJudge(p){
  const say_=t=>{const e=$('#js');if(e)e.textContent=t};say_('The tests are running.');
  const o=$('#jo'),e=spec(p),code=$('#jd').value,b=$('[data-judge]');b.disabled=true;o.innerHTML=`<p class="mute">${lang==='py'?'Starting Python…':'Running…'}</p>`;
  try{await script('judge.js');const heap=(await getJ('data/kit.json')).heap,R=await judge(lang,code,e,heap,(d,n)=>{if(o.isConnected)o.innerHTML=`<p class="mute">${d} of ${n}</p>`});if(!o.isConnected)return;
    const n=e.tests.length,ok=R.rows.filter(z=>z.ok).length,Z=!R.fatal&&ok===n&&lang!=='cpp'?await speed_(p,code,e,heap,o):null,bad=R.rows.find(z=>!z.ok),t=bad&&e.tests[bad.i],says=(bad||R.rows[0])?.say;
    say_(R.fatal?'The code could not run. '+R.fatal:ok===n?`${n===1?'The test':'All '+n+' tests'} passed.${Z?' '+Z[1]:''}`:`${ok} of ${n} tests passed.${bad?` Test ${bad.i+1} failed. ${bad.err?'Error: '+bad.err:`Expected ${show_(t[1])}, but got ${show_(bad.got)}.`}`:''}${R.late!==undefined?` Test ${R.late+1} took too long.`:''}`);
    o.innerHTML=R.fatal?`<p class="oops">${esc(R.fatal)}</p>`:`<p class="out2 ${ok===n?'ok':''}">${ok===n?(n===1?'The test':'All '+n+' tests')+' passed':ok+' of '+n+' passed'}</p><div class="cl dots2">${e.tests.map((_,i)=>{const z=R.rows.find(y=>y.i===i);return `<span class="${!z?'':z.ok?'on':'hot'}">${i+1}</span>`}).join('')}</div>${R.late!==undefined?`<p>Test ${R.late+1} took too long and was stopped. Is there an endless loop, or too much work?</p>`:''}${bad?`<div><b>Test ${bad.i+1}</b><pre>${esc(SIG(e,t[0])||'a prepared structure')}\n<i>expected</i> ${esc(show_(t[1]))}\n<i>${bad.err?'error':'yours'}</i> ${esc(bad.err||show_(bad.got))}</pre></div>`:ok===n?(Z?`<p class="${Z[0]?'':'oops'}">${esc(Z[1])}</p>`:'')+'<p>Now say out loud what it costs in time and memory, then read the solution above again and compare.</p>':''}${says?.length?`<div><b>Printed</b><pre>${esc(says.join('\n'))}</pre></div>`:''}`;
  }catch{o.innerHTML='<p class="oops">The tests could not be loaded. Please try again.</p>';say_('The tests could not be loaded.')}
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
  <section class="txt" id="k-tpl"><h2>Templates in ${LN[lang]}</h2>${K.tpl.map(t=>`<h3>${esc(t.t)}</h3><p>${tick(t.note)}</p>${showCode(t)}`).join('')}<h3>Starting file for raw input</h3>${block(K.io[form][lang],lang,langPick())}</section>`;
}
function vQuality(){
  const n=STEPS.filter(x=>!x.puzzle).length,li=a=>`<ul>${a.map(x=>`<li>${x}</li>`).join('')}</ul>`;
  return `<section class="v"><h1>How this site is checked</h1><p class="lead">A long list of topics proves nothing. This page says what was checked, how, and what was not.</p></section>
  <section class="txt"><h2>What every page aims for</h2>${li(['One question that you can answer afterwards. It stands at the top.','A calculation, a table or code, and not only descriptions.','At least one way in which it goes wrong.','Interview questions whose answers stay hidden until you have tried.','A source to read on.','A mark that says how important it is: Core, Useful or Deep dive.'])}<p>Before each release, a program checks what can be counted: length, questions, sources, links, tests. If something is missing, a link leads nowhere or a stored solution fails its tests, the new version is not published.</p>
  <h2>Code</h2>${li(['Every stored JavaScript solution runs through all tests before each release.','233 of 262 problems have a large input. The site compares your result with its best solution, in JavaScript and Python. 78 of them also have a random input.','For searches in sorted lists, it also counts how many values your code reads.','Every SQL problem has two data sets, and a typical wrong query was run to make sure that it fails.','The JavaScript problems run with a clock of their own, so a test of 300 milliseconds takes no time and gives the same result each time.','Where an example with numbers breaks a shortcut, the right answer was calculated by running the code.'])}
  <h2>Facts</h2>${li(['The problem lists Blind 75 and NeetCode 150 were compared with the published file on 1 January 2027: all 75 and 135 of the 150 are here.','The main facts of twelve company case studies were checked against published sources, two of them against the full text and ten against excerpts. The page says so, with the date.','About 30 technical defaults, such as limits and time-outs, were compared with the documentation or source code of the project.','Numbers marked as an example are only that. They show the way of calculating.','<b>Not checked</b>: most other pages were written from general knowledge. The source at the end is for reading on and was not compared sentence by sentence. No outside expert has reviewed the site.'])}
  <h2>Is something missing?</h2><p>The topics were compared with a public list that others maintain, <a href="https://roadmap.sh" target="_blank" rel="noopener">roadmap.sh</a>: about 1,070 of 1,517 topics appear here by name, in eleven areas. This is a comparison of names and says nothing about depth. Most of what is missing is names of products. They change every year, and the ideas behind them are here. The aim is not more than ${n} lessons and ${P.length} problems. A new page should only be added if it closes a gap.</p>
  <h2>What this site cannot do</h2>${li(['It cannot listen to you. For system design, practise aloud with a person, at least five times.','It cannot tell you whether you are ready. Solving a problem that you have never seen, within the time, is the better test.'])}
  <p>Found a mistake? <a href="https://github.com/chiraag-kakar/timetoprepare/issues" target="_blank" rel="noopener">Tell us on GitHub</a>.</p></section>`;
}
function vAbout(){
  const c=k=>P.filter(p=>(p.L||'').includes(k)).length,a=(u,t)=>`<a href="${u}" target="_blank" rel="noopener">${t}</a>`,cov=k=>G.con.filter(x=>x.k===k).map(x=>`<tr><td><a href="#c-${x.i}">${esc(x.n)}</a></td><td style="text-align:right"><b>${x.p.length}</b></td></tr>`).join('');
  return `<section class="v"><h1>How the core problems were chosen</h1><p class="lead">The first 150 problems each had to pass one test: does it teach a skill that no other problem here teaches? The full list is at the bottom.</p><ol style="margin:0;padding-left:20px" class="v"><li>Cover every classic data structure and algorithm.</li><li>Prefer the problem that people meet most often.</li><li>Prefer the one with more useful variations.</li><li>Keep all of Blind 75.</li><li>Drop repeats, even when a famous list includes them.</li></ol><p>Later, 16 practical exercises and ${P.filter(p=>p.nw).length} more problems were added. These fill gaps between two lessons: ${P.filter(p=>p.nw).map(p=>`<a href="#p-${p.s}">${esc(p.t)}</a>`).join(', ')}.</p></section>
  <section class="two"><div class="v"><h2>Data structures</h2><table><tbody>${cov('d')}</tbody></table></div><div class="v"><h2>Algorithms</h2><table><tbody>${cov('a')}</tbody></table></div></section><p class="sm mute">Problems per topic. One problem can count in several.</p>
  <section class="two"><div class="v"><h2>Famous lists</h2><table><tbody><tr><td>${a('https://www.teamblind.com/post/New-Year-Gift---Curated-List-of-Top-75-LeetCode-Questions-to-Save-Your-Time-OaM1orEU','Blind 75')}, the original post</td><td style="text-align:right"><b>${c('b')} of 75</b></td></tr><tr><td>${a('https://www.techinterviewhandbook.org/grind75','Grind 75')}, by the same author</td><td style="text-align:right"><b>${c('g')} of 75</b></td></tr><tr><td>${a('https://neetcode.io/practice','NeetCode 150')}</td><td style="text-align:right"><b>${c('n')} of 150</b></td></tr><tr><td>NeetCode 150, with variations</td><td style="text-align:right"><b>150 of 150</b></td></tr></tbody></table></div>
  <div class="v"><h2>How well known they are</h2><p>With variations, the first 150 hold 655 problems. That includes the 100 most popular LeetCode problems and 189 of the top 200.</p><p>Popularity comes from public lists that show which companies use a problem: 656 companies, up to mid-August 2026. If you ever want those tags, type a company name into the search.</p><p>Every solution was run on sample cases in its own language, 451 in total. That is a check, not LeetCode's full judge.</p></div></section><section><div class="v"><h2>The skill each problem adds</h2><div>${P.map(p=>`<div class="dy" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,240px),1fr))"><a href="#p-${p.s}"><b>${esc(p.t)}</b></a><span>${esc(p.w)}</span></div>`).join('')}</div></div></section>`;
}

/* search everything */
const pal=$('#pal'),pq=$('#pq'),PAGES=[['Start','#today'],['DSA','#dsa'],['System design','#sys'],['AI engineering','#ai'],['Forward deployed engineer','#fde'],['Behavioural','#beh'],['Tracker and plan','#plan'],['Practice','#practice'],['Goal paths','#paths'],['Mock interviews','#mocks'],['Module tests','#tests'],['SQL problems','#sql'],['JavaScript coding','#jscode'],['Estimation drills','#r-est'],['Behavioural questions','#r-beh'],['API design drills','#r-api'],['Schema design drills','#r-schema'],['Everything at a glance','#all'],['Settings and reset','#me'],['Library','#library'],['How things work','#learn'],['Toolkit','#toolkit'],['Which pattern is it?','#toolkit'],['How the core problems were chosen','#about'],['How the library was made','#about-library']];let pick=0,hits=[];
function find_(){
  const q=pq.value.trim().toLowerCase(),R=[],put=(t,h,k,key=t,b=0)=>{const s=key.toLowerCase(),i=s.indexOf(q);if(i<0)return;R.push([(i===0?0:/[ .]/.test(s[i-1]||'')?1:2)+b,t,h,k])};
  if(!q){for(const [t,h] of PAGES.slice(1,6))R.push([0,t,h,'Page']);const n=nextStep();if(n)R.unshift([0,n.n,'#'+n.h,'Next'])}
  else{
    PAGES.forEach(([t,h])=>put(t,h,'Page'));for(const x of STEPS)if(!x.puzzle){const k=AN[areaOf(x)];put(x.n,'#'+x.h,k);if(q.length>3)put(x.q,'#'+x.h,k,x.q,3)}for(const c of G.con)put(c.n,'#c-'+c.i,'Topic');for(const p of P)put(p.t,'#p-'+p.s,'Problem');
    for(const k in LISTS)put(LISTS[k][0],'#f-'+k,'List');G.cos?.forEach((c,i)=>put(c,'#f-'+i,'Company'));
    if(typeof LC!=='undefined'){for(const p of LC)if(!p.core)put(p.t,'#l-'+p.id,'LeetCode',p.t,.5);for(const p of CS)put(p.t,'#x-'+p.id,'CSES',p.t,.6);if(/^\d+$/.test(q)){const p=lcBy[q],c=csBy[q];if(p)R.push([-1,p.t,href(p),p.core?'Problem':'LeetCode '+q]);if(c)R.push([-1,c.t,'#x-'+q,'CSES '+q])}}
    R.sort((a,b)=>a[0]-b[0]||a[1].length-b[1].length);
  }
  /* one block for each kind. The kind with the best hit comes first */
  const kind=k=>/^(LeetCode|CSES)/.test(k)?'Library: idea and code only':k==='Problem'?'Core problems: fully explained':/^(Page|Topic|List|Company)$/.test(k)?'Pages, topics and lists':k==='Next'?'Next for you':'Lessons',K={},had=new Set();
  for(const x of R){if(had.has(x[2]))continue;const g=K[kind(x[3])]??=[];if(g.length<(q?5:6)){g.push(x);had.add(x[2])}}
  hits=Object.values(K).flat();pick=0;let i=0;
  $('#pl').innerHTML=Object.keys(K).map((k,j)=>`<li role="group" aria-labelledby="g${j}"><p class="gh" id="g${j}">${k}</p>${K[k].map(r=>`<a id="h${i}" role="option" aria-selected="${!i++}" href="${esc(r[2])}"><b>${esc(r[1])}</b><span class="sm mute">${r[3]}</span></a>`).join('')}</li>`).join('')||'<li class="mute" style="padding:14px">Nothing found.</li>';pq.setAttribute('aria-activedescendant',hits.length?'h0':'');
}
/* closing the search puts the focus back where it came from. Choosing a result moves it to the new page */
let opener=null;pal.addEventListener('close',()=>{const o=opener;opener=null;if(o&&o!==document.body&&o.isConnected)o.focus({preventScroll:true})});
function openPal(){if(pal.open||!P.length)return;opener=document.activeElement;pq.value='';find_();pal.showModal();pq.focus();needLib(find_);getJ('data/lists.json').then(()=>{lists();find_()},()=>{})}
/* the library arrives on demand */
const isLib=()=>/^(library|[lxk]-|about-l)/.test(view());let libHere=false;
const needLib=then=>{script('lib.js').then(()=>loadLib()).then(()=>{if(!libHere){libHere=true;if(isLib())draw(true)}then?.()},()=>{if(!failed.has('lib')){failed.add('lib');if(isLib())draw(true)}});return typeof LX!=='undefined'&&LX};

/* own history, so that the buttons know when there is nowhere to go */
let H=[],at=-1,jump=false,leftY=0;try{const x=JSON.parse(sessionStorage.getItem('dsa-h2'));if(x&&x.H[x.at]?.[0]===location.pathname)({H,at}=x)}catch{}
const keepH=()=>{try{sessionStorage.setItem('dsa-h2',JSON.stringify({H:H.slice(-60),at:at-Math.max(0,H.length-60)}))}catch{}};
const marks=()=>{$('#bk').disabled=at<1;$('#fw').disabled=at>=H.length-1};
function moved(){ // returns where to scroll
  const h=location.pathname;let y=0;
  leavePage(jump?leftY:lastY);if(H[at]&&!jump)H[at][1]=lastY;
  if(jump){jump=false;y=H[at][1]}
  else if(H[at]?.[0]===h)y=0;
  else if(at>0&&H[at-1][0]===h){at--;y=H[at][1]}
  else if(H[at+1]?.[0]===h){at++;y=H[at][1]}
  else{H=H.slice(0,at+1);H.push([h,0]);at++}
  marks();keepH();return y;
}
const go=n=>{if(!H[at+n])return;H[at][1]=leftY=scrollY;at+=n;jump=true;history.pushState(null,'',H[at][0]);draw(false,moved())};

/* routing and events */
const V={today:vToday,dsa:()=>vDsa(),sys:()=>vArea('sys'),ai:()=>vArea('ai'),fde:()=>vArea('fde'),beh:()=>vArea('beh'),all:vAll,me:vMe,plan:vTracker,practice:()=>vPractice(),paths:()=>vPaths(),tests:()=>vTests(),mocks:()=>vMocks(),sql:()=>vSql(),jscode:()=>vDsa(11),library:()=>needLib()?vLib():hold(),learn:vLearn,toolkit:vToolkit,about:vAbout,quality:vQuality,lost:()=>lost('Page','#today','Start page'),'about-library':()=>needLib()?vAboutLib():hold()};
const hold=()=>`<section class="v"><h1>Library</h1>${waits('lib')}</section>`;
const PRE={g:k=>vPath(k),e:k=>vExam(k),i:k=>vMock(k),r:k=>vDrill(k),q:k=>vSqlQ(k),p:vProblem,h:vPage,c:vConcept,l:r=>needLib()?vItem(lcBy[r]):hold(),f:vList,x:r=>needLib()?vItem(csBy[r]):hold(),k:r=>needLib()?vLike(r):hold()};
let P0='',K0='today';const view=()=>{if(location.pathname!==P0){const k=keyOf(P0=location.pathname);K0=k[1]==='-'||V[k]?k:'lost'}return K0};
const visit=(k,push=true)=>{const p=pathOf(k)||'/';if(p===location.pathname&&push){scrollTo({top:0});return}if(push)history.pushState(null,'',p);draw(false,moved())};
/* a click on one of our own links. Everything else (new tab, other sites, downloads) stays with the browser */
const innerLink=(a,e)=>{if(a?.tagName!=='A'||a.target||a.hasAttribute('download')||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||a.origin!==location.origin)return'';const k=keyOf(a.pathname);return k==='lost'?'':k};
/* the heading gets the focus, so that the keyboard and a screen reader begin at the right place */
const land=h=>{if(h){h.tabIndex=-1;h.focus({preventScroll:true})}};
let last='',lastY=0;addEventListener('scroll',()=>{lastY=scrollY},{passive:true});
/* some problems exist only in JavaScript. Their pages use it, whatever the reader has chosen */
function draw(keep,y=0){
  const only=view().startsWith('p-')&&by[view().slice(2)]?.only;if(only&&keepL===null){keepL=lang;lang='js'}else if(!only&&keepL!==null){lang=keepL;keepL=null}
  const v=view(),same=v===last,here=scrollY,f=document.activeElement?.id,first=!last,onH=document.activeElement?.matches('#view h1');copies.length=0;
  if(!same&&/^[lx]-/.test(v)&&typeof ver!=='undefined')ver=-1;
  $('#view').innerHTML=v[1]==='-'?PRE[v[0]](v.slice(2)):V[v]();linkCE();
  for(const a of $$('#top nav a'))a.toggleAttribute('data-on',keyOf(a.pathname)===v||'#'+keyOf(a.pathname)===back(stepOf[v]));
  if(!same)document.title=(v==='today'?'':($('#view h1')?.textContent||'Page')+' · ')+'Time to prepare';
  if(!same||!keep)scrollTo(0,y);else if(scrollY!==here)scrollTo(0,here);
  if(jumpTo&&!keep){const e=document.getElementById(jumpTo);jumpTo='';e?.scrollIntoView({behavior:'instant'})}
  if(f&&!/^(bk|fw|find)$/.test(f)&&keep)document.getElementById(f)?.focus({preventScroll:true});last=v;if(!same&&!first||same&&onH)land($('#view h1'));if(!same)seePage(v);room();toc();ahead();
  if(resume&&resume.h===v&&!$('#view .sk')){const y=resume.y;resume=null;scrollTo(0,y)}
}
/* the headings of a long page: beside the calendar on wide screens, in a fold at the top on small ones */
let spy=null;
function toc(){
  const v=view();let H=v==='today'?[]:$$('#view h2,#view .trk .mh h3').filter(h=>!h.closest('.qa,.otp'));if(!H.length&&v!=='today')H=$$('#view .qa>summary');const top=$('#view h1');spy?.disconnect();
  H.forEach((h,i)=>h.id||=('s'+i));if(top&&!top.id)top.id='top-of-page';
  const L=H.length||v!=='today'?[[top?.id||'view','Top of the page',''],...H.map(h=>[h.id,h.textContent,h.tagName==='H3'?'in':''])]:[],b=L.map(([id,t,c])=>`<button data-jump="${id}"${c?` class="${c}"`:''}>${esc(t)}</button>`).join('');
  $('#toc').innerHTML=b?`<p><b>On this page</b></p><div>${b}</div>`:'';$('#view .otp')?.remove();
  if(b&&top){const d=document.createElement('details'),n=top.nextElementSibling;d.className='otp';d.innerHTML=`<summary>On this page</summary><nav aria-label="On this page">${b}</nav>`;const at=$('#view .story>header')||(n?.matches('.lead')?n:top);at.matches('header')?at.append(d):at.after(d)}
  /* the part that is being read is marked */
  if(b&&'IntersectionObserver' in window){const see=()=>{const y=(parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--hh'))||110)+40;let now=L[0][0];for(const h of H)if(h.getBoundingClientRect().top<y)now=h.id;if(H.length&&innerHeight+scrollY>=document.documentElement.scrollHeight-4)now=H.at(-1).id;for(const x of $$('#toc button'))if((x.dataset.jump===now)!==x.hasAttribute('aria-current')){x.toggleAttribute('aria-current',x.dataset.jump===now);if(x.dataset.jump===now){const box=x.parentElement;box.scrollTop=x.offsetTop-box.offsetTop-box.clientHeight/2}}};spy=new IntersectionObserver(see,{rootMargin:'-90px 0px -50% 0px',threshold:[0,1]});H.forEach(h=>spy.observe(h));see()}
}
/* fetch what the next click will probably need */
const idle=f=>(window.requestIdleCallback||(g=>setTimeout(g,400)))(f);
function ahead(){idle(()=>{const v=view(),x=stepOf[v],z=x?STEPS[x.i+1]:nextStep();if(z)warmUp(z.puzzle?'data/s'+by[z.k].st+'.json':'data/b-'+z.part+'.json');if(/^(library|[lxk]-)/.test(v))needLib(()=>aheadLib())})}
document.addEventListener('pointerover',e=>{const a=e.target.closest?.('a[href^="/"]');if(!a)return;const h=keyOf(a.pathname);if(h.startsWith('p-')&&by[h.slice(2)])warmUp('data/s'+(by[h.slice(2)].st||0)+'.json');else if(stepOf[h])warmUp('data/b-'+stepOf[h].part+'.json');else if(h==='toolkit')warmUp('data/kit.json');else if(h==='library')needLib();else if(typeof aheadLib!=='undefined')aheadLib(h)});
document.addEventListener('click',async e=>{
  const t=e.target.closest('button,a');if(!t)return;const d=t.dataset;
  const k=innerLink(t,e);if(k){e.preventDefault();if(t.closest('#pal')){opener=null;pal.close()}if('resume' in d)resume={h:k,y:+d.resume};visit(k);return}
  if(t.id==='bk')go(-1);else if(t.id==='fw')go(1);else if(t.id==='find')openPal();
  else if(t.closest('#pal')){opener=null;pal.close()}
  else if(d.lang){const L=$$(`#view [data-lang="${d.lang}"]`),i=L.indexOf(t),y=t.getBoundingClientRect().top;lang=d.lang;ls.set('lang',lang);draw(true);const b=$$(`#view [data-lang="${lang}"]`)[i];if(b){b.focus({preventScroll:true});scrollBy(0,b.getBoundingClientRect().top-y)}}
  else if('retry' in d){failed.clear();draw(true)}
  else if(d.copy){let [c,h]=copies[+d.copy];try{if(h)c+='\n\n'+(await getJ('data/kit.json')).heap;await navigator.clipboard.writeText(c);t.textContent='Copied'}catch{t.textContent='Select and copy by hand'}setTimeout(()=>t.textContent='Copy',1600)}
  else if(typeof libClick!=='undefined')libClick(d);
});
document.addEventListener('keydown',e=>{
  if((e.key==='k'&&(e.metaKey||e.ctrlKey))||(e.key==='/'&&!/^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName))){e.preventDefault();openPal();return}
  if(pal.open){if(e.key==='Escape'){e.preventDefault();pal.close()}else if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();if(!hits.length)return;$('#h'+pick).setAttribute('aria-selected','false');pick=(pick+(e.key==='ArrowDown'?1:-1)+hits.length)%hits.length;const x=$('#h'+pick);x.setAttribute('aria-selected','true');x.scrollIntoView({block:'nearest'});pq.setAttribute('aria-activedescendant','h'+pick)}else if(e.key==='Enter'&&hits.length){e.preventDefault();$('#h'+pick).click()}}
});
pal.addEventListener('click',e=>{if(e.target===pal)pal.close()});
document.addEventListener('input',e=>{if(e.target===pq)find_()});
async function start(){
  /* after a reload, go back to the place in the page */
  if('scrollRestoration' in history)history.scrollRestoration='manual';addEventListener('pagehide',()=>leavePage(scrollY));
  side();ticking();
  try{const b=await getJ('data/boot.json');P=b.p;G=b;nameRoutes(b);oldAddress();P0='';watchLinks()}catch{$('#view').innerHTML='<section class="v"><h1>Time to prepare</h1><p>The problems did not load. Check your connection and reload the page.</p></section>';return}
  P.forEach(p=>{p.st??=0;p.L??='';by[p.s]=ids[p.id]=p});lay();
  /* a library problem that became a core problem keeps its mark */
  for(const p of P)if(p.nw&&prog['lc-'+p.s]&&!prog[p.s]){const {n,h,...x}=prog['lc-'+p.s];prog[p.s]=x;ls.set('prog',prog)}
  if(performance.getEntriesByType?.('navigation')[0]?.type==='reload'){const x=recent.find(x=>pathOf(x.h)===location.pathname);if(x)resume={h:x.h,y:x.y}}
  moved();draw();addEventListener('popstate',()=>draw(false,moved()));addEventListener('hashchange',()=>{if(oldAddress())draw(false,moved())});idle(connect);
}
window.claude?.hot?.ready?window.claude.hot.ready(start):start();
