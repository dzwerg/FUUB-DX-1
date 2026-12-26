import {lessons} from '../studio/lessons.mjs'
import {instrument} from '../engine/instrument.mjs'
import {effects} from '../engine/effects.mjs'
import assert from 'node:assert/strict'
assert.deepEqual(lessons.filter(s=>s.title.startsWith('ALG ')).map(s=>s.variants[1].state.parts.A.algorithm),Array.from({length:32},(_,i)=>i+1))
const sr=44100
function render({state:s,velocity}){
  const synth=instrument(s.parts.A,s.parts.B,sr),fx=effects(sr)
  synth.configure(s.mode,s.split)
  synth.blend(s.mix/100)
  if(!s.bypass)fx.set(s.chorus/100,s.reverb/100)
  const out=new Float32Array(sr*2)
  const note=synth.on(60,velocity)
  synth.render(out.subarray(0,sr))
  synth.off(note)
  synth.render(out.subarray(sr))
  fx.process(out)
  return out
}
for(const [i,step] of lessons.entries()){
  assert.equal(step.text.length,3)
  assert(step.text.every(x=>x.length>15))
  const [a,b]=step.variants.map(render)
  let delta=0,ea=0,eb=0
  for(let j=0;j<a.length;j++){
    delta+=(a[j]-b[j])**2
    ea+=a[j]**2
    eb+=b[j]**2
  }
  if(!(delta>.001&&ea>.001&&eb>.001)){
    console.error(i+1,step.title,delta,ea,eb)
    process.exitCode=1
  }
}
if(!process.exitCode) console.log('PASS',lessons.length,'audible A/B comparisons including release')
