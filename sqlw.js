/* SQL runs here, in its own thread, so that an endless query can be stopped. The engine is SQLite, compiled for the browser (sql.js) */
importScripts('vendor/sql-wasm.js');
const engine=initSqlJs({locateFile:f=>'vendor/'+f});
const run=(E,ddl,q)=>{const db=new E.Database();try{db.run(ddl);const R=db.exec(q);if(!R.length)return {cols:[],rows:[]};const z=R[R.length-1];return {cols:z.columns,rows:z.values}}finally{db.close()}};
onmessage=async e=>{const {sets,code,want}=e.data;let E;try{E=await engine}catch(x){return postMessage({fatal:'The SQL engine did not load. Check your connection.'})}
  postMessage({ready:1});const out=[];
  for(const ddl of sets){let w=null;try{if(want)w=run(E,ddl,want)}catch(x){return postMessage({fatal:'Our own solution failed: '+x.message})}
    try{out.push({got:run(E,ddl,code),want:w})}catch(x){out.push({err:String(x.message||x),want:w});break}}
  postMessage({out})};
