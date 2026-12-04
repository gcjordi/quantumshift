// Synthetic-key test only. No UI, download, persistence or private-key export API.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createPrivateKey,createPublicKey,randomBytes,encapsulate,decapsulate,sign,verify} from 'node:crypto';
import {ml_kem768} from '@noble/post-quantum/ml-kem.js';
import {ml_dsa65} from '@noble/post-quantum/ml-dsa.js';
const cat=(...a)=>Buffer.concat(a.map(x=>Buffer.from(x)));
function der(tag,body){
  const n=body.length;
  assert.ok(n<65536);
  const length=n<128?[n]:n<256?[0x81,n]:[0x82,n>>8,n&255];
  return cat([tag,...length],body);
}
const profiles=[
  {name:'ml-kem-768',engine:ml_kem768,oid:'608648016503040402',seed:64,publicSize:1184},
  {name:'ml-dsa-65',engine:ml_dsa65,oid:'608648016503040312',seed:32,publicSize:1952}
];
for(const p of profiles)test('RFC seed-only PKCS8 and SPKI roundtrip '+p.name,()=>{
  const seed=randomBytes(p.seed), keys=p.engine.keygen(seed);
  const alg=der(0x30,der(0x06,Buffer.from(p.oid,'hex')));
  const seedChoice=der(0x80,seed), octets=der(0x04,seedChoice);
  const pkcs8=der(0x30,cat([2,1,0],alg,octets));
  const spki=der(0x30,cat(alg,der(0x03,cat([0],keys.publicKey))));
  const secretCopies=[seed,keys.secretKey,seedChoice,octets,pkcs8];
  try{
    const native=createPrivateKey({key:pkcs8,type:'pkcs8',format:'der'});
    const pub=createPublicKey({key:spki,type:'spki',format:'der'});
    assert.equal(native.asymmetricKeyType,p.name);
    assert.equal(pub.asymmetricKeyType,p.name);
    assert.equal(keys.publicKey.length,p.publicSize);
    assert.deepEqual(createPublicKey(native).export({type:'spki',format:'der'}),spki);
    if(p.name==='ml-kem-768'){
      const x=encapsulate(pub);secretCopies.push(x.sharedKey);
      const a=decapsulate(native,x.ciphertext),b=p.engine.decapsulate(x.ciphertext,keys.secretKey);
      secretCopies.push(a,b);assert.deepEqual(a,x.sharedKey);assert.deepEqual(Buffer.from(b),x.sharedKey);
    }else{
      const msg=randomBytes(32),signature=sign(null,msg,native);
      assert.equal(p.engine.verify(signature,msg,keys.publicKey),true);
      assert.equal(verify(null,msg,pub,p.engine.sign(msg,keys.secretKey)),true);
    }
  }finally{for(const x of secretCopies)x.fill(0);}
});
