// Core: escaping, language, API, dialogs, router.
class Raw{constructor(s){this.s=s}toString(){return this.s}}
const esc=x=>x==null||x===false||x===true?'':x instanceof Raw?x.s:Array.isArray(x)?x.map(esc).join(''):String(x).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
export const h=(s,...v)=>new Raw(s.reduce((a,x,i)=>a+x+(i<v.length?esc(v[i]):''),''));
export const S={me:null,meta:null,facs:[],unread:0,fid:null,lang:'ur'};
try{S.lang=localStorage.getItem('lang')==='en'?'en':'ur'}catch{}
export const t=(en,ur)=>S.lang==='en'?en:ur;
export const n=(o,k='name')=>o?.[k+'_'+S.lang]??'';
export const $=(s,r=document)=>r.querySelector(s);
export const rs=x=>x===0?t('Free','مفت'):h`<bdi>Rs ${Number(x).toLocaleString('en-PK')}</bdi>`;
const F=(o,l)=>new Intl.DateTimeFormat(l||(S.lang==='en'?'en-GB':'ur-PK-u-nu-latn'),{timeZone:'Asia/Karachi',...o});
export const time=d=>F({hour:'numeric',minute:'2-digit',hour12:true},'en-US').format(new Date(d));
export const date=d=>F({weekday:'short',day:'numeric',month:'short',year:'numeric'}).format(new Date(d));
export const dt=d=>h`${date(d)}، <bdi>${time(d)}</bdi>`;
export const fmt=F;export const mins=m=>time(Date.UTC(2024,0,1,0,m)-5*36e5);
export const today=(add=0)=>new Date(Date.now()+5*36e5+add*864e5).toISOString().slice(0,10);
export const tel=p=>p?h`<a href="tel:${p}"><bdi>${p}</bdi></a>`:'';
export const DAYS=()=>S.lang==='en'?['Sun','Mon','Tue','Wed','Thu','Fri','Sat']:['اتوار','پیر','منگل','بدھ','جمعرات','جمعہ','ہفتہ'];
export const dr=x=>t('Dr ','ڈاکٹر ')+x;
export const opts=(l,sel,blank)=>h`${blank!=null?h`<option value="">${blank}</option>`:''}${l.map(([v,x])=>h`<option value="${v}" ${String(v)===String(sel??'')?new Raw('selected'):''}>${x}</option>`)}`;
export const attr=(ok,a)=>ok?new Raw(a):'';
export const cityOpts=()=>S.meta.cities.map(c=>[c.id,n(c)]);
let tt;export function toast(m,bad){const e=$('#toast');e.textContent=m;e.className='on'+(bad?' x':'');clearTimeout(tt);tt=setTimeout(()=>e.className='',bad?5500:3000)}
export async function api(m,p,b,hd={}){let r;const file=b instanceof Blob;try{r=await fetch('/api'+p,{method:m,headers:{'X-Zahi':'1',...(b&&!file?{'Content-Type':'application/json'}:{}),...hd},body:b?(file?b:JSON.stringify(b)):undefined})}catch{throw {msg:t('No internet connection.','انٹرنیٹ نہیں چل رہا۔')}}
  const j=await r.json().catch(()=>({}));if(!r.ok){if(j.error==='login'&&S.me){S.me=null;go('/login')}if(j.error==='must_change')go('/password');throw {msg:j[S.lang]||j.en||t('Something went wrong.','کچھ خرابی ہوئی۔'),code:j.error}}return j}
export const get=p=>api('GET',p),post=(p,b={},hd)=>api('POST',p,b,hd),put=(p,b,hd)=>api('PUT',p,b,hd),del=p=>api('DELETE',p);
export const go=p=>{if(location.hash==='#'+p)render();else location.hash=p};
// ---- forms in a dialog. field: {k,l,type,o(ptions),v(alue),req,hint}
export const field=f=>{const r=attr(f.req,'required'),v=f.v??'';if(f.type==='check')return h`<label class="c"><input type="checkbox" name="${f.k}" ${attr(f.v,'checked')} ${r}><span>${f.l}</span></label>`;
  const i=f.type==='select'?h`<select class="field" name="${f.k}" ${r}>${opts(f.o,v,f.blank)}</select>`:f.type==='area'?h`<textarea class="field" name="${f.k}" maxlength="${f.max||2000}" ${r}>${v}</textarea>`:h`<input class="field" name="${f.k}" type="${f.type||'text'}" value="${v}" ${r} ${attr(f.type==='number','min="0" inputmode="numeric"')} ${attr(f.type==='tel','inputmode="tel" dir="ltr"')} ${attr(f.type==='file','accept="application/pdf,image/jpeg,image/png"')} ${f.min?h`min="${f.min}"`:''} ${f.maxd?h`max="${f.maxd}"`:''} ${f.ac?h`autocomplete="${f.ac}"`:''} ${f.ph?h`placeholder="${f.ph}"`:''}>`;
  return h`<label class="f">${f.l}${i}${f.hint?h`<small>${f.hint}</small>`:''}</label>`};
