import crypto from 'node:crypto';import {promisify} from 'node:util';
const scrypt=promisify(crypto.scrypt);
export const sha=s=>crypto.createHash('sha256').update(s).digest('hex');
export const token=(n=32)=>crypto.randomBytes(n).toString('base64url');
export const ref=p=>p+'-'+Array.from(crypto.randomBytes(7),b=>'23456789ABCDEFGHJKLMNPQRSTUVWXYZ'[b%32]).join('');
const N={N:32768,r:8,p:1,maxmem:64*1024*1024};
export async function hashPw(p){const s=crypto.randomBytes(16);return 's1$'+s.toString('base64')+'$'+(await scrypt(p,s,32,N)).toString('base64')}
export async function checkPw(p,h){const [,s,k]=h.split('$');return crypto.timingSafeEqual(await scrypt(p,Buffer.from(s,'base64'),32,N),Buffer.from(k,'base64'))}
// AES-256-GCM. Layout: version(1) iv(12) tag(16) ciphertext. `ctx` ties a value to its use, so it can't be moved elsewhere.
export function vault(keyB64){
  const key=Buffer.from(keyB64,'base64');if(key.length!==32)throw new Error('DATA_KEY must be 32 bytes in base64');
  const seal=(buf,ctx)=>{const iv=crypto.randomBytes(12),c=crypto.createCipheriv('aes-256-gcm',key,iv).setAAD(Buffer.from(ctx));const b=Buffer.concat([c.update(buf),c.final()]);return Buffer.concat([Buffer.from([1]),iv,c.getAuthTag(),b])};
  const open=(b,ctx)=>{b=Buffer.from(b);if(b[0]!==1)throw new Error('unknown key version');const d=crypto.createDecipheriv('aes-256-gcm',key,b.subarray(1,13)).setAAD(Buffer.from(ctx)).setAuthTag(b.subarray(13,29));return Buffer.concat([d.update(b.subarray(29)),d.final()])};
  return {seal,open,enc:(v,ctx)=>v==null?null:seal(Buffer.from(JSON.stringify(v)),ctx).toString('base64'),dec:(v,ctx)=>v==null?null:JSON.parse(open(Buffer.from(v,'base64'),ctx).toString())};
}
