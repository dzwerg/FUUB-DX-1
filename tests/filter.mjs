import assert from 'node:assert/strict'
import {filter} from '../engine/filter.mjs'

for (const rate of [44100,48000]) {
  function db(hz,settings) {
    const process = filter(rate,settings)
    let energy = 0
    for (let i=0;i<rate;i++) {
      const y = process(Math.sin(2*Math.PI*hz*i/rate))
      if (i>=rate/2) energy+=y*y
    }
    return 10*Math.log10(4*energy/rate)
  }
  const slopes = [12,24].map(slope=>{
    const settings = {lowPass:500,slope}
    const drop = db(2000,settings)-db(4000,settings)
    assert.ok(Math.abs(drop-slope)<2)
    return drop.toFixed(2)
  })
  console.log(rate,'Hz, attenuation 2 to 4 kHz (dB)',slopes)
  for (const key of ['lowPass','highPass']) {
    const levels = [100,500,1000,2000,5000].map(hz=>db(1000,{[key]:hz}))
    for (let i=1;i<levels.length;i++)
      assert.equal(levels[i]>levels[i-1],key==='lowPass')
  }
  assert.ok(db(1000,{lowPass:1000,resonance:1})>db(1000,{lowPass:1000})+10)
  const a=filter(rate,{lowPass:1000}), b=filter(rate,{lowPass:1000})
  a(1)
  assert.ok(a(0)>0)
  assert.equal(b(0),0)
}
