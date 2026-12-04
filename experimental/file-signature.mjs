// Experimental pure ML-DSA-65, empty context, detached raw signature.
import {ml_dsa65} from '@noble/post-quantum/ml-dsa.js';
import {openProtectedKey} from './age-protection/open.mjs';
const fromHex=h=>Uint8Array.from(h.match(/../g),v=>parseInt(v,16));
const privatePrefix=fromHex('3034020100300b060960864801650304031204228020');
const publicPrefix=fromHex('308207b2300b0609608648016503040312038207a100');
const max=8*1024*1024;
function exactPrefix(data,prefix,size){
  if(!(data instanceof Uint8Array)||data.length!==prefix.length+size||!prefix.every((v,i)=>data[i]===v))throw Error('KEY_FORMAT');
  return data.subarray(prefix.length);
}
function publicKey(pem){
  if(typeof pem!=='string'||pem.length>4096)throw Error('KEY_FORMAT');
  const m=pem.trim().match(/^-----BEGIN PUBLIC KEY-----\r?\n([A-Za-z0-9+/=\r\n]+)\r?\n-----END PUBLIC KEY-----$/);
  if(!m)throw Error('KEY_FORMAT');
  const b64=m[1].replace(/[\r\n]/g,'');
  if(!/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(b64))throw Error('KEY_FORMAT');
  return exactPrefix(Uint8Array.from(atob(b64),x=>x.charCodeAt(0)),publicPrefix,1952);
}
function checkMessage(msg){if(!(msg instanceof Uint8Array)||msg.length>max)throw Error('FILE_SIZE');}
export async function signFile(msg,protectedKey,recovery){
  checkMessage(msg);
  const der=await openProtectedKey(protectedKey,recovery);
  let keys;
  try{
    keys=ml_dsa65.keygen(exactPrefix(der,privatePrefix,32));
    const signature=ml_dsa65.sign(msg,keys.secretKey);
    if(signature.length!==3309||!ml_dsa65.verify(signature,msg,keys.publicKey))throw Error('SELF_TEST_FAILED');
    return signature;
  }finally{der.fill(0);keys?.secretKey.fill(0);}
}
export function verifyFile(msg,signature,pem){
  checkMessage(msg);
  const key=publicKey(pem);
  if(!(signature instanceof Uint8Array)||signature.length!==3309)return false;
  try{return ml_dsa65.verify(signature,msg,key);}catch{return false;}
}
