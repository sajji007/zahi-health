export class E extends Error{constructor(status,code,en,ur){super(en);Object.assign(this,{status,code,en,ur})}}
export const bad=(en,ur)=>new E(400,'invalid',en,ur);
export const denied=()=>new E(403,'forbidden','You do not have permission for this.','آپ کو اس کی اجازت نہیں۔');
export const missing=()=>new E(404,'not_found','Not found.','نہیں ملا۔');
export const str=(v,max,label,min=1)=>{v=typeof v==='string'?v.trim():'';if(v.length<min)throw bad(`${label}: please fill this in.`,`${label}: یہ خانہ بھریں۔`);if(v.length>max)throw bad(`${label}: too long (max ${max}).`,`${label}: بہت لمبا ہے۔`);return v};
export const opt=(v,max,label)=>v==null||v===''?'':str(v,max,label);
export const int=(v,min,max,label)=>{const n=typeof v==='number'?v:/^-?\d+$/.test(String(v??'').trim())?Number(v):NaN;if(!Number.isInteger(n)||n<min||n>max)throw bad(`${label}: enter a number from ${min} to ${max}.`,`${label}: ${min} سے ${max} تک عدد لکھیں۔`);return n};
export const pick=(v,list,label)=>{if(!list.includes(v))throw bad(`${label}: choose a valid option.`,`${label}: درست انتخاب کریں۔`);return v};
export const day=(v,label)=>{const d=new Date(v+'T00:00:00Z');if(!/^\d{4}-\d\d-\d\d$/.test(v??'')||isNaN(d)||d.toISOString().slice(0,10)!==v)throw bad(`${label}: enter a valid date.`,`${label}: درست تاریخ لکھیں۔`);return v};
export const phone=v=>{let p=String(v??'').replace(/[\s\-()]/g,'').replace(/^(\+92|0092|92)(?=3\d{9}$)/,'0');if(!/^03\d{9}$/.test(p))throw bad('Mobile number must look like 03001234567.','موبائل نمبر 03001234567 جیسا ہونا چاہیے۔');return p};
export const password=v=>{v=String(v??'');if(v.length<8||v.length>200)throw bad('Password must be at least 8 characters.','پاس ورڈ کم از کم 8 حروف کا ہو۔');return v};
// Pakistan is UTC+5 all year (no daylight saving).
export const at=(d,min)=>new Date(Date.parse(d+'T00:00:00+05:00')+min*60000);
export const pkDay=(d=new Date())=>new Date(+d+5*3600e3).toISOString().slice(0,10);
export const addDays=(d,n)=>new Date(Date.parse(d+'T00:00:00Z')+n*864e5).toISOString().slice(0,10);
export const when=d=>new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Karachi',day:'numeric',month:'short',hour:'numeric',minute:'2-digit',hour12:true}).format(new Date(d));
export const sniff=b=>b.subarray(0,5).toString()==='%PDF-'?'application/pdf':b[0]===0xff&&b[1]===0xd8&&b[2]===0xff?'image/jpeg':b.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]))?'image/png':null;
