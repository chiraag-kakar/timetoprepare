(()=>{
/* the judge: runs your JavaScript or Python in a worker, one test after another, and compares */
const JS_BASE=`
class ListNode{constructor(v=0,n=null){this.val=v;this.next=n}}
class TreeNode{constructor(v=0,l=null,r=null){this.val=v;this.left=l;this.right=r}}
class Node{constructor(v=0,x=null){this.val=v;this.next=Array.isArray(x)?null:x;this.random=null;this.neighbors=Array.isArray(x)?x:[]}}
const mk={L:a=>{const d=new ListNode();let c=d;for(const x of a)c=c.next=new ListNode(x);return d.next},
T:a=>{if(!a.length)return null;const r=new TreeNode(a[0]),q=[r];let i=1,h=0;while(i<a.length){const n=q[h++];if(a[i]!=null)q.push(n.left=new TreeNode(a[i]));i++;if(i<a.length&&a[i]!=null)q.push(n.right=new TreeNode(a[i]));i++}return r},
find:(r,v)=>!r?null:r.val===v?r:mk.find(r.left,v)||mk.find(r.right,v)};
const dl=n=>{const o=[];while(n&&o.length<1e5){o.push(n.val);n=n.next}return o};
const dt=r=>{const o=[],q=[r];for(let h=0;h<q.length&&o.length<1e5;h++){const n=q[h];if(!n){o.push(null);continue}o.push(n.val);q.push(n.left,n.right)}while(o.length&&o[o.length-1]===null)o.pop();return o};
`;
const JS_RUN=`onmessage=e=>{const {S,code,heap}=e.data,say=[];console.log=(...a)=>{if(say.length<40)say.push(a.map(x=>typeof x==='string'?x:JSON.stringify(x)).join(' '))};
  const words=x=>{const m=String(x&&x.stack||x).match(/<anonymous>:(\\d+)|eval.*?:(\\d+):\\d+\\)?$/m);return String(x&&x.message?x.name+': '+x.message:x)};
  let F;try{const cls=S.mode.startsWith('class');F=new Function('mk','ListNode','TreeNode','Node','dl','dt',(/class Heap\\b/.test(code)?'':heap+'\\n')+code+'\\n;return '+(cls?S.fn:'typeof '+S.fn+'==="function"?'+S.fn+':typeof Solution==="function"?(...a)=>new Solution().'+S.fn+'(...a):null'))(mk,ListNode,TreeNode,Node,dl,dt);if(!F)throw new Error('There is no function called '+S.fn)}catch(x){return postMessage({fatal:words(x)})}
  const put=(v,t,first)=>t==='ListNode*'?mk.L(v):t==='TreeNode*'?typeof v==='number'?mk.find(first,v):mk.T(v):t==='vector<ListNode*>'?v.map(mk.L):v;
  const get=(o,t)=>S.mode.includes('nodeval')?o&&o.val:t==='ListNode*'?dl(o):t==='TreeNode*'?dt(o):o;
  if(S.xjs){postMessage({at:0});try{const R=new Function('$F',S.fn,'mk','ListNode','TreeNode','Node','dl','dt',S.xjs)(F,F,mk,ListNode,TreeNode,Node,dl,dt);const out=r=>{r.forEach((v,i)=>postMessage({i,v:v===undefined?null:v,say}));postMessage({end:1})},no=x=>{postMessage({i:0,err:words(x),say});postMessage({end:1})};if(R&&R.then)R.then(out,no);else out(R)}catch(x){postMessage({i:0,err:words(x),say});postMessage({end:1})}return}
  for(let i=0;i<S.tests.length;i++){postMessage({at:i});say.length=0;const a=S.tests[i][0];let seen=0;const t0=performance.now();try{let v;
    if(S.mode.startsWith('class')){let o;v=a[0].map((k,j)=>{if(!j){o=new F(...a[1][0]);return null}const z=o[k](...a[1][j]);return z===undefined?null:z})}
    else{let f;const b=a.map((x,j)=>{let y=put(x,S.types[j],f);if(!j)f=y;if(S.big&&!i&&j<(S.reads||0))y=new Proxy(y,{get(t,k){if(typeof k==='string'&&k>='0'&&k<=':')seen++;return Reflect.get(t,k)}});return y}),z=F(...b);if(seen>2000)postMessage({many:seen});v=S.mode.includes('arg0')?get(b[0],S.types[0]):get(z,S.ret)}
    postMessage({i,v:v===undefined?null:v,ms:performance.now()-t0,say:[...say]})}catch(x){postMessage({i,err:words(x),say:[...say]})}}
  postMessage({end:1})}`;
/* the large test: build a big input, and let the best solution of this site say what is right */
const BIG=`onmessage=e=>{const {S,code,heap,help,g,c,n}=e.data;console.log=()=>{};try{const cls=S.mode.startsWith('class');
  const F=new Function('mk','ListNode','TreeNode','Node','dl','dt',(/class Heap\\b/.test(code)?'':heap+'\\n')+code+'\\n;return '+S.fn)(mk,ListNode,TreeNode,Node,dl,dt);
  const get=(o,t)=>S.mode.includes('nodeval')?o&&o.val:t==='ListNode*'?dl(o):t==='TreeNode*'?dt(o):o;
  /* the large input, and for some problems a second, random one: it catches answers that were only right by luck */
  postMessage({tests:[[g,n],...(c?[[c,800]]:[])].map(([g,n])=>{const make=()=>new Function('n',help+'return '+g)(n),a=make();let v;
  if(cls){let o;v=a[0].map((k,j)=>{if(!j){o=new F(...a[1][0]);return null}const z=o[k](...a[1][j]);return z===undefined?null:z})}
  else{let f;const b=a.map((x,j)=>{const t=S.types[j],y=t==='ListNode*'?mk.L(x):t==='TreeNode*'?typeof x==='number'?mk.find(f,x):mk.T(x):t==='vector<ListNode*>'?x.map(mk.L):x;if(!j)f=y;return y}),z=F(...b);v=S.mode.includes('arg0')?get(b[0],S.types[0]):get(z,S.ret)}
  return [make(),v===undefined?null:v]})})}catch(x){postMessage({err:String(x).slice(0,120)})}}`;
const big=(js,e,heap,help,g,n)=>g.x?Promise.resolve({...e,big:1,xjs:`const N=${n};`+g.x[0],xpy:`N = ${n}\n`+g.x[1],tests:(g.want||[true]).map(w=>[[],w])}):new Promise(ok=>{
  const u=URL.createObjectURL(new Blob([JS_BASE+BIG],{type:'text/javascript'})),w=new Worker(u),end=r=>{clearTimeout(k);w.terminate();URL.revokeObjectURL(u);ok(r)},k=setTimeout(()=>end(null),15000);
  w.onerror=()=>end(null);w.onmessage=m=>end(m.data.err?null:{...e,big:1,free:g.free,reads:g.reads,tests:m.data.tests});
  w.postMessage({S:{fn:e.fn,mode:e.mode,types:e.types||[],ret:e.ret},code:js,heap,help,g:g.g,c:g.c,n})});
/* the same frame in Python */
const PY_BASE=`from typing import List, Dict, Set, Tuple, Optional, Any, Union, Callable, Iterator, Iterable, Deque, DefaultDict, Counter as _C
from collections import *
import collections, heapq, bisect, math, functools, itertools, random, string, re, operator
from heapq import *
from bisect import *
from functools import *
from itertools import *
from math import inf, gcd, sqrt, ceil, floor, log, log2
class ListNode:
    def __init__(self, val=0, next=None): self.val, self.next = val, next
class TreeNode:
    def __init__(self, val=0, left=None, right=None): self.val, self.left, self.right = val, left, right
class Node:
    def __init__(self, val=0, next=None, random=None, neighbors=None): self.val, self.next, self.random, self.neighbors = val, next, random, neighbors or []
def mkL(a):
    d = c = ListNode()
    for x in a: c.next = ListNode(x); c = c.next
    return d.next
def mkT(a):
    if not a: return None
    r = TreeNode(a[0]); q = [r]; i = 1; h = 0
    while i < len(a):
        n = q[h]; h += 1
        if a[i] is not None: n.left = TreeNode(a[i]); q.append(n.left)
        i += 1
        if i < len(a) and a[i] is not None: n.right = TreeNode(a[i]); q.append(n.right)
        i += 1
    return r
def find(r, v): return None if not r else r if r.val == v else find(r.left, v) or find(r.right, v)
def dl(n):
    o = []
    while n and len(o) < 100000: o.append(n.val); n = n.next
    return o
def dt(r):
    o = []; q = [r]
    for n in q:
        if len(o) >= 100000: break
        if not n: o.append(None); continue
        o.append(n.val); q += [n.left, n.right]
    while o and o[-1] is None: o.pop()
    return o
`;
const PY_TAIL=`
def _js(v):
    if v is None: return 'null'
    if v is True: return 'true'
    if v is False: return 'false'
    if isinstance(v, (int, float)): return 'null' if v != v or v in (inf, -inf) else repr(v)
    if isinstance(v, str): return _host.JSON.stringify(v)
    if isinstance(v, dict): return _js(list(v))
    if isinstance(v, (list, tuple, set, frozenset, collections.deque)) or hasattr(v, '__iter__'): return '[' + ','.join(_js(x) for x in v) + ']'
    return _host.JSON.stringify('<' + type(v).__name__ + '>')
class _Seen(list):
    n = 0
    def _add(self, k): _Seen.n += k
    def __getitem__(self, k):
        _Seen.n += len(range(*k.indices(len(self)))) if isinstance(k, slice) else 1
        return list.__getitem__(self, k)
    def __iter__(self):
        _Seen.n += len(self)
        return list.__iter__(self)
    def __contains__(self, x):
        _Seen.n += len(self)
        return list.__contains__(self, x)
    def index(self, *a):
        _Seen.n += len(self)
        return list.index(self, *a)
    def __add__(self, o):
        _Seen.n += len(self)
        return list(list.__iter__(self)) + list(o)
def _put(v, t, first): return mkL(v) if t == 'ListNode*' else (find(first, v) if isinstance(v, int) else mkT(v)) if t == 'TreeNode*' else [mkL(x) for x in v] if t == 'vector<ListNode*>' else v
def _get(o, t): return (o.val if o else None) if 'nodeval' in _mode else dl(o) if t == 'ListNode*' else dt(o) if t == 'TreeNode*' else o
def _frame(G):
    cls = _mode.startswith('class')
    if cls or _fn in G and 'Solution' not in G:
        if _fn not in G: raise NameError('There is no ' + ('class' if cls else 'function') + ' called ' + _fn)
        F = G[_fn]
    elif 'Solution' in G: F = lambda *a: getattr(G['Solution'](), _fn)(*a)
    else: raise NameError('There is no function called ' + _fn)
    if _custom:
        R = []; H = dict(G); H.update({'R': R, 'F': F})
        exec(_custom, H)
        for i, v in enumerate(R): _host.emit(i, _js(v), 0)
        return
    for i in range(len(_tests)):
        _host.at(i)
        a = _tests[i]; t0 = _host.performance.now()
        if cls:
            o = F(*a[1][0]); v = [None]
            for k, z in zip(a[0][1:], a[1][1:]): v.append(getattr(o, k)(*z))
        else:
            b = []
            for j, x in enumerate(a): b.append(_put(x, _types[j], b[0] if b else None))
            if i == 0:
                for j in range(_reads): b[j] = _Seen(b[j])
            z = F(*b)
            if _Seen.n > 2000 and i == 0: _host.many(_Seen.n)
            v = _get(b[0], _types[0]) if 'arg0' in _mode else _get(z, _ret)
        _host.emit(i, _js(v), _host.performance.now() - t0)
`;
const pyLit=v=>v===null||v===undefined?'None':v===true?'True':v===false?'False':Array.isArray(v)?'['+v.map(pyLit).join(', ')+']':typeof v==='string'?JSON.stringify(v).replace(/[\u007f-\uffff]/g,c=>'\\u'+c.charCodeAt(0).toString(16).padStart(4,'0')):String(v);
/* answers that may come in another order, and questions with several right answers */
const key_=x=>JSON.stringify(x),by_=(a,b)=>key_(a)<key_(b)?-1:1;
const tidy_=(v,m)=>!Array.isArray(v)?v:m.includes('sort2')?v.map(x=>Array.isArray(x)?[...x].sort(by_):x).sort(by_):m.includes('sort')?[...v].sort(by_):v;
const same_=(a,b)=>typeof a==='number'&&typeof b==='number'?Math.abs(a-b)<1e-5:Array.isArray(a)&&Array.isArray(b)?a.length===b.length&&a.every((x,i)=>same_(x,b[i])):a===b;
const ALSO={reorganizeString:(a,w,g)=>typeof g==='string'&&g.length===w.length&&[...g].sort().join()===[...a[0]].sort().join()&&[...g].every((c,i)=>c!==g[i-1]),
  longestDupSubstring:(a,w,g)=>typeof g==='string'&&g.length===w.length&&a[0].indexOf(g)!==a[0].lastIndexOf(g),
  minRemoveToMakeValid:(a,w,g)=>{if(typeof g!=='string'||g.length!==w.length)return false;let n=0,i=0;for(const c of g){n+=c==='('?1:c===')'?-1:0;if(n<0)return false}for(const c of a[0])if(c===g[i])i++;return !n&&i===g.length&&g.replace(/[()]/g,'')===a[0].replace(/[()]/g,'')},
  longestPalindrome:(a,w,g)=>typeof g==='string'&&g.length===w.length&&a[0].includes(g)&&g===[...g].reverse().join(''),
  findOrder:(a,w,g)=>{if(!Array.isArray(g)||g.length!==w.length||new Set(g).size!==g.length)return false;const p=new Map(g.map((x,i)=>[x,i]));return a[1].every(([x,y])=>p.get(y)<p.get(x))},
  alienOrder:(a,w,g)=>{if(typeof g!=='string'||[...g].sort().join('')!==[...w].sort().join(''))return false;return a[0].every((x,i,A)=>{if(!i)return true;const u=A[i-1];for(let k=0;k<Math.min(u.length,x.length);k++)if(u[k]!==x[k])return g.indexOf(u[k])<g.indexOf(x[k]);return u.length<=x.length})}};
const right=(S,i,g)=>{if(S.free)return true;const w=S.tests[i][1];return same_(tidy_(g,S.mode),tidy_(w,S.mode))||!!ALSO[S.fn]?.(S.tests[i][0],w,g)};
let runner=null;
/* gives back {rows:[{i,ok,got,err,ms,say}],fatal,late}; tell(done,total) while it works */
function judge(lang,code,S,heap,tell=()=>{},lim=lang==='py'?8000:4000){
  runner?.terminate();const py=lang==='py';
  const w=runner=py?new Worker('/py/worker.js'):new Worker(URL.createObjectURL(new Blob([JS_BASE+JS_RUN],{type:'text/javascript'})));
  return new Promise(done=>{const rows=[];let at=0,t=0;const n=S.tests.length;
    let many=0;const end=x=>{clearTimeout(t);w.terminate();if(runner===w)runner=null;done({rows,many,...x})},arm=ms=>{clearTimeout(t);t=setTimeout(()=>end({late:at}),ms)};
    w.onmessage=e=>{const d=e.data;if(d.ready)return arm(S.big?lim+2000:8000);if(d.fatal)return end({fatal:d.fatal,say:d.say});if(d.end)return end({});if('many' in d){many=d.many;return}if('at' in d){at=d.at;return arm(lim)}
      const g=typeof d.j==='string'?JSON.parse(d.j):d.v;rows.push({i:d.i,ok:!d.err&&right(S,d.i,g),got:g,err:d.err,ms:d.ms,say:d.say});tell(rows.length,n);if(d.err&&py)end({})};
    w.onerror=e=>{e.preventDefault?.();end({fatal:e.message||'The code could not be started.'})};
    if(py){arm(40000);w.postMessage({base:PY_BASE,tail:`_reads = ${S.big&&S.reads||0}\n_tests = ${S.big?'_host.data_()':pyLit(S.tests.map(x=>x[0]))}\n_types = ${pyLit(S.types||[])}\n_ret = ${pyLit(S.ret)}\n_mode = ${pyLit(S.mode)}\n_fn = ${pyLit(S.fn)}\n_custom = ${pyLit(S.xpy?S.xpy.replaceAll('$F','F'):null)}\n`+PY_TAIL,code,data:S.big?S.tests.map(x=>x[0]):null})}
    else{arm(S.big?15000:5000);w.postMessage({S:{big:S.big,reads:S.reads,fn:S.fn,mode:S.mode,types:S.types,ret:S.ret,xjs:S.xjs,tests:S.tests.map(x=>[x[0]])},code,heap})}
  });
}
/* C++ cannot run here. This makes a whole program with the tests, and a link that opens it in Compiler Explorer. */
const cppAll=(code,S,pre)=>pre+'\n// ---------- your code\n'+code+'\n\n// ---------- the tests\n'+S.cpp+'\n';
async function explorer(src){
  const s=JSON.stringify({sessions:[{id:1,language:'c++',source:src,compilers:[],executors:[{compiler:{id:'g132',libs:[],options:'-std=c++17 -O1'}}]}]});
  const z=new Uint8Array(await new Response(new Blob([s]).stream().pipeThrough(new CompressionStream('deflate'))).arrayBuffer());
  let b='';for(const x of z)b+=String.fromCharCode(x);return 'https://godbolt.org/clientstate/'+encodeURIComponent(btoa(b));
}

const CPP_PRE="#include <bits/stdc++.h>\nusing namespace std;\nstruct ListNode{int val;ListNode*next;ListNode():val(0),next(nullptr){}ListNode(int x):val(x),next(nullptr){}ListNode(int x,ListNode*n):val(x),next(n){}};\nstruct TreeNode{int val;TreeNode*left,*right;TreeNode():val(0),left(nullptr),right(nullptr){}TreeNode(int x):val(x),left(nullptr),right(nullptr){}TreeNode(int x,TreeNode*l,TreeNode*r):val(x),left(l),right(r){}};\nstruct Node{int val;Node*next=nullptr,*random=nullptr;vector<Node*>neighbors;Node(int v=0):val(v){}};\nconst int NUL=-987654;\nListNode* mkL(vector<int> a){ListNode d,*c=&d;for(int x:a){c->next=new ListNode(x);c=c->next;}return d.next;}\nTreeNode* mkT(vector<int> a){if(a.empty())return nullptr;auto r=new TreeNode(a[0]);queue<TreeNode*>q;q.push(r);size_t i=1;while(i<a.size()){auto n=q.front();q.pop();if(a[i]!=NUL){n->left=new TreeNode(a[i]);q.push(n->left);}i++;if(i<a.size()&&a[i]!=NUL){n->right=new TreeNode(a[i]);q.push(n->right);}i++;}return r;}\nTreeNode* findN(TreeNode*r,int v){if(!r||r->val==v)return r;auto l=findN(r->left,v);return l?l:findN(r->right,v);}\nstring D(int x){return to_string(x);}string D(long long x){return to_string(x);}string D(bool b){return b?\"true\":\"false\";}string D(double d){ostringstream o;o<<setprecision(12)<<d;return o.str();}\nstring D(const string&s){string o=\"\\\"\";for(char c:s){if(c=='\"'||c=='\\\\')o+='\\\\';o+=c;}return o+\"\\\"\";}string D(char c){return D(string(1,c));}\ntemplate<class T>string D(const vector<T>&v){string o=\"[\";for(size_t i=0;i<v.size();i++){if(i)o+=\",\";T t=v[i];o+=D(t);}return o+\"]\";}\nstring D(ListNode*n){vector<int>o;while(n){o.push_back(n->val);n=n->next;}return D(o);}\nstring DT(TreeNode*r){vector<string>o;queue<TreeNode*>q;q.push(r);while(!q.empty()){auto n=q.front();q.pop();if(!n){o.push_back(\"null\");continue;}o.push_back(to_string(n->val));q.push(n->left);q.push(n->right);}while(!o.empty()&&o.back()==\"null\")o.pop_back();string s=\"[\";for(size_t i=0;i<o.size();i++){if(i)s+=\",\";s+=o[i];}return s+\"]\";}\nstring D(TreeNode*r){return DT(r);}\ntemplate<class T>void tidy(vector<T>&v){sort(v.begin(),v.end());}\ntemplate<class T>void tidy2(vector<vector<T>>&v){for(auto&x:v)sort(x.begin(),x.end());sort(v.begin(),v.end());}\nint good=0,all_=0;\nvoid check(const string&got,const string&want){all_++;if(got==want)good++;else cout<<\"Test \"<<all_<<\": got \"<<got<<\", expected \"<<want<<\"\\n\";}\n";
Object.assign(globalThis,{judge,big,cppAll,explorer,CPP_PRE});
})();
