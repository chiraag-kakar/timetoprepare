/* The quality gate. Netlify runs it before every release, and you can run it yourself: node tools/check.mjs
   It checks what can be counted. Whether a text is good still needs a person. */
import fs from 'node:fs';import vm from 'node:vm';import path from 'node:path';import {fileURLToPath} from 'node:url';
const root=path.join(path.dirname(fileURLToPath(import.meta.url)),'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8'),json=f=>JSON.parse(read(f));
const bad=[],need=(ok,where,what)=>{if(!ok)bad.push(`${where}: ${what}`)};
const G=json('data/boot.json'),asks=json('data/asks.json'),speed=json('data/speed.json'),kit=json('data/kit.json');
const lessons=G.book.flatMap(p=>p[3].map(e=>({id:e[0],part:p[0],title:e[2]}))),ids=new Set(lessons.map(x=>x.id)),slugs=new Set(G.p.map(p=>p.s));
need(ids.size===lessons.length,'boot.json','two lessons have the same id');

/* lessons */
const inModules=G.days.flatMap(d=>d[2]),stages=G.levels.flat(2).filter(x=>typeof x==='string');
for(const {id,part} of lessons){
  const b=json(`data/b-${part}.json`)[id];if(!b){need(0,id,'has no text');continue}
  const t=b.md,q=t.split('\n## Interview questions\n')[1]||'',where='lesson '+id;
  need(t.split(/\s+/).length>=250,where,'is shorter than 250 words');
  need((q.match(/^\*\*[^*\n]+\*\*/gm)||[]).length>=3,where,'has fewer than 3 interview questions');
  need(b.src?.length&&b.src.every(s=>s[0]&&/^https:\/\//.test(s[1])),where,'has no source');
  need(G.meta[id]?.[1]&&asks[id],where,'has no question at the top');
  need(/\d/.test(t)&&(/```|^\||^\[\[(code|key|api|classes)\]\]/m.test(t)||t.match(/\d[\d,.]*/g).length>=4),where,'has no calculation, table or code');
  need((t.match(/^```/gm)||[]).length%2===0,where,'has a code block that is not closed');
  for(const [,h] of t.matchAll(/\]\(#h-(\w+)\)/g))need(ids.has(h),where,'links to the missing lesson '+h);
  for(const [,h] of t.matchAll(/\]\(#p-([\w-]+)\)/g))need(slugs.has(h),where,'links to the missing problem '+h);
  for(const h of [...G.meta[id]?.[2]||[],...G.meta[id]?.[3]||[]])need(ids.has(h),where,'refers to the missing lesson '+h);
  need(inModules.filter(x=>x===id).length===1||stages.includes(id),where,'is not in exactly one module');
}
need(read('index.html').includes(`${lessons.length} pages`),'index.html',`does not say ${lessons.length} pages`);

/* addresses: readable, unique, and served */
const names=new Map();for(const p of G.book)for(const e of p[3]){need(/^[a-z0-9]+(-[a-z0-9]+)*$/.test(e[6]||''),'lesson '+e[0],'has no readable address');need(!names.has(e[6]),'lesson '+e[0],'has the same address as '+names.get(e[6]));names.set(e[6],e[0])}
need(/from = "\/\*"[\s\S]*status = 200/.test(fs.readFileSync(path.join(root,'netlify.toml'),'utf8')),'netlify.toml','does not serve the page addresses');

/* structure: order, importance, level, and what each group of problems needs */
const row=new Map(G.book.flatMap(p=>p[3]).map(e=>[e[0],e])),order=[G.levels.flatMap(l=>l[1]),G.days.flatMap(d=>d[2])],inOrder=new Map(order.flatMap((s,k)=>s.map((c,i)=>[c,[k,i]])));
for(const [id,e] of row){
  need('msa'.includes(e[4])&&e[4],'lesson '+id,'has no level');need([1,2,3].includes(e[5]),'lesson '+id,'has no importance');
  for(const q of G.meta[id]?.[2]||[]){const a=inOrder.get(id),b=inOrder.get(q);need(!a||!b||a[0]!==b[0]||b[1]<a[1],'lesson '+id,`asks for ${q}, which comes later`)}
  const b=json(`data/b-${lessons.find(x=>x.id===id).part}.json`)[id];
  need(e[5]!==1||b.md.split(/\s+/).length>=600,'lesson '+id,'is Core, but shorter than 600 words');
  if(e[5]===1&&/^Design /.test(e[2])){need(b.box?.length&&b.md.includes('[[diagram]]'),'design '+id,'has no diagram');need(b.lm&&b.ls&&b.la&&b.md.includes('[[levels]]'),'design '+id,'does not say what each level expects');need(b.md.includes('## Common wrong answers'),'design '+id,'has no common wrong answers')}
}
const stageOf=new Map(G.levels.flatMap(([i,c])=>c.map(x=>[x,i])));
for(const p of G.p){need([1,2,3].includes(p.pr),'problem '+p.s,'has no importance');need(G.groups[p.st]?.[p.sg]?.[2].includes(p.p),'problem '+p.s,'is in the wrong group');
  for(const c of G.meta['p-'+p.s][2])need(!stageOf.has(c)||stageOf.get(c)<=p.st,'problem '+p.s,`asks for ${c}, which comes later`)}
G.groups.forEach((g,i)=>need(g.some(x=>x[1].length),'DSA level '+(i+1),'has no concept page'));
/* rare patterns may be small, and two patterns have no easy problem that is worth it */
const SMALL=new Set(['range','deque','advdp']),NOEASY=new Set(['back','path']),pats=Object.groupBy?Object.groupBy(G.p,p=>p.p):G.p.reduce((m,p)=>((m[p.p]??=[]).push(p),m),{});
for(const k in pats)if(!SMALL.has(k)){need(pats[k].length>=4,'pattern '+k,'has fewer than 4 problems');need(NOEASY.has(k)||pats[k].some(p=>p.d==='E'),'pattern '+k,'has no easy problem')}
for(const g of G.paths)for(const [t,also,ks] of g.w){for(const k of ks){const id=k.slice(2),pr=k[0]==='h'?row.get(id)?.[5]:G.p.find(p=>p.s===id)?.pr;need(pr===1,`path ${g.id}, ${t}`,`contains ${k}, which is missing or not Core`)}}

/* practice: links, and every SQL solution on both data sets */
const extra=new Set(['sql','jscode','paths','mocks','tests','practice']),sql=json('data/sql.json'),drills=json('data/drills.json'),mocks=json('data/mock.json');
const goodLink=h=>extra.has(h)||h[0]==='h'&&ids.has(h.slice(2))||h[0]==='p'&&slugs.has(h.slice(2))||h[0]==='r'&&drills[h.slice(2)]||h[0]==='i'&&mocks.some(m=>m.id===h.slice(2))||h[0]==='q'&&sql.q.some(q=>q.s===h.slice(2))||h[0]==='e'&&/^e-(dsa|m)\d+$/.test(h);
for(const [f,o] of [['drills',drills],['mock',mocks],['sql',sql]])for(const [,h] of JSON.stringify(o).matchAll(/\]\(#([\w-]+)\)/g))need(goodLink(h),'data/'+f+'.json','links to the missing page '+h);
for(const g of G.paths)for(const w of g.w)for(const [h] of w[1])need(goodLink(h),'path '+g.id,'links to the missing page '+h);
const {default:init}=await import('../vendor/sql-wasm.js'),SQL=await init({locateFile:f=>path.join(root,'vendor',f)});let queries=0;
for(const q of sql.q)for(const k of ['a','b']){const db=new SQL.Database();try{db.run(sql.sets[q.set][k]);const r=db.exec(q.a);queries++;need(r[0]?.values.length,'SQL '+q.s,'the solution returns no rows on data set '+k)}catch(e){need(0,'SQL '+q.s,e.message)}db.close()}

/* problems: the site's own judge, with a small stand-in for the browser's worker */
const blobs={};let n=0;
class Worker{constructor(u){this.c=vm.createContext({performance,console:{log(){}},postMessage:d=>{const x=structuredClone(d);queueMicrotask(()=>this.onmessage?.({data:x}))}});vm.runInContext(blobs[u],this.c)}
  postMessage(d){this.c.d_=JSON.stringify(d);queueMicrotask(()=>vm.runInContext('onmessage({data:JSON.parse(d_)})',this.c))}terminate(){this.onmessage=null}}
Object.assign(globalThis,{Worker,Blob:class{constructor(a){this.t=a.join('')}}});
URL.createObjectURL=b=>{const u='b'+ ++n;blobs[u]=b.t;return u};URL.revokeObjectURL=u=>delete blobs[u];
globalThis.window=globalThis;vm.runInThisContext(read('judge.js'));
const FIXED=new Set(['number-of-1-bits','reverse-bits','sum-of-two-integers','valid-sudoku','happy-number','linked-list-cycle-ii','reorganize-string','evaluate-division','binary-search-tree-iterator']);
let tests=0,large=0;
for(const p of G.p){
  const s=json(`data/s${p.st||0}.json`)[p.s],t=json(`data/t${p.st||0}.json`)[p.s],where='problem '+p.s;
  if(!s||!t){need(0,where,'has no solution or no tests');continue}
  need(s.x?.V&&s.x?.F,where,'does not say why it is right and what breaks a shortcut');need(s.x?.L&&s.x?.N,where,'has no deciding limit or no follow-up questions');
  need(t.tests?.length||t.xjs,where,'has no tests');for(const l of p.only?[p.only]:['js','py','cpp'])need(s[l],where,'has no solution in '+l);
  const r=await globalThis.judge('js',s.js,t,kit.heap);tests+=r.rows.length;
  need(!r.fatal&&r.late===undefined&&r.rows.length&&r.rows.every(x=>x.ok),where,'the stored solution fails its own tests');
  const g=speed.s[p.s];if(!g){need(FIXED.has(p.s)||p.only,where,'has no large input');continue}
  const B=await globalThis.big(s.js,t,kit.heap,speed.help,g,g.n);if(!B){need(0,where,'the large input cannot be built');continue}
  const R=await globalThis.judge('js',s.js,B,kit.heap);large++;
  need(!R.fatal&&R.rows.length&&R.rows.every(x=>x.ok)&&!R.many,where,'the stored solution fails the large input '+(R.rows.find(x=>x.err)?.err||''));
}
console.log(`${lessons.length} lessons, ${G.p.length} problems, ${tests} tests, ${large} large inputs, ${queries} SQL runs`);
if(bad.length){console.error(`\n${bad.length} ${bad.length===1?'mistake':'mistakes'} found. Nothing is published.\n- `+bad.join('\n- '));process.exit(1)}
console.log('Everything is in order.');process.exit(0);
