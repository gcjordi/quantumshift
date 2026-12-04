import {test} from 'node:test';
import assert from 'node:assert/strict';
import {generateIdentity,identityToRecipient,Encrypter} from 'age-encryption';
import {randomBytes} from 'node:crypto';
import {mkdtempSync,writeFileSync,readFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
import {generateFileIdentity,encryptFile,decryptFile} from './file-encryption.mjs';
test('Hybrid age file encryption interoperates with reference Go; no downgrade',async()=>{
 const p=await generateFileIdentity(), data=randomBytes(65537);
 const dir=mkdtempSync(join(tmpdir(),'qs-hybrid-'));
 const write=(n,b)=>writeFileSync(join(dir,n),b,{mode:0o600});
 try{
   assert.match(p.recoveryCode,/^[a-f0-9]{64}$/);
   const sealed=await encryptFile(data,p.recipient);
   assert.deepEqual(Buffer.from(await decryptFile(sealed,p.protectedIdentity,p.recoveryCode)),data);
   write('recovery',p.recoveryCode);write('identity.age',p.protectedIdentity);write('recipient',p.recipient);write('original',data);write('from-js.age',sealed);
   execFileSync('go',['run','./hybridref',dir],{cwd:new URL('.',import.meta.url),stdio:'inherit'});
   assert.deepEqual(Buffer.from(await decryptFile(readFileSync(join(dir,'from-go.age')),p.protectedIdentity,p.recoveryCode)),data);
   const tampered=sealed.slice();tampered[tampered.length-1]^=1;
   await assert.rejects(decryptFile(tampered,p.protectedIdentity,p.recoveryCode));
   await assert.rejects(decryptFile(sealed,p.protectedIdentity,'0'.repeat(64)));
   const classical=await generateIdentity(), classicRecipient=await identityToRecipient(classical);
   await assert.rejects(encryptFile(data,classicRecipient),/PQ_RECIPIENT_REQUIRED/);
   const e=new Encrypter();e.addRecipient(classicRecipient);
   await assert.rejects(decryptFile(await e.encrypt(data),p.protectedIdentity,p.recoveryCode),/AGE_PROFILE/);
   await assert.rejects(encryptFile(new Uint8Array(8*1024*1024+1),p.recipient),/FILE_SIZE/);
   console.log('Hybrid age JS/Go both directions; tampering, wrong code, classical downgrade and size limits PASS');
 }finally{data.fill(0);rmSync(dir,{recursive:true,force:true});}
});