export const values=form=>{const o={};for(const e of form.elements)if(e.name)o[e.name]=e.type==='checkbox'?e.checked:e.type==='file'?e.files[0]:e.value;return o};
export function dialog(title,body,submit,label){const d=$('#dlg');d.innerHTML=h`<form class="g" method="dialog"><h2>${title}</h2>${body}<div class="row">${submit?h`<button class="btn" value="ok">${label||t('Save','محفوظ کریں')}</button>`:''}<button class="btn o" type="button" data-close>${t('Close','بند کریں')}</button></div></form>`;
  $('[data-close]',d).onclick=()=>d.close();const f=$('form',d);f.onsubmit=async e=>{e.preventDefault();if(!submit)return d.close();const b=$('button[value=ok]',f);b.disabled=true;try{const r=await submit(values(f),f);if(r!==false)d.close()}catch(x){toast(x.msg||String(x),true);if(!x.msg)console.error(x)}b.disabled=false};d.showModal();return d}
export const ask=(title,fields,submit,label,intro)=>dialog(title,h`${intro||''}${fields.map(field)}`,submit,label);
export const sure=(q,f,label)=>dialog(q,'',f,label||t('Yes','جی ہاں'));
export const upload=(p,file,title)=>{if(!file)throw {msg:t('Choose a file.','فائل چنیں۔')};if(file.size>8*1048576)throw {msg:t('File is too large (max 8 MB).','فائل بہت بڑی ہے (زیادہ سے زیادہ 8 MB)۔')};return api('POST',p,file,{'Content-Type':'application/octet-stream','X-File-Name':encodeURIComponent(file.name),...(title?{'X-Title':encodeURIComponent(title)}:{})})};
// ---- pages register themselves here: path -> async (params, query) => Raw | {html, on}
export const pages={},acts={};
const I={home:'M4 11l8-7 8 7v9H4z',cal:'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4',rec:'M6 3h9l4 4v14H6zM9 12h7M9 16h7',more:'M4 7h16M4 12h16M4 17h16',clock:'M12 3a9 9 0 100 18 9 9 0 000-18zM12 7v5l3 2',build:'M4 21V8l8-5 8 5v13zM10 21v-6h4v6',check:'M4 12l5 5L20 6',money:'M3 6h18v12H3zM12 9a3 3 0 100 6 3 3 0 000-6',lab:'M9 3h6M10 3v6l-5 10h14l-5-10V3',user:'M12 4a4 4 0 100 8 4 4 0 000-8zM4 21c0-5 16-5 16 0'};
const ic=k=>h`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${I[k]}"/></svg>`;
function navItems(){const r=S.me?.role,m=['/more',t('More','مزید'),'more'],H=['/',t('Home','ہوم'),'home'],A=['/appointments',t('Appointments','اپائنٹمنٹ'),'cal'];const ty=S.facs.map(f=>f.type);
  if(!r)return [H,['/doctors',t('Doctors','ڈاکٹر'),'user'],['/labs',t('Lab tests','لیب ٹیسٹ'),'lab'],['/login',t('Log in','لاگ اِن'),'check']];
  if(r==='patient')return [H,A,['/records',t('Records','ریکارڈ'),'rec'],['/labs',t('Lab','لیب'),'lab'],m];
  if(r==='doctor')return [H,A,['/timetable',t('Timings','اوقات'),'clock'],['/facility',t('Clinic','کلینک'),'build'],m];
  if(r==='super_admin')return [H,['/verify',t('Verify','تصدیق'),'check'],['/users',t('Users','صارف'),'user'],['/money',t('Money','رقم'),'money'],m];
  if(r==='city_admin')return [H,['/verify',t('Verify','تصدیق'),'check'],['/monitor',t('Appointments','اپائنٹمنٹ'),'cal'],m];
  const w=[];if(ty.some(x=>['hospital','clinic','diagnostic'].includes(x)))w.push(A);if(ty.some(x=>['laboratory','diagnostic','hospital'].includes(x)))w.push(['/lab-work',t('Lab','لیب'),'lab']);if(ty.includes('pharmacy'))w.push(['/pharmacy-work',t('Orders','آرڈر'),'rec']);return [H,...w,['/facility',t('Setup','سیٹ اپ'),'build'],m]}
