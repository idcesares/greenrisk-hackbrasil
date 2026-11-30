import assert from 'node:assert/strict';
import {score, cases} from '../docs/engine.mjs';
assert.throws(()=>score([1,NaN,1,0]));
assert.throws(()=>score([1,1,1]));
const a=score(cases[0].inputs), b=score(cases[1].inputs);
assert.ok(a.value>b.value);
assert.deepEqual(a.trace.map(x=>x.id),['S3','N1','O1','G2']);
assert.equal(b.trace[0].id,'S9');
console.log('Motor e cenários: OK');
