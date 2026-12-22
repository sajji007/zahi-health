// The few node:crypto calls the server uses, for the on-phone demo.
import {scrypt as sc,createSHA256} from 'hash-wasm';import {gcm} from '@noble/ciphers/aes.js';import {Buffer} from 'buffer';
const sha=await createSHA256();
const randomBytes=n=>Buffer.from(crypto.getRandomValues(new Uint8Array(n)));
const cc=Buffer.concat;
export default {randomBytes,
  createHash:()=>{const p=[];return {update(x){p.push(Buffer.from(x));return this},digest(){sha.init();sha.update(cc(p));return sha.digest('hex')}}},
  scrypt:(pw,salt,len,o,cb)=>sc({password:pw,salt,costFactor:o.N,blockSize:o.r,parallelism:o.p,hashLength:len,outputType:'binary'}).then(r=>cb(null,Buffer.from(r)),cb),
  timingSafeEqual:(a,b)=>{let d=a.length^b.length;for(let i=0;i<a.length;i++)d|=a[i]^b[i];return d===0},
  createCipheriv:(_,k,iv)=>{let aad,t;return {setAAD(a){aad=a;return this},update(b){const o=gcm(k,iv,aad).encrypt(b);t=Buffer.from(o.slice(-16));return Buffer.from(o.slice(0,-16))},final:()=>Buffer.alloc(0),getAuthTag:()=>t}},
  createDecipheriv:(_,k,iv)=>{let aad,t;return {setAAD(a){aad=a;return this},setAuthTag(x){t=x;return this},update:b=>Buffer.from(gcm(k,iv,aad).decrypt(cc([b,t]))),final:()=>Buffer.alloc(0)}}};
