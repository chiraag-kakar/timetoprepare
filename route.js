/* addresses: inside the program every page has a short key such as "p-two-sum". The reader sees /problems/two-sum */
const ROUTE={today:'',dsa:'dsa',sys:'system-design',ai:'ai-engineering',fde:'forward-deployed-engineer',beh:'behavioural',all:'pages',me:'settings',plan:'tracker',practice:'practice',paths:'goal-paths',tests:'module-tests',mocks:'mock-interviews',sql:'sql',jscode:'javascript',toolkit:'toolkit',quality:'quality'},
ROOM={p:'problems',h:'lessons',g:'goal-paths',e:'module-tests',i:'mock-interviews',r:'drills',q:'sql',c:'topics',f:'lists'},
OLD={home:'today',days:'sys',problems:'dsa',tracker:'plan',recognise:'toolkit',refresher:'toolkit',templates:'toolkit',drill:'today',language:'me',library:'dsa',learn:'toolkit',about:'quality','about-library':'quality'},
DRN={est:'estimation',beh:'behavioural-questions',api:'api-design',schema:'schema-design'};
const byPath=Object.fromEntries(Object.entries(ROUTE).map(([k,v])=>[v,k])),roomOf=Object.fromEntries(Object.entries(ROOM).map(([k,v])=>[v,k]));
const toSlug=t=>t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f'’]/g,'').replace(/\+\+/g,'pp').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
/* names for the pages whose key is only an abbreviation. Filled when the contents have arrived */
const nice={h:{},e:{},r:DRN},plain_={h:{},e:{},r:{}};
function nameRoutes(G){
  for(const b of G.book)for(const e of b[3])nice.h[e[0]]=e[6];
  G.stages.forEach((s,i)=>nice.e['dsa'+i]='dsa-'+toSlug(s[0]));G.days.forEach((d,i)=>nice.e['m'+i]=toSlug(d[0]));
  for(const r in nice)for(const k in nice[r])plain_[r][nice[r][k]]=k;
}
/* pages that were removed lead to the nearest one that remains. A LeetCode number that has a full page here leads to it */
const GONE=/^\/(library|structures-and-algorithms|about|about-library|leetcode|cses|similar)(\/|$)/,byNo={},instead=(room,x)=>room==='leetcode'&&byNo[x]?'p-'+byNo[x]:room==='library'||room==='cses'||room==='leetcode'||room==='similar'?'dsa':room==='structures-and-algorithms'?'toolkit':'quality';
const pathOf=k=>{k=OLD[k]||k;if(/^[lxk]-/.test(k))k=instead(k[0]==='l'?'leetcode':'cses',k.slice(2));if(k in ROUTE)return '/'+ROUTE[k];const r=k[0],x=k.slice(2);return ROOM[r]&&k[1]==='-'?`/${ROOM[r]}/${encodeURIComponent(nice[r]?.[x]||x)}`:null};
const keyOf=p=>{let a;try{a=decodeURIComponent(p).replace(/^\/|\/$|\/?index\.html$/g,'').split('/')}catch{return 'lost'}if(GONE.test('/'+a[0]))return instead(a[0],a[1]);if(a.length===1)return byPath[a[0]]||'lost';const r=roomOf[a[0]],x=a[1];return r&&a.length===2&&x?r+'-'+(plain_[r]?.[x]||x):'lost'};
/* links are written with the key, as "#key". They get their real address before the reader sees them */
const fixLink=a=>{const h=a.getAttribute('href');if(h?.[0]==='#'){const p=pathOf(h.slice(1));if(p!==null)a.setAttribute('href',p)}},fixLinks=e=>{if(e.nodeType===1){if(e.matches('a[href^="#"]'))fixLink(e);e.querySelectorAll('a[href^="#"]').forEach(fixLink)}};
let named=false;const watchLinks=()=>{named=true;fixLinks(document.body);new MutationObserver(M=>{for(const m of M)for(const e of m.addedNodes)fixLinks(e)}).observe(document.body,{childList:true,subtree:true})};
/* an old address such as /#p-two-sum, from a bookmark */
const oldAddress=()=>{const h=location.hash.slice(1),p=h&&pathOf(h);if(p){history.replaceState(null,'',p);return true}return false};
