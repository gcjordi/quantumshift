import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {ml_kem768} from '@noble/post-quantum/ml-kem.js';
import {ml_dsa65} from '@noble/post-quantum/ml-dsa.js';
const hex=s=>{assert.equal(typeof s,'string');assert.match(s,/^(?:[0-9a-f]{2})+$/i);return Uint8Array.from(Buffer.from(s,'hex'));};
const equal=(actual,expected)=>assert.deepEqual(Buffer.from(actual),Buffer.from(hex(expected)));
function groups(file,param,mode,revision){
  const raw=JSON.parse(readFileSync(new URL('./vectors/'+file+'.json',import.meta.url),'utf8'));
  const v=Array.isArray(raw)?raw.find(x=>x.testGroups):raw;
  assert.equal(v.mode,mode);assert.equal(v.revision,revision);
  const g=v.testGroups.filter(x=>x.parameterSet===param);
  assert.ok(g.length>0,'Missing parameter set');return g;
}
test('NIST ACVP sample ML-KEM-768 key generation',()=>{
  let count=0;
  for(const g of groups('kem-keygen','ML-KEM-768','keyGen','FIPS203'))for(const t of g.tests){
    const d=hex(t.d),z=hex(t.z);assert.equal(d.length,32);assert.equal(z.length,32);
    const seed=Uint8Array.from([...d,...z]),k=ml_kem768.keygen(seed);
    try{equal(k.publicKey,t.ek);equal(k.secretKey,t.dk);count++;}finally{k.secretKey.fill(0);seed.fill(0);}
  }
  assert.ok(count>0);console.log('NIST ML-KEM-768 keyGen sample cases:',count);
});
test('NIST ACVP sample ML-DSA-65 key generation',()=>{
  let count=0;
  for(const g of groups('dsa-keygen','ML-DSA-65','keyGen','FIPS204'))for(const t of g.tests){
    const seed=hex(t.seed);assert.equal(seed.length,32);const k=ml_dsa65.keygen(seed);
    try{equal(k.publicKey,t.pk);equal(k.secretKey,t.sk);count++;}finally{k.secretKey.fill(0);seed.fill(0);}
  }
  assert.ok(count>0);console.log('NIST ML-DSA-65 keyGen sample cases:',count);
});
