import {effects} from '../engine/effects.mjs'
import assert from 'node:assert/strict'
for(const sr of [44100,48000]){
  const fx=effects(sr)
  const dry=Float32Array.from({length:sr},(_,i)=>Math.sin(i*.057))
  const energy=x=>x.reduce((s,v)=>s+v*v,0)
  for(const [c,r] of [[0,0],[1,0],[0,1],[1,1]]){
    fx.set(c,r)
    const out=dry.slice()
    fx.process(out)
    assert.ok(out.every(v=>Math.abs(v)<=1))
    if(!c&&!r) assert.deepEqual(out,dry)
    else assert.notDeepEqual(out,dry)
    const tail=new Float32Array(sr*2)
    fx.process(tail)
    if(r){
      assert.ok(energy(tail.slice(0,sr/10))>energy(tail.slice(sr/10,sr/5)))
      assert.ok(energy(tail.slice(sr/10,sr/5))>0)
      assert.ok(energy(tail.slice(sr))<.001)
    }
    fx.process(out)
    fx.panic()
    tail.fill(0)
    fx.process(tail)
    assert.equal(energy(tail),0)
  }
  console.log('PASS FX bypass, level, decay and panic',sr)
}
