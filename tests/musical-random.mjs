import assert from 'node:assert/strict'
import {roll} from '../engine/random.mjs'
import {instrument} from '../engine/instrument.mjs'
import {effects} from '../engine/effects.mjs'
import {editor} from '../studio/model.mjs'
import {desktopValues,importDesktop} from '../studio/desktop.mjs'

// A fixed key makes changes in high-frequency energy comparable across patches.
const sr=48000, out=new Float32Array(128), brightness=[], ratios=new Set()
let patch=desktopValues({parts:editor().parts,mode:'Dual',split:60,mix:50,chorus:0,reverb:0,bypass:false})
let minPeak=1, maxPeak=0, fractional=0
for(let i=0;i<1000;i++){
  patch=roll(patch,'everything',0,0,(i*2654435761)>>>0)
  const {parts:{A,B},mix,chorus,reverb}=importDesktop(['FUUB1',...patch].join(' '))
  for(const part of [A,B]){
    assert.equal(part.operators[0].frequency,1)
    for(const op of part.operators){
      ratios.add(op.frequency)
      if(!Number.isInteger(op.frequency)) fractional++
    }
  }
  const synth=instrument(A,B,sr), fx=effects(sr)
  synth.configure(['Single','Split','Dual'][i%3],60)
  synth.blend(mix/100)
  fx.set(chorus/100,reverb/100)
  synth.on(60)
  let peak=0, energy=0, delta=0, last=0
  for(let block=0;block<75;block++){
    synth.render(out)
    fx.process(out)
    for(const v of out){
      peak=Math.max(peak,Math.abs(v))
      energy+=v*v
      delta+=(v-last)**2
      last=v
    }
  }
  assert(peak>.001&&peak<1&&Number.isFinite(energy),[i,peak])
  minPeak=Math.min(minPeak,peak)
  maxPeak=Math.max(maxPeak,peak)
  brightness.push(Math.sqrt(delta/energy))
}
brightness.sort((a,b)=>a-b)
assert(ratios.size>100&&fractional>3000)
assert(brightness[900]-brightness[100]>.25)
console.log('1000 musical patches', {ratios:ratios.size,fractional,minPeak,maxPeak,
  brightness:[brightness[100],brightness[500],brightness[900]]})
