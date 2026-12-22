// Runs the real server code and a real PostgreSQL (PGlite) inside the app, with sample data only. Nothing leaves the phone.
import {PGlite} from '@electric-sql/pglite';import {init} from '../../server/init.js';import {createApp} from '../../server/app.js';import {seedDemo} from '../../server/demo-seed.js';import schema from '../../server/schema.sql';import crypto from 'node:crypto';
const NAME='zahi-demo-1',msg=document.getElementById('msg'),L=localStorage;
const wipe=()=>new Promise(y=>{const r=indexedDB.deleteDatabase('/pglite/'+NAME);r.onsuccess=r.onerror=r.onblocked=()=>y()});
// Bookings in the sample data are for "tomorrow", so an old demo is rebuilt after 3 days.
async function start(){
  const fresh=L.demoReady!=='1'||Date.now()-Number(L.demoAt)>3*864e5||location.search==='?reset';
  if(fresh){msg.textContent='پہلی بار نمونہ تیار ہو رہا ہے، تقریباً ایک منٹ…';for(const k of ['demoReady','demoSid'])L.removeItem(k);await wipe();L.demoKey=crypto.randomBytes(32).toString('base64');L.demoAt=Date.now()}
  const raw=await PGlite.create('idb://'+NAME,{relaxedDurability:true,parsers:{1082:v=>v,20:Number}});
  const q=async(s,p)=>(await raw.query(s,p)).rows,db={q,exec:s=>raw.exec(s),tx:f=>raw.transaction(t=>f(async(s,p)=>(await t.query(s,p)).rows)),close:()=>raw.close()};
  await init(db,schema);const app=createApp({db,dataKey:L.demoKey,setupToken:'x',limits:false,demo:true});
  const call=async(m,path,body,headers,ck)=>{const isB=body instanceof Uint8Array;return app.handle({method:m,url:'/api'+path,headers:{'X-Zahi':'1',cookie:ck,...(body&&!isB?{'Content-Type':'application/json'}:{}),...headers},body:body?(isB?Buffer.from(body):Buffer.from(JSON.stringify(body))):undefined})};
  if(fresh){await seedDemo(()=>{let ck='';return async(m,p,b,h={})=>{const r=await call(m,p,b,h,ck);if(r.headers['set-cookie'])ck=r.headers['set-cookie'].split(';')[0];const j=JSON.parse(r.body.toString());if(r.status!==200)throw new Error(p+' '+j.en);return j}});await raw.syncToFs();L.demoReady='1'}
  const real=window.fetch.bind(window);
  window.fetch=async(url,o={})=>{const u=new URL(url,location.href);if(u.origin!==location.origin||!u.pathname.startsWith('/api/'))return real(url,o);let b=o.body;if(b instanceof Blob)b=Buffer.from(await b.arrayBuffer());else if(b)b=Buffer.from(b);
    const r=await app.handle({method:o.method||'GET',url:u.pathname+u.search,headers:{...o.headers,cookie:L.demoSid||''},body:b});const c=r.headers['set-cookie'];if(c)L.demoSid=c.split(';')[0];return new Response(r.body,{status:r.status,headers:{'Content-Type':r.headers['content-type']||''}})};
  const tick=()=>app.locals.ctx.remind().catch(()=>{});tick();setInterval(tick,60000);
  document.getElementById('boot').remove();await import('/main.js');
}
start().catch(e=>{console.error(e);localStorage.removeItem('demoReady');msg.textContent='نمونہ نہیں چل سکا۔ ایپ بند کر کے دوبارہ کھولیں، یا Play Store سے Android System WebView اپڈیٹ کریں۔ ('+(e.message||e)+')'});
