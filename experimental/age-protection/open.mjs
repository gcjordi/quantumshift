import {Decrypter} from 'age-encryption';
// Narrow acceptance policy: only this application's binary age scrypt profile.
// Validate resource bounds before calling the external KDF.
export async function openProtectedKey(ciphertext,recovery){
  if(!(ciphertext instanceof Uint8Array)||ciphertext.length>16384||ciphertext.length<100)throw Error('KEY_FORMAT');
  if(typeof recovery!=='string'||!/^[a-f0-9]{64}$/.test(recovery))throw Error('RECOVERY_FORMAT');
  const prefix=new TextDecoder('utf-8',{fatal:true}).decode(ciphertext.subarray(0,Math.min(220,ciphertext.length)).slice(0,findHeaderEnd(ciphertext)));
  if(!/^age-encryption\.org\/v1\n-> scrypt [A-Za-z0-9+/]{22} 18\n[A-Za-z0-9+/]{43}\n--- [A-Za-z0-9+/]{43}\n$/.test(prefix))throw Error('KEY_PROFILE');
  const d=new Decrypter();d.addPassphrase(recovery);return d.decrypt(ciphertext);
}
function findHeaderEnd(bytes){
  let count=0;
  for(let i=0;i<Math.min(220,bytes.length);i++)if(bytes[i]===10&&++count===4)return i+1;
  throw Error('KEY_FORMAT');
}
