import {execFileSync} from 'node:child_process'
import {editor} from '../studio/model.mjs'
import {instrument} from '../engine/instrument.mjs'
import assert from 'node:assert/strict'
const raw=execFileSync(process.argv[2])
const {A,B}=editor().parts
let pos=0
for(const rate of [44100,48000,96000]){
  const engine=instrument(A,B,rate)
  engine.configure('Dual')
  const id=engine.on(60)
  const out=new Float32Array(rate)
  engine.render(out.subarray(0,rate/4))
  engine.blend(.8)
  engine.render(out.subarray(rate/4,rate/2))
  engine.off(id)
  engine.render(out.subarray(rate/2))
  let peak=0
  for(const sample of out){
    peak=Math.max(peak,Math.abs(.45*Math.tanh(3*sample)-raw.readFloatLE(pos)))
    pos+=4
  }
  console.log(rate,'native vs Studio max absolute error',peak)
  assert.ok(peak<1e-6)
}
assert.equal(pos,raw.length)

const {effects}=await import('../engine/effects.mjs')
const edited=execFileSync(process.argv[2],['edited'],{maxBuffer:3*1024*1024})
pos=0
let worst=0
for(const rate of [44100,48000]) for(let algorithm=1;algorithm<=32;algorithm++){
  const p=structuredClone(A)
  p.algorithm=algorithm
  Object.assign(p.operators[2],{mode:'fixed',frequency:330})
  Object.assign(p.operators[0],{attack:0,decay:0,release:0})
  p.hybrid={highPass:130,lowPass:1900,resonance:.71,slope:algorithm%2?12:24,
    converter:(algorithm-1)%3?'Modern':'Vintage',depth:1.5,rate:5,amount:.4,
    amp:{attack:.009,decay:.01,sustain:.8,release:.025},
    contour:{attack:.013,decay:.02,sustain:.4,release:.03}}
  const synth=instrument(p,B,rate), fx=effects(rate)
  fx.set(.45,.6)
  const id=synth.on(69,101)
  let begin=0
  for(const end of [640,1000,2400,7800,8192]){
    const block=new Float32Array(end-begin)
    synth.render(block)
    fx.process(block)
    for(const x of block){
      const actual=edited.readFloatLE(pos)
      if(begin===7800) assert.equal(actual,0)
      worst=Math.max(worst,Math.abs(actual-.45*Math.tanh(3*x)))
      pos+=4
    }
    if(end===640) synth.bend(2)
    if(end===1000) synth.pressure(id,70)
    if(end===2400) synth.off(id)
    if(end===7800){synth.panic();fx.panic()}
    begin=end
  }
}
assert.equal(pos,edited.length)
console.log('64 edited native vs Studio cases, peak error',worst)
assert.ok(worst<1e-6)
