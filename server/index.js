import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';import os from 'node:os';import {fileURLToPath} from 'node:url';
import {openDb} from './db.js';import {createApp} from './app.js';import {token,vault} from './crypto.js';
const root=path.join(path.dirname(fileURLToPath(import.meta.url)),'..'),env=process.env,dir=env.DATA_DIR||path.join(root,'data'),url=env.DATABASE_URL;
let key=env.DATA_KEY;
if(!key){if(url){console.error('DATA_KEY is required when DATABASE_URL is set. Create one with:  npm run new-key');process.exit(1)}
  fs.mkdirSync(dir,{recursive:true});const f=path.join(dir,'secret.key');
  if(!fs.existsSync(f)){if(fs.existsSync(path.join(dir,'pg'))){console.error('secret.key is missing but a database exists. Restore secret.key from your backup; without it health data cannot be read.');process.exit(1)}fs.writeFileSync(f,crypto.randomBytes(32).toString('base64'),{mode:0o600})}key=fs.readFileSync(f,'utf8').trim()}
const db=await openDb(url?{url}:{dir:path.join(dir,'pg')});
// Refuse to start with a different key: old health data would be unreadable and new data would be mixed.
{const v=vault(key),[k]=await db.q("select value from settings where key='key_check'");if(!k)await db.q("insert into settings values('key_check',$1)",[v.enc('ok','key')]);else try{v.dec(k.value,'key')}catch{console.error('This DATA_KEY / secret.key does not match this database. Use the original key.');process.exit(1)}}
const first=!(await db.q("select 1 from users where role='super_admin'")).length,setupToken=first?token(18):null;
const port=+(env.PORT||4600),secure=(env.PUBLIC_URL||'').startsWith('https:');
const app=createApp({db,dataKey:key,setupToken,secure,trustProxy:env.TRUST_PROXY==='1',demo:env.DEMO==='1'});
const host=env.HOST||(url?'0.0.0.0':'127.0.0.1');
const srv=app.listen(port,host,e=>{if(e){console.error('Could not start:',e.message);process.exit(1)}const base=env.PUBLIC_URL||`http://localhost:${port}`;console.log(`\nZahi Health is running:  ${base}`);
  if(host==='0.0.0.0'&&!url)for(const n of Object.values(os.networkInterfaces()).flat())if(n.family==='IPv4'&&!n.internal)console.log(`On your phone (same Wi-Fi):  http://${n.address}:${port}`);
  if(first)console.log(`\nFIRST RUN - open this link to create the Super Admin:\n${base}/#/setup/${setupToken}\n`)});
const tick=()=>app.locals.ctx.remind().catch(e=>console.error('reminders',e.message));tick();const timer=setInterval(tick,60000);
let stopping=false;for(const s of ['SIGINT','SIGTERM'])process.on(s,()=>{if(stopping)return;stopping=true;clearInterval(timer);srv.close();srv.closeAllConnections?.();db.close().finally(()=>process.exit(0))});
