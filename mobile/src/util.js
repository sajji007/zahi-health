export const promisify=f=>(...a)=>new Promise((y,x)=>f(...a,(e,r)=>e?x(e):y(r)));
