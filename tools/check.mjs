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

/* problems: the site's own judge, with a small stand-in for the browser's worker */
const blobs={};let n=0;
class Worker{constructor(u){this.c=vm.createContext({performance,console:{log(){}},postMessage:d=>{const x=structuredClone(d);queueMicrotask(()=>this.onmessage?.({data:x}))}});vm.runInContext(blobs[u],this.c)}
  postMessage(d){this.c.d_=JSON.stringify(d);queueMicrotask(()=>vm.runInContext('onmessage({data:JSON.parse(d_)})',this.c))}terminate(){this.onmessage=null}}
Object.assign(globalThis,{Worker,Blob:class{constructor(a){this.t=a.join('')}}});
URL.createObjectURL=b=>{const u='b'+ ++n;blobs[u]=b.t;return u};URL.revokeObjectURL=u=>delete blobs[u];
globalThis.window=globalThis;vm.runInThisContext(read('judge.js'));
const FIXED=new Set(['number-of-1-bits','reverse-bits','sum-of-two-integers']);
let tests=0,large=0;
for(const p of G.p){
  const s=json(`data/s${p.st||0}.json`)[p.s],t=json(`data/t${p.st||0}.json`)[p.s],where='problem '+p.s;
  if(!s||!t){need(0,where,'has no solution or no tests');continue}
  need(s.x?.V&&s.x?.F,where,'does not say why it is right and what breaks a shortcut');
  need(t.tests?.length||t.xjs,where,'has no tests');for(const l of ['js','py','cpp'])need(s[l],where,'has no solution in '+l);
  const r=await globalThis.judge('js',s.js,t,kit.heap);tests+=r.rows.length;
  need(!r.fatal&&r.late===undefined&&r.rows.length&&r.rows.every(x=>x.ok),where,'the stored solution fails its own tests');
  const g=speed.s[p.s];if(!g){need(FIXED.has(p.s),where,'has no large input');continue}
  const B=await globalThis.big(s.js,t,kit.heap,speed.help,g,g.n);if(!B){need(0,where,'the large input cannot be built');continue}
  const R=await globalThis.judge('js',s.js,B,kit.heap);large++;
  need(!R.fatal&&R.rows.length&&R.rows.every(x=>x.ok)&&!R.many,where,'the stored solution fails the large input '+(R.rows.find(x=>x.err)?.err||''));
}
console.log(`${lessons.length} lessons, ${G.p.length} problems, ${tests} tests, ${large} large inputs`);
if(bad.length){console.error(`\n${bad.length} ${bad.length===1?'mistake':'mistakes'} found. Nothing is published.\n- `+bad.join('\n- '));process.exit(1)}
console.log('Everything is in order.');process.exit(0);
