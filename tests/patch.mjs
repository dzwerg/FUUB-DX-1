import assert from 'node:assert/strict'
import { snapshot } from '../engine/patch.mjs'

const op = { mode: 'ratio', frequency: 1, level: 1, attack: 0, decay: 0, sustain: 1, release: .1 }
const operators = Array(6).fill(op)
const input = { version: 1, algorithm: 32, feedback: 0, operators }
const saved = snapshot(input)
assert.deepEqual(saved, input)
assert.equal(snapshot(saved),saved)
assert.notEqual(snapshot(input),saved)
assert.throws(()=>snapshot(Object.freeze({...input,feedback:2})))
assert.throws(() => { saved.operators[0].level = 0 }, TypeError)
for (const change of [{version: 2}, {algorithm: 0}, {algorithm: 33}, {algorithm: 1.5},
  {feedback: NaN}, {operators: []}, {operators: Array(6)}])
  assert.throws(() => snapshot({...input, ...change}))
for (const change of [{mode: 'hz'}, {frequency: 65}, {frequency: 0}, {level: '1'},
  {attack: -1}, {decay: Infinity}, {sustain: 2}, {release: 61}])
  assert.throws(() => snapshot({...input, operators: [{...op, ...change}, ...operators.slice(1)]}))
Object.assign(op, {mode: 'fixed', frequency: 440})
assert.equal(snapshot(input).operators[5].frequency, 440)
assert.equal(saved.operators[5].frequency, 1)
console.log('PASS patch bounds and snapshot isolation')
