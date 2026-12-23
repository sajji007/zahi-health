// Page side of the on-phone demo: starts the worker and sends the app's /api calls to it.
const NAME='zahi-demo-2',msg=document.getElementById('msg'),L=localStorage,wait=new Map();let n=0;
const w=new Worker('/engine.js',{type:'module'});
const send=m=>new Promise((y,x)=>{wait.set(++n,[y,x]);w.postMessage({id:n,...m})});
let up;const ready=new Promise((y,x)=>{up=y;wait.set(0,[y,x])});
// Messages sent before the worker has finished loading would be lost, so wait for its first one.
w.onmessage=({data})=>{if(data.ready){wait.delete(0);return up()}const p=wait.get(data.id);wait.delete(data.id);data.error?p[1](new Error(data.error)):p[0](data.res)};
w.onerror=e=>{for(const p of wait.values())p[1](new Error(e.message||'worker'));wait.clear()};
const wipe=()=>new Promise(y=>{const r=indexedDB.deleteDatabase('/pglite/'+NAME);r.onsuccess=r.onerror=r.onblocked=()=>y()});
async function start(){
  // Bookings in the sample data are for "tomorrow", so an old demo is rebuilt after 3 days.
  const fresh=L.demoReady!==NAME||Date.now()-Number(L.demoAt)>3*864e5||location.search==='?reset';
  if(fresh){msg.textContent='پہلی بار نمونہ تیار ہو رہا ہے، تقریباً ایک منٹ…';for(const k of ['demoReady','demoSid'])L.removeItem(k);await wipe();L.demoKey=btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(32))));L.demoAt=Date.now()}
  await ready;await send({start:{name:NAME,key:L.demoKey,fresh}});L.demoReady=NAME;
  if(location.search)history.replaceState(null,'',location.pathname+location.hash);
  const real=window.fetch.bind(window);
  window.fetch=async(url,o={})=>{const u=new URL(url,location.href);if(u.origin!==location.origin||!u.pathname.startsWith('/api/'))return real(url,o);let b=o.body;if(b instanceof Blob)b=new Uint8Array(await b.arrayBuffer());else if(b)b=new TextEncoder().encode(b);
    const r=await send({req:{method:o.method||'GET',url:u.pathname+u.search,headers:{...o.headers,cookie:L.demoSid||''},body:b}});const c=r.headers['set-cookie'];if(c)L.demoSid=c.split(';')[0];return new Response(r.body,{status:r.status,headers:{'Content-Type':r.headers['content-type']||''}})};
  document.getElementById('boot').remove();await import('/main.js');
}
start().catch(e=>{console.error(e);L.removeItem('demoReady');msg.textContent='نمونہ نہیں چل سکا۔ ایپ بند کر کے دوبارہ کھولیں، یا Play Store سے Android System WebView اپڈیٹ کریں۔ ('+(e.message||e)+')'});
