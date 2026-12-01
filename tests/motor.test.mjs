import assert from 'node:assert/strict';
import {score} from '../docs/engine.mjs';
import {contrast, corpus} from '../docs/data.mjs';

assert.throws(()=>score([1,NaN,1,0]));
assert.throws(()=>score([1,1,1]));
assert.throws(()=>score([1.1,0,0,0]));

assert.equal(contrast.length,15);
assert.equal(corpus.length,1009);
// Os CSVs guardam sinais com 4 casas, por isso a folga de 0,02 ponto.
const near=(got,want,id)=>assert.ok(Math.abs(got-want)<=.0200001,`${id}: ${got} x ${want}`);
for(const c of contrast){
  const r=score(c.inputs);
  near(r.value,c.risk,c.id);
  assert.deepEqual(r.trace.map(x=>x.id).sort(),[...c.rules].sort(),c.id);
}
corpus.forEach((row,i)=>{
  const r=score(row.slice(0,4));
  near(r.value,row[4],`corpus ${i}`);
  assert.equal(r.trace[0].id,row[5],`corpus ${i}`);
});
console.log('Motor: 15 casos e 1.009 parágrafos reproduzem os escores publicados.');