let seq=0;
export async function render(){const id=++seq;document.documentElement.lang=S.lang;document.documentElement.dir=S.lang==='ur'?'rtl':'ltr';
  let [path,qs]=(location.hash.slice(1)||'/').split('?');const seg=path.split('/').filter(Boolean);let key='/'+(seg[0]||'');if(S.me?.must_change)key='/password';
  const shell=c=>h`<header class="top"><div><a class="brand" href="#/"><img src="/icon.svg" alt="">Zahi Health</a><a class="i sos" href="#/emergency">${t('Emergency','ایمرجنسی')}</a>${S.me?h`<a class="i" href="#/notifications" aria-label="${t('Notifications','اطلاعات')}"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M6 16V11a6 6 0 0112 0v5l2 2H4zM10 21h4"/></svg>${S.unread?h`<span class="dot">${S.unread}</span>`:''}</a>`:''}<button data-act="lang">${S.lang==='ur'?'EN':'اردو'}</button></div></header>${S.meta?.demo?h`<div class="demo">${t('DEMO: all names here are samples, not real','نمونہ: یہاں سب نام فرضی ہیں، اصلی نہیں')}</div>`:''}<nav>${navItems().map(([p,l,i])=>h`<a href="#${p}" class="${p===key?'on':''}" ${attr(p===key,'aria-current="page"')}>${ic(i)}<span>${l}</span></a>`)}</nav><main>${c}</main>`;
  const draw=c=>{if(id!==seq)return false;$('#app').innerHTML=shell(c);return true};
  if(!$('main'))draw(h`<p class="load">${t('Loading…','لوڈ ہو رہا ہے…')}</p>`);
  try{const p=pages[key];if(!p){draw(h`<h1>${t('Page not found','صفحہ نہیں ملا')}</h1><a class="btn" href="#/">${t('Home','ہوم')}</a>`);return}
    if(p.roles&&(!S.me||(p.roles.length&&!p.roles.includes(S.me.role)))){if(!S.me){S.back=location.hash.slice(1);return go('/login')}return go('/')}
    const r=await p(seg.slice(1),new URLSearchParams(qs));const o=r?.html?r:{html:r};if(o.html&&draw(o.html)){o.on?.($('main'));if(render.last!==path)scrollTo(0,0);render.last=path}
  }catch(e){if(!e.msg)console.error(e);draw(h`<div class="note x">${e.msg||t('Something went wrong.','کچھ خرابی ہوئی۔')}</div><button class="btn o" data-act="retry">${t('Try again','دوبارہ کوشش کریں')}</button>`)}}
export async function loadMe(){const r=await get('/me');S.me=r.user;S.unread=r.unread||0;S.facs=r.facilities||[];if(!S.facs.some(f=>f.id===S.fid))S.fid=S.facs[0]?.id??null}
export async function loadMeta(){S.meta=await get('/public/meta')}
export const page=(p,roles,f)=>{f.roles=roles;pages[p]=f};
acts.lang=async()=>{S.lang=S.lang==='ur'?'en':'ur';try{localStorage.setItem('lang',S.lang)}catch{}if(S.me)put('/me',{lang:S.lang}).catch(()=>{});render()};
acts.retry=async()=>{try{await boot()}catch{}};acts.print=()=>window.ZahiApp?ZahiApp.print():window.print();acts.appHome=()=>ZahiApp.home();
// Inside the Android app the WebView can't open files itself, so hand them to the phone.
document.addEventListener('click',async e=>{const a=e.target.closest('a[href^="/api/files/"]');if(!a||!window.ZahiApp)return;e.preventDefault();try{const r=await fetch(a.getAttribute('href'));if(!r.ok)throw 0;const b=new Uint8Array(await r.arrayBuffer()),m=r.headers.get('Content-Type');let s='';for(let i=0;i<b.length;i+=32768)s+=String.fromCharCode(...b.subarray(i,i+32768));ZahiApp.openFile(btoa(s),m)}catch{toast(t('Could not open the file.','فائل نہیں کھل سکی۔'),true)}});
document.addEventListener('click',async e=>{const b=e.target.closest('[data-act]');if(!b)return;e.preventDefault();const d=b.disabled!==undefined;if(d)b.disabled=true;try{await acts[b.dataset.act](b.dataset,b)}catch(x){toast(x.msg||t('Something went wrong.','کچھ خرابی ہوئی۔'),true);if(!x.msg)console.error(x)}if(d)b.disabled=false});
export const done=(m)=>{toast(m||t('Saved.','محفوظ ہو گیا۔'));return render()};
export async function boot(){try{await loadMeta();await loadMe()}catch(e){if(!S.meta){$('#app').innerHTML=h`<main><div class="note x">${e.msg||t('Something went wrong.','کچھ خرابی ہوئی۔')}</div><button class="btn" data-act="retry">${t('Try again','دوبارہ کوشش کریں')}</button></main>`;return}}render()}
addEventListener('hashchange',async()=>{if($('#dlg').open)$('#dlg').close();if(S.me)get('/me').then(r=>{S.unread=r.unread||0}).catch(()=>{});render()});
