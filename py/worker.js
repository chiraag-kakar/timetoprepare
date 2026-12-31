/* Python in the browser: Brython 3.15.1 (BSD-3-Clause, https://brython.info) with a reduced standard library */
self.window=self;let say=[];
console.log=(...a)=>{const t=a.join(' ').replace(/\n$/,'');if(say.length<40)say.push(t)};const quiet=()=>{};console.error=quiet;console.warn=quiet;console.info=quiet;console.debug=quiet;
importScripts('brython.js','stdlib.js');
self.at=i=>{say=[];postMessage({at:i})};self.now=0;self.many=n=>postMessage({many:n});self.emit=(i,j,ms)=>postMessage({i,j,ms,say:[...say]});
const words=x=>{let s;try{s=__BRYTHON__.error_trace(__BRYTHON__.exception(x))}catch{s=String(x?.message||x)}
  const l=s.trim().split('\n'),k=l.map((y,i)=>/solution\.py/.test(y)?i:-1).filter(i=>i>=0).pop();
  const n=k>=0?(l[k].match(/line (\d+)/)||[])[1]:0,last=l.filter(y=>/^\w[\w.]*(Error|Exception|Interrupt|Iteration)?\b.*/.test(y)).pop()||l.at(-1);return (n?'Line '+n+': ':'')+last};
/* large inputs come as JavaScript lists and become Python lists here. As Python source they would take far too long to read */
const B_=__BRYTHON__,conv=v=>Array.isArray(v)?B_.$list(v.map(conv)):v===null?B_.builtins.None:typeof v==='number'&&!Number.isInteger(v)?B_.fast_float(v):v;
onmessage=e=>{const {base,tail,code,data}=e.data;self.data_=()=>conv(data);let cur=-1;const at0=self.at;self.at=i=>{cur=i;at0(i)};
  self._src=code;
  try{__BRYTHON__.runPythonSource(base+'\nfrom browser import self as _host\n'+tail+'\n_G = dict(globals())\n_host.ready_()\n_G["__name__"] = "solution"\nexec(compile(_host._src, "solution.py", "exec"), _G)\n_host.go_()\n_frame(_G)\n','frame');postMessage({end:1})}
  catch(x){const t=words(x);postMessage(self.going?{i:Math.max(cur,0),err:t,say:[...say]}:{fatal:t,say:[...say]});postMessage({end:1})}};
self.ready_=()=>postMessage({ready:1});self.go_=()=>{self.going=true};
