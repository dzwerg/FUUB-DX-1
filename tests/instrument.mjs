import assert from 'node:assert/strict'
import {instrument} from '../engine/instrument.mjs'

const op = {mode:'ratio',frequency:1,level:1,attack:0,decay:0,sustain:1,release:.001}
const patch = {version:1,algorithm:32,feedback:0,operators:Array(6).fill(op)}
const silent = {...patch,operators:Array(6).fill({...op,level:0})}
const s = instrument(patch,silent,48000)
function render(n=257) {
  const out = new Float32Array(n)
  s.render(out)
  return out
}
function play(key,velocity) {
  s.panic()
  s.on(key,velocity)
  return render()
}
s.configure('Split',60)
assert.ok(play(59).some(Boolean))
assert.ok(!play(60).some(Boolean))
assert.ok(!play(61).some(Boolean))
s.part('B',patch)
assert.ok(play(60).some(Boolean))
s.part('A',silent)
assert.deepEqual(s.part('B'),patch)
s.part('A',patch)
s.configure('Single')
const single = play(69)
s.configure('Dual')
assert.deepEqual(play(69),single.map(x=>2*x))
for (const mode of ['Single','Dual']) {
  s.panic()
  s.configure(mode)
  const ids = Array.from({length:mode==='Single'?32:16},(_,i)=>s.on(40+i))
  assert.equal(s.paths,32)
  const replacement = s.on(40)
  assert.equal(s.paths,32)
  ids.forEach(id=>s.off(id))
  render()
  assert.equal(s.paths,mode==='Single'?1:2)
  assert.ok(render().some(Boolean))
  s.off(replacement)
  render()
  assert.equal(s.paths,0)
}
s.configure('Single')
const first = s.on(69), second = s.on(69)
s.off(first)
render()
assert.equal(s.paths,1)
s.sustain(true)
s.off(second)
assert.ok(render().some(Boolean))
s.sustain(false)
render()
assert.equal(s.paths,0)
s.on(69)
s.bend(12)
const bent = render()
assert.deepEqual(bent,play(81))
assert.ok(Math.abs(play(69,64)[5]/single[5]-64/127)<1e-6)
s.panic()
s.pressure(s.on(69),127)
s.on(69)
assert.ok(Math.abs(render()[5]/single[5]-7/3)<1e-6)
s.panic()
assert.ok(!render().some(Boolean))
console.log('PASS parts, modes, allocation, sustain, expression and panic')
