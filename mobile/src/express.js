// A tiny in-page stand-in for the parts of Express the server uses. The demo runs the same route code as the real server.
import {Buffer} from 'buffer';
const rx=p=>{const k=[];return [new RegExp('^'+p.replace(/:(\w+)/g,(_,n)=>(k.push(n),'([^/]+)'))+'$'),k]};
export default function express(){const L=[],app={locals:{},disable(){},set(){},use(p,...f){if(typeof p!=='string'){f=[p,...f];p='/'}for(const x of f)L.push({pre:p==='/'?'':p,f:x});return app}};
  for(const m of ['get','post','put','delete'])app[m]=(p,...f)=>{const [r,k]=rx(p);L.push({m:m.toUpperCase(),r,k,fs:f});return app};
  app.handle=({method,url,headers={},body})=>new Promise(done=>{const u=new URL(url,'https://x'),hd={};for(const [k,v] of Object.entries(headers))hd[k.toLowerCase()]=v;
    const req={method,path:u.pathname,query:Object.fromEntries(u.searchParams),headers:hd,get:n=>hd[n.toLowerCase()],rawBody:body,ip:'phone',params:{}},out={status:200,headers:{}};
    const res={set(a,b){if(typeof a==='object')for(const k in a)res.set(k,a[k]);else out.headers[a.toLowerCase()]=b;return res},append:(k,v)=>res.set(k,v),status(s){out.status=s;return res},json(o){res.set('content-type','application/json');out.body=Buffer.from(JSON.stringify(o));done(out)},end(b){out.body=b||Buffer.alloc(0);done(out)}};
    (async()=>{let err=null;const run=f=>new Promise((y,x)=>{let n=false;const next=e=>{n=true;e?x(e):y(true)};Promise.resolve().then(()=>f(req,res,next)).then(()=>{if(!n&&out.body)y(false)},x)});
      for(const l of L){try{if(l.fs){if(err||l.m!==method)continue;const g=l.r.exec(req.path);if(!g)continue;req.params=Object.fromEntries(l.k.map((k,i)=>[k,decodeURIComponent(g[i+1])]));for(const f of l.fs)if(!await run(f))return}
        else if(l.f.length===4){if(err){l.f(err,req,res);return}}else if(!err&&req.path.startsWith(l.pre)){if(!await run(l.f))return}}catch(e){err=e}}
      out.status=404;res.end()})()});
  return app}
const cap=l=>parseInt(l)*(/mb/.test(l)?1048576:1024);
express.json=()=>(q,_,n)=>{if(/json/.test(q.get('content-type')||'')&&q.rawBody)q.body=JSON.parse(q.rawBody.toString());n()};
express.raw=o=>(q,_,n)=>{const b=q.rawBody||Buffer.alloc(0);if(b.length>cap(o.limit))return n(Object.assign(new Error('large'),{type:'entity.too.large'}));q.body=b;n()};
express.static=()=>(q,r,n)=>n();
