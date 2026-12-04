// Private alpha: only one native post-quantum age recipient, bounded binary inputs.
import {Encrypter,Decrypter,generateHybridIdentity,identityToRecipient} from 'age-encryption';
import {sealKey} from './seal.mjs';
import {openProtectedKey} from './open.mjs';
const MAX=8*1024*1024, MAX_CIPHER=MAX+8192;
const recipientPattern=/^age1pq1[023456789acdefghjklmnpqrstuvwxyz]{1952,1960}$/;
const identityPattern=/^AGE-SECRET-KEY-PQ-1[023456789ACDEFGHJKLMNPQRSTUVWXYZ]{58,100}$/;
function bounded(data,limit){if(!(data instanceof Uint8Array)||data.length>limit)throw Error('FILE_SIZE');}
function recipient(s){if(typeof s!=='string'||s.length>2048||!recipientPattern.test(s))throw Error('PQ_RECIPIENT_REQUIRED');return s;}
function identity(s){if(typeof s!=='string'||!identityPattern.test(s))throw Error('PQ_IDENTITY_REQUIRED');return s;}
function checkCipher(data){
  bounded(data,MAX_CIPHER);
  // One hybrid stanza only; reject classical, password, mixed and unsupported recipients before parsing.
  let end=0,count=0;
  for(let i=0;i<Math.min(data.length,2048);i++)if(data[i]===10&&++count===4){end=i+1;break;}
  if(!end)throw Error('AGE_PROFILE');
  const header=new TextDecoder('utf-8',{fatal:true}).decode(data.subarray(0,end));
  if(!/^age-encryption\.org\/v1\n-> mlkem768x25519 [A-Za-z0-9+/]{1494}\n[A-Za-z0-9+/]{43}\n--- [A-Za-z0-9+/]{43}\n$/.test(header))throw Error('AGE_PROFILE');
}
export async function generateFileIdentity(){
  const secret=identity(await generateHybridIdentity());
  const pub=recipient(await identityToRecipient(secret));
  const random=crypto.getRandomValues(new Uint8Array(32));
  const recovery=Array.from(random,x=>x.toString(16).padStart(2,'0')).join('');
  const bytes=new TextEncoder().encode(secret);
  try{return {recipient:pub,protectedIdentity:await sealKey(bytes,recovery),recoveryCode:recovery};}
  finally{random.fill(0);bytes.fill(0);}
}
export async function encryptFile(data,publicRecipient){
  bounded(data,MAX);
  const e=new Encrypter();e.addRecipient(recipient(publicRecipient));
  const encrypted=await e.encrypt(data);checkCipher(encrypted);return encrypted;
}
export async function decryptFile(data,protectedIdentity,recovery){
  checkCipher(data);
  const bytes=await openProtectedKey(protectedIdentity,recovery);
  try{
    const secret=identity(new TextDecoder('utf-8',{fatal:true}).decode(bytes));
    const d=new Decrypter();d.addIdentity(secret);
    const plain=await d.decrypt(data);
    bounded(plain,MAX);return plain;
  }finally{bytes.fill(0);}
}
