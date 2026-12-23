// Web Worker: runs the real server code and a real PostgreSQL (PGlite) with sample data only. Nothing leaves the phone.
// It must be a worker: older WebViews refuse to load database modules on the page's own thread.
import {PGlite} from '@electric-sql/pglite';import {init} from '../../server/init.js';import {createApp} from '../../server/app.js';import {seedDemo} from '../../server/demo-seed.js';import schema from '../../server/schema.sql';
let app;
async function start({name,key,fresh}){
  const raw=await PGlite.create('idb://'+name,{relaxedDurability:true,parsers:{1082:v=>v,20:Number}});
  const q=async(s,p)=>(await raw.query(s,p)).rows,db={q,exec:s=>raw.exec(s),tx:f=>raw.transaction(t=>f(async(s,p)=>(await t.query(s,p)).rows)),close:()=>raw.close()};
  await init(db,schema);app=createApp({db,dataKey:key,setupToken:'x',limits:false,demo:true});
  if(fresh){await seedDemo(()=>{let ck='';return async(m,p,b,h={})=>{const isB=b instanceof Uint8Array;const r=await app.handle({method:m,url:'/api'+p,headers:{'X-Zahi':'1',cookie:ck,...(b&&!isB?{'Content-Type':'application/json'}:{}),...h},body:b?(isB?Buffer.from(b):Buffer.from(JSON.stringify(b))):undefined});if(r.headers['set-cookie'])ck=r.headers['set-cookie'].split(';')[0];const j=JSON.parse(r.body.toString());if(r.status!==200)throw new Error(p+' '+j.en);return j}});await raw.syncToFs()}
  const tick=()=>app.locals.ctx.remind().catch(()=>{});tick();setInterval(tick,60000);
}
onmessage=async({data:{id,start:s,req}})=>{try{if(s){await start(s);return postMessage({id})}const r=await app.handle({...req,body:req.body?Buffer.from(req.body):undefined});postMessage({id,res:{status:r.status,headers:r.headers,body:new Uint8Array(r.body)}})}catch(e){postMessage({id,error:String(e?.message||e)})}};
postMessage({ready:true});
