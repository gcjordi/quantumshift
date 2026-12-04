import { ml_kem768 } from '@noble/post-quantum/ml-kem.js';
import { ml_dsa65 } from '@noble/post-quantum/ml-dsa.js';
const eq=(a,b)=>a.length===b.length && a.every((v,i)=>v===b[i]);
const requireOK=(x)=>{if(!x)throw Error('SELF_TEST_FAILED');};
export function portableTrial(name){
  if(!globalThis.crypto?.getRandomValues)throw Error('NO_CSPRNG');
  const scratch=[];
  const keep=x=>{scratch.push(x);return x;};
  try {
    if(name==='ML-KEM-768'){
      const keys=ml_kem768.keygen(keep(crypto.getRandomValues(new Uint8Array(64))));
      keep(keys.secretKey);
      const {cipherText,sharedSecret}=ml_kem768.encapsulate(keys.publicKey,keep(crypto.getRandomValues(new Uint8Array(32))));
      keep(sharedSecret);
      const actual=keep(ml_kem768.decapsulate(cipherText,keys.secretKey));
      requireOK(keys.publicKey.length===1184 && cipherText.length===1088 && sharedSecret.length===32 && eq(actual,sharedSecret));
      const altered=cipherText.slice();altered[0]^=1;
      requireOK(!eq(keep(ml_kem768.decapsulate(altered,keys.secretKey)),sharedSecret));
    }else if(name==='ML-DSA-65'){
      const keys=ml_dsa65.keygen(keep(crypto.getRandomValues(new Uint8Array(32))));
      keep(keys.secretKey);
      const msg=crypto.getRandomValues(new Uint8Array(32));
      const sig=ml_dsa65.sign(msg,keys.secretKey);
      requireOK(keys.publicKey.length===1952 && sig.length===3309 && ml_dsa65.verify(sig,msg,keys.publicKey));
      msg[0]^=1;
      requireOK(!ml_dsa65.verify(sig,msg,keys.publicKey));
    }else throw Error('UNSUPPORTED');
    return {name,engine:'noble-post-quantum@0.7.1',passed:true};
  }finally{for(const x of scratch)x.fill(0);}
}
