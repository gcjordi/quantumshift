import {Decrypter} from 'age-encryption';
import {createPrivateKey,createPublicKey} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import assert from 'node:assert/strict';
const [dir,algorithm]=process.argv.slice(2);
const pass=readFileSync(join(dir,'recovery'),'utf8');
assert.match(pass,/^[a-f0-9]{64}$/);
const d=new Decrypter();d.addPassphrase(pass);
const plaintext=await d.decrypt(readFileSync(join(dir,'private.age')));
try{
  const k=createPrivateKey({type:'pkcs8',format:'der',key:plaintext});
  assert.equal(k.asymmetricKeyType,algorithm.toLowerCase());
  assert.equal(createPublicKey(k).export({format:'pem',type:'spki'}),readFileSync(join(dir,'public.pem'),'utf8'));
  console.log(algorithm+': browser protected key independently recovered and matches public key PASS');
}finally{plaintext.fill(0);}
