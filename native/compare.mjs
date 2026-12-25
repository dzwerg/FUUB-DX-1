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
