import {test} from 'node:test';
import assert from 'node:assert/strict';
import {nativeTrial,analyzePEM} from '../src/core.mjs';
for (const name of ['ML-KEM-768','ML-DSA-65']) {
  test('Native WebCrypto round trip: '+name,async()=>{
    const result=await nativeTrial(name);
    assert.equal(result.privateExported,false);
    assert.equal(analyzePEM(result.publicPem).algorithm,name);
    assert.deepEqual(Object.keys(result).sort(),['name','privateExported','publicPem']);
  });
}
