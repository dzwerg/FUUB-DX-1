import assert from 'node:assert/strict'
import {factory} from '../studio/factory.mjs'
import {exportDesktop,importDesktop} from '../studio/desktop.mjs'
import {instrument} from '../engine/instrument.mjs'
import {effects} from '../engine/effects.mjs'

assert.equal(factory.length,128)
assert.equal(new Set(factory.map(x=>x.name)).size,128)
assert.equal(new Set(factory.map(x=>x.category)).size,10)
assert.equal(new Set(factory.map(x=>exportDesktop(x.state))).size,128)
const sr=44100
for(const {name,state:s} of factory){
  assert.equal(exportDesktop(importDesktop(exportDesktop(s))),exportDesktop(s))
  const results=[]
  for(const key of [40,60,79]){
    const synth=instrument(s.parts.A,s.parts.B,sr),fx=effects(sr)
    synth.configure(s.mode,s.split)
    synth.blend(s.mix/100)
    fx.set(s.chorus/100,s.reverb/100)
    const id=synth.on(key,112)
    const data=new Float32Array(sr*2)
    synth.render(data.subarray(0,sr))
    synth.off(id)
    synth.render(data.subarray(sr))
    fx.process(data)
    let peak=0,power=0,best=0,delta=0,prev=0
    for(let i=0;i<data.length;i++){
      const y=.45*Math.tanh(3*data[i])
      peak=Math.max(peak,Math.abs(y))
      power+=y*y
      delta+=(y-prev)**2
      prev=y
      if(i%2205===2204){ best=Math.max(best,power); power=0 }
    }
    assert(peak>.0001&&peak<.45&&delta>0,name+' '+key)
    results.push([20*Math.log10(peak),10*Math.log10(best/2205)])
  }
  console.log(name,...results.flat().map(x=>x.toFixed(1)))
}
