import {lessons} from '../studio/lessons.mjs'
import {instrument} from '../engine/instrument.mjs'
import assert from 'node:assert/strict'
let last
for(const {patch} of lessons){
  const s=instrument(patch,patch,44100)
  const id=s.on(60)
  const samples=new Float32Array(44100*3)
  s.render(samples.subarray(0,44100*1.5))
  s.off(id)
  s.render(samples.subarray(44100*1.5))
  if(last){
    let changes=0, energy=0
    patch.operators.forEach((op,i)=>{
      for(const key of Object.keys(op)) changes+=Number(op[key]!==last.patch.operators[i][key])
    })
    samples.forEach((x,i)=>energy+=(x-last.samples[i])**2)
    assert.equal(changes,1)
    assert.ok(energy>.01)
  }else assert.equal(patch.operators.filter(op=>op.level).length,1)
  last={patch,samples}
}
console.log('PASS six lesson patches, single changes and rendered differences')
