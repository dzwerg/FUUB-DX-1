import assert from 'node:assert/strict'
import {roll,profiles} from '../engine/random.mjs'
import {instrument} from '../engine/instrument.mjs'
import {effects} from '../engine/effects.mjs'
import {editor} from '../studio/model.mjs'
import {desktopValues,importDesktop} from '../studio/desktop.mjs'

// Check each layer separately as well as the blend at a fixed key.
const sr=48000, out=new Float32Array(128), counts=profiles.map(()=>0)
let patch=desktopValues({parts:editor().parts,mode:'Dual',split:60,mix:50,chorus:0,reverb:0,bypass:false})
let minPeak=1, maxPeak=0
for(let i=0;i<1000;i++){
  const seed=(i*2654435761)>>>0
  // The first uniform draw chooses a shared family for the two parts.
  const family=((1664525*seed+1013904223)>>>0)>>>29
  counts[family]++
  const chaos=roll(patch,'chaos',0,0,seed)
  for(const base of [6,72]){
    for(const k of [10,14,22,30,38,46,54,62]){
      assert(chaos[base+k]>=0&&chaos[base+k]<=.5)
      assert(chaos[base+k+3]>=0&&chaos[base+k+3]<=3)
    }
  }
  patch=roll(patch,'everything',0,0,seed)
  const {parts:{A,B},mix,chorus,reverb}=importDesktop(['FUUB1',...patch].join(' '))
  for(const part of [A,B]){
    assert.equal(part.operators[0].frequency,family===2?0.5:1)
    assert(part.feedback<=profiles[family].feedback/100)
  }
  const synth=instrument(A,B,sr), fx=effects(sr)
  synth.configure(['Single','Split','Dual'][i%3],60)
  synth.blend(mix/100)
  fx.set(chorus/100,reverb/100)
  synth.on(60)
  let peak=0, energy=0
  for(let block=0;block<75;block++){
    synth.render(out)
    fx.process(out)
    for(const v of out){
      peak=Math.max(peak,Math.abs(v))
      energy+=v*v
    }
  }
  assert(peak>.001&&peak<1&&Number.isFinite(energy),[i,peak])
  minPeak=Math.min(minPeak,peak)
  maxPeak=Math.max(maxPeak,peak)
}
assert(counts.every(n=>n>=100&&n<=150))
console.log('PASS 1000 musical renders and Chaos envelope bounds',{counts,minPeak,maxPeak})
