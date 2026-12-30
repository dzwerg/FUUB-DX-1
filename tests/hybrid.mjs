import assert from 'node:assert/strict'
import {hybrid,settings} from '../engine/hybrid.mjs'
import {instrument} from '../engine/instrument.mjs'

const sr=48000
function signal(config,level=1) {
  const x = Float32Array.from({length:sr},(_,i)=>level*Math.sin(2*Math.PI*440*i/sr))
  hybrid(settings(config),sr).apply(x)
  return x
}
const base = {lowPass:500}
assert.deepEqual(signal({...base,rate:1}),signal({...base,rate:20}))
assert.notDeepEqual(signal(base),signal({...base,amount:1}))
assert.notDeepEqual(signal(base),signal({...base,depth:2,contour:{attack:.1}}))
const modern=signal({}), vintage=signal({converter:'Vintage'})
assert.deepEqual(vintage,signal({converter:'Vintage'}))
assert.ok(signal({converter:'Vintage'},0).every(x=>x===0))
const rms=x=>Math.sqrt(x.reduce((s,v)=>s+v*v,0)/x.length)
const gain=rms(modern)/rms(vintage)
const error=rms(modern.map((v,i)=>v-gain*vintage[i]))
assert.ok(error>1e-5 && error<.001)
console.log('Level-matched converter difference RMS',error)
const op={mode:'ratio',frequency:1,level:1,attack:0,decay:0,sustain:1,release:.01}
const patch={version:1,algorithm:32,feedback:0,operators:Array(6).fill(op),
  hybrid:{...base,amp:{attack:.02,release:.005},contour:{attack:.03},depth:2}}
function run(second,chunk) {
  const s=instrument(patch,{...patch,operators:Array(6).fill({...op,level:0})},sr)
  s.configure('Split')
  const id=s.on(50)
  s.render(new Float32Array(400))
  if (second) s.on(70)
  const out=new Float32Array(1200)
  s.render(out.subarray(0,600))
  s.off(id)
  for(let i=600;i<1200;i+=chunk) s.render(out.subarray(i,i+chunk))
  assert.ok(out.some(Boolean))
  assert.ok(out.slice(840).every(x=>x===0))
  return out
}
assert.deepEqual(run(false,600),run(true,17))
console.log('PASS independent envelopes, LFO, converters and release')
