import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createPrivateKey,createPublicKey,randomBytes,sign,verify} from 'node:crypto';
import {sealKey} from './age-protection/seal.mjs';
import {signFile,verifyFile} from './file-signature.mjs';
test('pure detached ML-DSA-65 interoperability, malformed keys and tampering',async()=>{
  const seed=randomBytes(32), recovery=randomBytes(32).toString('hex');
  const der=Buffer.concat([Buffer.from('3034020100300b060960864801650304031204228020','hex'),seed]);
  try{
    const native=createPrivateKey({key:der,format:'der',type:'pkcs8'}),pub=createPublicKey(native);
    const pem=pub.export({type:'spki',format:'pem'}),sealed=await sealKey(der,recovery);
    const msg=randomBytes(1024);
    const signature=await signFile(msg,sealed,recovery);
    assert.equal(signature.length,3309);
    assert.equal(verify(null,msg,pub,signature),true);
    assert.equal(verifyFile(msg,sign(null,msg,native),pem),true);
    const bad=msg.slice();bad[0]^=1;assert.equal(verifyFile(bad,signature,pem),false);
    const altered=signature.slice();altered[0]^=1;assert.equal(verifyFile(msg,altered,pem),false);
    assert.equal(verifyFile(msg,signature.subarray(1),pem),false);
    assert.throws(()=>verifyFile(msg,signature,pem+pem),/KEY_FORMAT/);
    await assert.rejects(signFile(msg,sealed,'x'),/RECOVERY_FORMAT/);
    await assert.rejects(signFile(msg,sealed,'0'.repeat(64)));
    const wrongProfile=sealed.slice();const header=Buffer.from(wrongProfile).indexOf(Buffer.from(' 18\n'));assert.ok(header>=0);wrongProfile[header+2]=57;
    await assert.rejects(signFile(msg,wrongProfile,recovery),/KEY_PROFILE/);
    await assert.rejects(signFile(new Uint8Array(8*1024*1024+1),sealed,recovery),/FILE_SIZE/);
    const empty=new Uint8Array();assert.equal(verifyFile(empty,sign(null,empty,native),pem),true);
  }finally{seed.fill(0);der.fill(0);}
});
