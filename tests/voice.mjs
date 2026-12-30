import assert from 'node:assert/strict'
import {createVoice} from '../engine/voice.mjs'
import {route} from '../engine/routes.mjs'

const op = {mode:'ratio', frequency:1, level:1, attack:0, decay:0, sustain:1, release:.01}
const patch = {version:1, algorithm:32, feedback:0, operators:Array(6).fill(op)}
const voice = (changes={}, hz=440) => createVoice({...patch,...changes},hz,48000)
function block(v,n) {
  const out = new Float32Array(n).fill(NaN)
  v.render(out)
  return out
}
const near = (x,y) => assert.ok(Math.abs(x-y)<1e-6, [x,y].join(' vs '))
for (const [mode,frequency,hz] of [['ratio',1,440],['ratio',2,880],['fixed',330,330]]) {
  const v = voice({operators:Array(6).fill({...op,mode,frequency})})
  block(v,4800).forEach((x,i)=>near(x,Math.sin(2*Math.PI*hz*i/48000)))
}
const envelope = voice({operators:Array(6).fill({...op,attack:.01,decay:.01,sustain:.5})},12000)
const samples = block(envelope,961)
near(samples[241],241/480)
near(samples[721],1-.5*241/480)
envelope.release()
near(block(envelope,240)[0],.5)
envelope.release()
near(block(envelope,240)[0],.25)
assert.ok(envelope.done)
assert.deepEqual(block(envelope,20),new Float32Array(20))
const early = voice({operators:Array(6).fill({...op,attack:.01})},12000)
block(early,241)
early.release()
near(block(early,1)[0],241/480)
for (let algorithm=1; algorithm<=32; algorithm++) {
  const options = {algorithm,feedback:1}
  const v = voice(options)
  const whole = block(voice(options),4096)
  assert.ok(whole.every(x=>Math.abs(x)<=1) && whole.some(x=>x!==0))
  assert.deepEqual([...whole],[...block(v,17),...block(v,4079)])
  assert.notDeepEqual(whole,block(voice({algorithm}),4096))
  for (let i=1;i<=6;i++) {
    const operators = patch.operators.map((o,j)=>({...o,level:Number(i===j+1)}))
    const audible = block(voice({algorithm,operators}),256).some(x=>x!==0)
    assert.equal(audible,route(algorithm).carriers.includes(i))
    assert.notDeepEqual(whole,block(voice({...options,operators:operators.map(o=>({...o,level:1-o.level}))}),4096))
  }
}
console.log('PASS tuning, ADSR, 32 routes, feedback and block continuity')

// A single call starts in attack and stays on the sample renderer. Splitting
// the same time span after decay exercises the sustained block renderer.
for (let algorithm=1; algorithm<=32; ++algorithm) {
  const options = {algorithm, feedback:.93, operators:patch.operators.map((o,i)=>({
    ...o, frequency:i+1, attack:.001, decay:.002, sustain:.5+i*.08
  }))}
  const v=voice(options)
  const expected=block(voice(options),1024)
  const actual=[...block(v,152), ...block(v,1), ...block(v,128), ...block(v,743)]
  assert.deepEqual(actual,[...expected], 'sustained algorithm '+algorithm)
}
console.log('PASS attack-to-sustain block equivalence on all routes')
