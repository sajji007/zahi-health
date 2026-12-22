// Development demo. Uses its own folder (data-demo), never the real database, and every name is marked as a sample.
import path from 'node:path';import fs from 'node:fs';import {fileURLToPath} from 'node:url';
if(process.env.NODE_ENV==='production'||process.env.DATABASE_URL){console.error('Demo data is only for development. Refusing.');process.exit(1)}
const dir=path.join(path.dirname(fileURLToPath(import.meta.url)),'../data-demo');process.env.DATA_DIR=dir;process.env.DEMO='1';
fs.rmSync(dir,{recursive:true,force:true});fs.mkdirSync(dir,{recursive:true});
const {openDb}=await import('../server/db.js'),{createApp}=await import('../server/app.js'),{seedDemo,PW}=await import('../server/demo-seed.js'),crypto=(await import('node:crypto')).default;
const key=crypto.randomBytes(32).toString('base64');fs.writeFileSync(path.join(dir,'secret.key'),key,{mode:0o600});
const db=await openDb({dir:path.join(dir,'pg')}),app=createApp({db,dataKey:key,setupToken:'x',limits:false,demo:true});const s=await new Promise(r=>{const s=app.listen(0,'127.0.0.1',()=>r(s))});const base=`http://127.0.0.1:${s.address().port}/api`;
const C=()=>{let ck='';return async(m,p,b,hd={})=>{const f=Buffer.isBuffer(b);const r=await fetch(base+p,{method:m,headers:{'X-Zahi':'1',cookie:ck,...(b&&!f?{'Content-Type':'application/json'}:{}),...hd},body:b?(f?b:JSON.stringify(b)):undefined});if(r.headers.get('set-cookie'))ck=r.headers.get('set-cookie').split(';')[0];const j=await r.json();if(!r.ok)throw new Error(p+' '+j.en);return j}};
await seedDemo(C);
s.closeAllConnections();s.close();await db.close();
console.log(`\nDEMO logins (password for all: ${PW})\n  Super Admin 03000000001\n  Doctor      03000000002\n  Hospital    03000000003\n  Patient     03000000004\n  Laboratory  03000000008`);
await import('../server/index.js');
