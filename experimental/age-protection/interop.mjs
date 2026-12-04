// Synthetic key material only. No UI, production inputs or persistent secrets.
import {Encrypter,Decrypter} from 'age-encryption';
import {generateKeyPairSync,randomBytes,createPrivateKey,createPublicKey} from 'node:crypto';
import {mkdtempSync,writeFileSync,readFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
const dir=mkdtempSync(join(tmpdir(),'qs-age-'));
const pass=randomBytes(32).toString('hex');
const write=(name,bytes)=>writeFileSync(join(dir,name),bytes,{mode:0o600});
const read=name=>readFileSync(join(dir,name));
async function encrypt(data,password){
  const e=new Encrypter();e.setPassphrase(password);e.setScryptWorkFactor(18);
  return e.encrypt(data);
}
async function decrypt(data,password){
  const d=new Decrypter();d.addPassphrase(password);return d.decrypt(data);
}
try{
  write('pass',pass);
  for(const name of ['ml-kem-768','ml-dsa-65']){
    const pair=generateKeyPairSync(name),pkcs8=pair.privateKey.export({format:'der',type:'pkcs8'});
    try{
      const sealed=await encrypt(pkcs8,pass);
      assert.ok(sealed.length>pkcs8.length);
      assert.equal(Buffer.from(sealed).indexOf(pkcs8),-1);
      const roundtrip=await decrypt(sealed,pass);
      try{assert.deepEqual(Buffer.from(roundtrip),pkcs8);}finally{roundtrip.fill(0);}
      await assert.rejects(decrypt(sealed,'wrong-'+pass));
      const tampered=Uint8Array.from(sealed);tampered[tampered.length-1]^=1;
      await assert.rejects(decrypt(tampered,pass));
      write('original.der',pkcs8);write('from-js.age',sealed);
      execFileSync('go',['run','.',dir],{cwd:new URL('.',import.meta.url),stdio:'inherit'});
      const recovered=await decrypt(read('from-go.age'),pass);
      try{
        assert.deepEqual(Buffer.from(recovered),pkcs8);
        const restored=createPrivateKey({key:recovered,format:'der',type:'pkcs8'});
        assert.deepEqual(createPublicKey(restored).export({format:'der',type:'spki'}),pair.publicKey.export({format:'der',type:'spki'}));
      }finally{recovered.fill(0);}
      console.log(name+': age protected PKCS8, JS/Go interoperability, wrong passphrase and tamper rejection PASS');
    }finally{pkcs8.fill(0);}
  }
}finally{rmSync(dir,{recursive:true,force:true});}
