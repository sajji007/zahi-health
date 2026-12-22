import express from 'express';import path from 'node:path';import {fileURLToPath} from 'node:url';
import {sha,token,ref,hashPw,checkPw,vault} from './crypto.js';
import * as U from './util.js';import care from './care.js';import org from './org.js';import admin from './admin.js';
const {E,str,opt,int,pick,phone,password,denied,missing,bad}=U;
const here=path.dirname(fileURLToPath(import.meta.url));
export const POLICY='draft-1';const DAYS=14;
export function createApp({db,dataKey,setupToken=null,secure=false,trustProxy=false,limits=true,demo=false}){
  const {q,tx}=db,v=vault(dataKey),app=express();
  app.disable('x-powered-by');if(trustProxy)app.set('trust proxy',1);
  const C={q,tx,v,app,ref,demo};
  C.audit=(req,action,entity=null,id=null,meta=null,run=q)=>run('insert into audit_logs(user_id,role,action,entity,entity_id,meta,ip) values($1,$2,$3,$4,$5,$6,$7)',[req.user?.id??null,req.user?.role??null,action,entity,id,meta?JSON.stringify(meta):null,req.ip]);
  C.notify=(uid,en,ur,link=null,run=q)=>uid?run('insert into notifications(user_id,en,ur,link) values($1,$2,$3,$4)',[uid,en,ur,link]):null;
  C.setting=async(k,run=q)=>(await run('select value from settings where key=$1',[k]))[0]?.value;
  C.auth=(...roles)=>(req,_,next)=>{if(!req.user)throw new E(401,'login','Please log in first.','پہلے لاگ اِن کریں۔');if(req.user.must_change&&!['/api/auth/password','/api/auth/logout'].includes(req.path))throw new E(403,'must_change','Set a new password first.','پہلے نیا پاس ورڈ لگائیں۔');if(roles.length&&!roles.includes(req.user.role))throw denied();next()};
  // Which facility may this user act for, and as what? owner | receptionist | support
  C.facility=async(req,id,levels=['owner'],run=q)=>{id=int(id,1,2e9,'Facility');const [f]=await run('select * from facilities where id=$1',[id]);if(!f)throw missing();
    let lv=f.owner_user_id===req.user.id?'owner':null;if(!lv&&(await run('select 1 from staff where user_id=$1 and facility_id=$2',[req.user.id,id])).length)lv=req.user.role;
    if(!levels.includes(lv))throw denied();return f};
  C.myFacilityIds=async req=>(await q('select id from facilities where owner_user_id=$1 union select facility_id from staff where user_id=$1',[req.user.id])).map(x=>x.id);
  C.patient=async(req,id,run=q)=>{const [p]=await run('select * from patients where id=$1 and owner_user_id=$2 and active',[int(id,1,2e9,'Patient'),req.user.id]);if(!p)throw missing();return p};
  C.LIVE=a=>`${a}.status='verified' and ${a}.licence_expiry>=(now() at time zone 'Asia/Karachi')::date`;

  app.use((req,res,next)=>{res.set({'Content-Security-Policy':"default-src 'self'; img-src 'self' blob: data:; style-src 'self'; script-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'",'X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','Permissions-Policy':'geolocation=(self), camera=(), microphone=()','X-Frame-Options':'DENY'});if(secure)res.set('Strict-Transport-Security','max-age=31536000');if(req.path.startsWith('/api/'))res.set('Cache-Control','no-store');next()});
  app.use(express.json({limit:'100kb'}));
  // Custom header blocks cross-site form posts (no CORS is enabled).
  app.use('/api',(req,_,next)=>{if(!['GET','HEAD'].includes(req.method)&&req.get('X-Zahi')!=='1')throw new E(403,'csrf','Blocked request.','درخواست روک دی گئی۔');req.body??={};next()});
  app.use('/api',async(req,_,next)=>{const t=/(?:^|;\s*)zsid=([\w-]+)/.exec(req.headers.cookie||'')?.[1];if(t){const [u]=await q("select u.id,u.role,u.name,u.phone,u.city_id,u.lang,u.must_change,u.deletion_requested_at from sessions s join users u on u.id=s.user_id where s.token_hash=$1 and s.expires_at>now() and u.status='active'",[sha(t)]);if(u){req.user=u;req.sid=sha(t)}}next()});
  const hits=new Map();setInterval(()=>{const n=Date.now();for(const [k,h] of hits)if(h.t<n)hits.delete(k)},60000).unref?.();
  const limit=(name,max,sec)=>(req,_,next)=>{if(!limits)return next();const k=name+req.ip,n=Date.now();let h=hits.get(k);if(!h||h.t<n)hits.set(k,h={c:0,t:n+sec*1000});if(++h.c>max)throw new E(429,'slow','Too many attempts. Try again in a few minutes.','بہت زیادہ کوششیں۔ چند منٹ بعد دوبارہ کریں۔');next()};
  C.limit=limit;
  const cookie=(res,t,age)=>res.append('Set-Cookie',`zsid=${t}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${age}${secure?'; Secure':''}`);
  const login=async(res,uid)=>{const t=token();await q("insert into sessions(token_hash,user_id,expires_at) values($1,$2,now()+make_interval(days=>$3))",[sha(t),uid,DAYS]);cookie(res,t,DAYS*86400)};
  C.newUser=async(t,b,role)=>{const ph=phone(b.phone);if((await t('select 1 from users where phone=$1',[ph])).length)throw new E(409,'exists','This mobile number is already registered.','یہ موبائل نمبر پہلے سے رجسٹر ہے۔');
    const [u]=await t('insert into users(role,name,phone,password_hash,city_id,must_change) values($1,$2,$3,$4,$5,$6) returning id',[role,str(b.name,80,'Name'),ph,await hashPw(password(b.password)),b.city_id?int(b.city_id,1,1e6,'City'):null,!!b.must_change]);return u.id};
  C.newFacility=async(t,uid,b)=>(await t('insert into facilities(owner_user_id,parent_id,type,name,city_id,address,phone,licence_no) values($1,$2,$3,$4,$5,$6,$7,$8) returning id',[uid,b.parent_id||null,pick(b.type,['hospital','clinic','laboratory','diagnostic','pharmacy'],'Type'),str(b.facility_name,120,'Facility name'),int(b.city_id,1,1e6,'City'),str(b.address,250,'Address'),str(b.facility_phone||b.phone,20,'Phone'),str(b.licence_no,60,'Licence number')]))[0].id;

  app.post('/api/auth/setup',limit('setup',10,600),async(req,res)=>{
    if(!setupToken||req.body.token!==setupToken)throw new E(403,'setup','This setup link is not valid.','یہ سیٹ اپ لنک درست نہیں۔');
    const id=await tx(async t=>{if((await t("select 1 from users where role='super_admin'")).length)throw new E(409,'setup','Super Admin already exists.','سپر ایڈمن پہلے سے موجود ہے۔');return C.newUser(t,req.body,'super_admin')});
    await C.audit(req,'super_admin_created','user',id);await login(res,id);res.json({ok:true})});
  app.post('/api/auth/register',limit('reg',10,3600),async(req,res)=>{
    const b=req.body,role=pick(b.role,['patient','doctor','facility'],'Account type');
    if(b.accept!==true)throw bad('Please accept the privacy notice.','رازداری کا نوٹس قبول کریں۔');
    const id=await tx(async t=>{const id=await C.newUser(t,b,role);
      await t('insert into consents(user_id,kind,version,ip) values($1,$2,$3,$4)',[id,'privacy',POLICY,req.ip]);
      if(role==='patient')await t("insert into patients(owner_user_id,name,phone) values($1,$2,$3)",[id,str(b.name,80,'Name'),phone(b.phone)]);
      if(role==='doctor'){const pm=str(b.pmdc_no,30,'PMDC number').toUpperCase();if((await t('select 1 from doctors where pmdc_no=$1',[pm])).length)throw new E(409,'exists','This PMDC number is already registered.','یہ PMDC نمبر پہلے سے رجسٹر ہے۔');
        await t('insert into doctors(id,specialty_id,qualifications,pmdc_no,experience,city_id,gender) values($1,$2,$3,$4,$5,$6,$7)',[id,int(b.specialty_id,1,1e6,'Specialty'),str(b.qualifications,200,'Qualifications'),pm,int(b.experience??0,0,70,'Experience'),int(b.city_id,1,1e6,'City'),b.gender?pick(b.gender,['male','female'],'Gender'):null])}
      if(role==='facility')await C.newFacility(t,id,b);return id});
    await C.audit(req,'registered','user',id,{role});await login(res,id);res.json({ok:true})});
  const dummy=hashPw('not-a-real-password');
  app.post('/api/auth/login',limit('login',30,600),async(req,res)=>{
    const wrong=()=>new E(401,'wrong','Mobile number or password is wrong.','موبائل نمبر یا پاس ورڈ غلط ہے۔');let ph;try{ph=phone(req.body.phone)}catch{throw wrong()}
    const [u]=await q("select id,password_hash,status,locked_until>now() locked from users where phone=$1",[ph]);
    const ok=await checkPw(String(req.body.password??'').slice(0,200),u?.password_hash??await dummy);
    if(u?.locked)throw new E(429,'locked','Too many wrong passwords. Try again in 15 minutes.','کئی بار غلط پاس ورڈ۔ 15 منٹ بعد کوشش کریں۔');
    if(!u||!ok||u.status!=='active'){if(u&&!ok)await q("update users set failed=case when failed>=7 then 0 else failed+1 end, locked_until=case when failed>=7 then now()+interval '15 minutes' end where id=$1",[u.id]);await C.audit(req,'login_failed','user',u?.id??null);throw wrong()}
    await q('update users set failed=0,locked_until=null where id=$1',[u.id]);await login(res,u.id);req.user={id:u.id};await C.audit(req,'login','user',u.id);res.json({ok:true})});
  app.post('/api/auth/logout',C.auth(),async(req,res)=>{await q('delete from sessions where token_hash=$1',[req.sid]);cookie(res,'',0);res.json({ok:true})});
  app.post('/api/auth/password',C.auth(),limit('pw',10,600),async(req,res)=>{const [u]=await q('select password_hash from users where id=$1',[req.user.id]);if(!await checkPw(String(req.body.current??''),u.password_hash))throw bad('Current password is wrong.','موجودہ پاس ورڈ غلط ہے۔');
    await q('update users set password_hash=$2,must_change=false where id=$1',[req.user.id,await hashPw(password(req.body.password))]);await q('delete from sessions where user_id=$1 and token_hash<>$2',[req.user.id,req.sid]);await C.audit(req,'password_changed','user',req.user.id);res.json({ok:true})});
  app.get('/api/me',async(req,res)=>{if(!req.user)return res.json({user:null});const o={user:req.user};
    o.unread=(await q('select count(*)::int n from notifications where user_id=$1 and read_at is null',[req.user.id]))[0].n;
    if(['doctor','facility','receptionist','support'].includes(req.user.role))o.facilities=await q('select id,name,type,status,city_id from facilities where owner_user_id=$1 or id=(select facility_id from staff where user_id=$1) order by id',[req.user.id]);res.json(o)});
  app.put('/api/me',C.auth(),async(req,res)=>{await q('update users set lang=$2 where id=$1',[req.user.id,pick(req.body.lang,['ur','en'],'Language')]);res.json({ok:true})});
  app.post('/api/me/deletion',C.auth(),async(req,res)=>{await q('update users set deletion_requested_at=case when $2 then now() end where id=$1',[req.user.id,req.body.cancel!==true]);await C.audit(req,req.body.cancel?'deletion_withdrawn':'deletion_requested','user',req.user.id);res.json({ok:true})});
  app.get('/api/notifications',C.auth(),async(req,res)=>{const r=await q('select id,en,ur,link,read_at,created_at from notifications where user_id=$1 order by id desc limit 60',[req.user.id]);await q('update notifications set read_at=now() where user_id=$1 and read_at is null',[req.user.id]);res.json(r)});
  app.get('/api/complaints',C.auth(),async(req,res)=>res.json(await q('select id,subject,body,status,reply,created_at from complaints where user_id=$1 order by id desc',[req.user.id])));
  app.post('/api/complaints',C.auth(),limit('cmp',10,3600),async(req,res)=>{await q('insert into complaints(user_id,subject,body) values($1,$2,$3)',[req.user.id,str(req.body.subject,120,'Subject'),str(req.body.body,2000,'Details')]);res.json({ok:true})});
  app.get('/api/health',async(_,res)=>{await q('select 1');res.json({ok:true})});

  care(C);org(C);admin(C,{hashPw,token});
  app.use('/api',()=>{throw missing()});
  app.use(express.static(path.join(here,'../public'),{setHeaders:r=>r.set('Cache-Control','no-cache')}));
  app.use((err,req,res,_)=>{
    if(err instanceof E)return res.status(err.status).json({error:err.code,en:err.en,ur:err.ur});
    if(err.type==='entity.too.large')return res.status(413).json({error:'large',en:'File is too large (max 8 MB).',ur:'فائل بہت بڑی ہے (زیادہ سے زیادہ 8 MB)۔'});
    if(['23503','22P02','22003'].includes(err.code)||err.type?.startsWith('entity'))return res.status(400).json({error:'invalid',en:'Some information is not valid.',ur:'کچھ معلومات درست نہیں۔'});
    if(err.code==='23505')return res.status(409).json({error:'exists',en:'This already exists.',ur:'یہ پہلے سے موجود ہے۔'});
    const id=token(6);console.error(new Date().toISOString(),id,req.method,req.route?.path??'-',err.code??'',err.message);res.status(500).json({error:'server',en:`Something went wrong. Code: ${id}`,ur:`کچھ خرابی ہوئی۔ کوڈ: ${id}`})});
  // Reminders: in-app, about 24 h and 2 h before. The flag update makes sure each is sent once.
  C.remind=async()=>{for(const [col,h] of [['reminded_2',2],['reminded_24',24]]){
    const rows=await q(`update appointments a set ${col}=true${h===2?',reminded_24=true':''} from patients p,doctors d,users u where p.id=a.patient_id and d.id=a.doctor_id and u.id=d.id and a.status='booked' and not a.${col} and a.starts_at>now() and a.starts_at<now()+make_interval(hours=>$1) returning p.owner_user_id uid,u.name,a.starts_at`,[h]);
    for(const r of rows)await C.notify(r.uid,`Reminder: appointment with Dr ${r.name}, ${U.when(r.starts_at)}.`,`یاد دہانی: ڈاکٹر ${r.name} سے اپائنٹمنٹ، ${U.when(r.starts_at)}`,'#/appointments')}
    await q('delete from sessions where expires_at<now()')};
  app.locals.ctx=C;return app;
}
