import {test} from 'node:test';
import assert from 'node:assert/strict';
import {generateKeyPairSync,createPublicKey,encapsulate,decapsulate,sign,verify,randomBytes} from 'node:crypto';
import {ml_kem768} from '@noble/post-quantum/ml-kem.js';
import {ml_dsa65} from '@noble/post-quantum/ml-dsa.js';
import {portableTrial} from './portable.mjs';
function nativePub(raw,reference,size){
  const der=reference.export({type:'spki',format:'der'});
  assert.equal(raw.length,size);
  const key=createPublicKey({type:'spki',format:'der',key:Buffer.concat([der.subarray(0,-size),raw])});
  assert.deepEqual(key.export({type:'spki',format:'der'}).subarray(-size),Buffer.from(raw));
  return key;
}
for(const name of ['ML-KEM-768','ML-DSA-65'])test('portable roundtrip '+name,()=>assert.equal(portableTrial(name).passed,true));
test('unsupported algorithm rejected',()=>assert.throws(()=>portableTrial('RSA'),/UNSUPPORTED/));
test('ML-KEM cross-engine both directions and tampering',()=>{
  const n=generateKeyPairSync('ml-kem-768'),p=ml_kem768.keygen();
  const secrets=[p.secretKey];
  try{
    const x=ml_kem768.encapsulate(n.publicKey.export({type:'spki',format:'der'}).subarray(-1184));secrets.push(x.sharedSecret);
    const a=decapsulate(n.privateKey,x.cipherText);secrets.push(a);assert.deepEqual(a,Buffer.from(x.sharedSecret));
    const y=encapsulate(nativePub(p.publicKey,n.publicKey,1184));secrets.push(y.sharedKey);
    const z=ml_kem768.decapsulate(y.ciphertext,p.secretKey);secrets.push(z);assert.deepEqual(Buffer.from(z),y.sharedKey);
    const bad=y.ciphertext.slice();bad[0]^=1;const rejected=ml_kem768.decapsulate(bad,p.secretKey);secrets.push(rejected);assert.notDeepEqual(Buffer.from(rejected),y.sharedKey);
    assert.throws(()=>ml_kem768.decapsulate(y.ciphertext.subarray(1),p.secretKey));
  }finally{for(const s of secrets)s.fill(0);}
});
test('ML-DSA cross-engine both directions and tampering',()=>{
  const n=generateKeyPairSync('ml-dsa-65'),p=ml_dsa65.keygen(),msg=randomBytes(128);
  try{
    const s=ml_dsa65.sign(msg,p.secretKey);
    assert.equal(verify(null,msg,nativePub(p.publicKey,n.publicKey,1952),s),true);
    const t=sign(null,msg,n.privateKey);
    assert.equal(ml_dsa65.verify(t,msg,n.publicKey.export({type:'spki',format:'der'}).subarray(-1952)),true);
    msg[0]^=1;
    assert.equal(ml_dsa65.verify(t,msg,n.publicKey.export({type:'spki',format:'der'}).subarray(-1952)),false);
    assert.equal(verify(null,msg,nativePub(p.publicKey,n.publicKey,1952),s),false);
  }finally{p.secretKey.fill(0);}
});
