import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
import {init} from './init.js';
const here=path.dirname(fileURLToPath(import.meta.url));
export async function openDb({url,dir}={}){
  let q,tx,exec,close;
  if(url){
    const pg=(await import('pg')).default;pg.types.setTypeParser(1082,v=>v);pg.types.setTypeParser(20,Number);
    const pool=new pg.Pool({connectionString:url,max:10});pool.on('error',e=>console.error('db pool',e.message));
    q=async(s,p)=>(await pool.query(s,p)).rows;exec=s=>pool.query(s);close=()=>pool.end();
    tx=async f=>{const c=await pool.connect();try{await c.query('BEGIN');const r=await f(async(s,p)=>(await c.query(s,p)).rows);await c.query('COMMIT');return r}catch(e){await c.query('ROLLBACK').catch(()=>{});throw e}finally{c.release()}};
  }else{
    const {PGlite}=await import('@electric-sql/pglite');if(dir)fs.mkdirSync(path.dirname(dir),{recursive:true});
    const db=await PGlite.create(dir||undefined,{parsers:{1082:v=>v,20:Number}});
    q=async(s,p)=>(await db.query(s,p)).rows;exec=s=>db.exec(s);close=()=>db.close();
    tx=f=>db.transaction(t=>f(async(s,p)=>(await t.query(s,p)).rows));
  }
  await init({q,tx,exec},fs.readFileSync(path.join(here,'schema.sql'),'utf8'));
  return {q,tx,close};
}
