import {legacyData} from './sysex.mjs'
import {settings} from './hybrid.mjs'
// Canonical, immutable note-on snapshot. No coercion of imported values.
function bounded(value, max, label, min = 0) {
  if (!Number.isFinite(value) || value < min || value > max)
    throw new RangeError(label)
  return value
}

function operator(op) {
  if (!['ratio', 'fixed'].includes(op.mode)) throw new RangeError('mode')
  return Object.freeze({
    mode: op.mode,
    frequency: bounded(op.frequency, op.mode === 'ratio' ? 64 : 20000, 'frequency', 0.001),
    level: bounded(op.level, 1, 'level'),
    attack: bounded(op.attack, 60, 'attack'),
    decay: bounded(op.decay, 60, 'decay'),
    sustain: bounded(op.sustain, 1, 'sustain'),
    release: bounded(op.release, 60, 'release')
  })
}

const validated = new WeakSet()
export function snapshot(patch) {
  if (validated.has(patch)) return patch
  if (patch.version !== 1 || !Number.isInteger(patch.algorithm))
    throw new RangeError('version or algorithm')
  if (!Array.isArray(patch.operators) || patch.operators.length !== 6)
    throw new RangeError('six operators required')
  const frozen = Object.freeze({
    version: 1,
    ...(patch.legacy === undefined ? {} : {legacy:legacyData(patch.legacy)}),
    ...(patch.hybrid === undefined ? {} : {hybrid:settings(patch.hybrid)}),
    algorithm: bounded(patch.algorithm, 32, 'algorithm', 1),
    feedback: bounded(patch.feedback, 1, 'feedback'),
    operators: Object.freeze(Array.from(patch.operators, operator))
  })
  validated.add(frozen)
  return frozen
}
