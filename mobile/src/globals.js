import {Buffer} from 'buffer';
// The browser Buffer package has no 'base64url'.
const ts=Buffer.prototype.toString;Buffer.prototype.toString=function(e,...a){return e==='base64url'?ts.call(this,'base64').replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,''):ts.call(this,e,...a)};
globalThis.Buffer=Buffer;
