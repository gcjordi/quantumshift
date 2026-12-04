// Private alpha only. Generates fresh synthetic evaluation key pairs locally.
import {ml_kem768} from '@noble/post-quantum/ml-kem.js';
import {ml_dsa65} from '@noble/post-quantum/ml-dsa.js';
import {sealKey} from './age-protection/seal.mjs';
const profiles=Object.freeze({
  'ML-KEM-768':{engine:ml_kem768,oid:[0x60,0x86,0x48,1,0x65,3,4,4,2],seed:64,size:1184},
  'ML-DSA-65':{engine:ml_dsa65,oid:[0x60,0x86,0x48,1,0x65,3,4,3,0x12],seed:32,size:1952}
});
function cat(...xs){const out=new Uint8Array(xs.reduce((n,x)=>n+x.length,0));let p=0;for(const x of xs){out.set(x,p);p+=x.length;}return out;}
function der(tag,body){const n=body.length;if(n>65535)throw Error('LENGTH');return cat(n<128?[tag,n]:n<256?[tag,0x81,n]:[tag,0x82,n>>8,n&255],body);}
function pem(bytes){const b64=btoa(String.fromCharCode(...bytes));return '-----BEGIN PUBLIC KEY-----\n'+b64.match(/.{1,64}/g).join('\n')+'\n-----END PUBLIC KEY-----\n';}
export async function generateProtectedPair(name){
  if(!Object.hasOwn(profiles,name)||!globalThis.isSecureContext||!globalThis.crypto?.getRandomValues)throw Error('UNSUPPORTED');
  const p=profiles[name],scratch=[];
  const keep=x=>{scratch.push(x);return x;};
  try{
    const seed=keep(crypto.getRandomValues(new Uint8Array(p.seed)));
    const recovery=keep(crypto.getRandomValues(new Uint8Array(32)));
    const password=Array.from(recovery,x=>x.toString(16).padStart(2,'0')).join('');
    const keys=p.engine.keygen(seed);keep(keys.secretKey);
    if(keys.publicKey.length!==p.size)throw Error('KEY_LENGTH');
    const alg=der(0x30,der(0x06,p.oid));
    const choice=keep(der(0x80,seed)),octets=keep(der(0x04,choice));
    const pkcs8=keep(der(0x30,cat([2,1,0],alg,octets)));
    const publicDer=der(0x30,cat(alg,der(0x03,cat([0],keys.publicKey))));
    const sealed=await sealKey(pkcs8,password);
    return {publicPem:pem(publicDer),protectedKey:sealed,recoveryCode:password,algorithm:name};
  }finally{for(const x of scratch)x.fill(0);}
}
