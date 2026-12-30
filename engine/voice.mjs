import { snapshot } from './patch.mjs'
import { route } from './routes.mjs'

const graphs = Array.from({length:32}, (_,i)=>route(i+1))
const tau = 2 * Math.PI
// A worklet renders voices synchronously. Reuse one block per operator,
// keeping modulation in double precision until the carrier sum is stored.
const quantum = 128
const blocks = Array.from({length:7}, () => new Float64Array(quantum))

function steady(ops, graph, feedback, values, out) {
  const {inputs, carriers, from} = graph
  for (let base = 0; base < out.length; base += quantum) {
    const n = Math.min(quantum, out.length - base)
    for (let i = 6; i > 0; --i) {
      const op = ops[i], buffer = blocks[i], sources = inputs[i]
      const gain = op.level * op.sustain, step = op.step
      let phase = op.phase, last = values[i]
      const source = blocks[sources[0] ?? 0]
      // Self-feedback needs the preceding sample. Feed-forward inputs
      // already have the complete block from the higher operators.
      if (i !== from && sources.length <= 1) {
        for (let j = 0; j < n; ++j) {
          buffer[j] = gain * Math.sin(phase + tau * source[j])
          phase += step
          if (phase >= tau) phase = phase < 2*tau ? phase-tau : phase%tau
        }
      } else {
        for (let j = 0; j < n; ++j) {
          let modulation = i === from ? last * feedback : 0
          for (let k = 0; k < sources.length; ++k) modulation += blocks[sources[k]][j]
          buffer[j] = last = gain * Math.sin(phase + tau * modulation)
          phase += step
          if (phase >= tau) phase = phase < 2*tau ? phase-tau : phase%tau
        }
      }
      op.phase = phase
      values[i] = buffer[n-1]
    }
    for (let j = 0; j < n; ++j) {
      let sum = 0
      for (let k = 0; k < carriers.length; ++k) sum += blocks[carriers[k]][j]
      out[base+j] = sum / carriers.length
    }
  }
  return out.length
}

export function createVoice(input, noteHz, sampleRate) {
  if (!Number.isFinite(noteHz) || noteHz <= 0 || noteHz > 20000 ||
      !Number.isFinite(sampleRate) || sampleRate < 8000 || sampleRate > 384000)
    throw new RangeError('note or sample rate')
  const patch = snapshot(input)
  const {inputs, carriers, from, to} = graphs[patch.algorithm-1]
  const frames = seconds => Math.round(seconds * sampleRate)
  const ops = [null, ...patch.operators.map(op => ({
    ...op, phase: 0, start: 0,
    step: tau * op.frequency * (op.mode === 'fixed' ? 1 : noteHz) / sampleRate,
    a: frames(op.attack), d: frames(op.decay), r: frames(op.release)
  }))]
  const tail = Math.max(...ops.slice(1).map(op => op.r))
  const sustainAt = Math.max(...ops.slice(1).map(op => op.a + op.d))
  const values = new Float64Array(7)
  let age = 0, released = -1
  function held(op) {
    if (age < op.a) return age / op.a
    if (age < op.a + op.d) return 1 + (op.sustain - 1) * (age - op.a) / op.d
    return op.sustain
  }
  return {
    bend(semitones) {
      if (!Number.isFinite(semitones) || Math.abs(semitones) > 24) throw new RangeError("bend")
      for (let i = 1; i <= 6; i++) {
        const op = ops[i]
        if (op.mode === "ratio") op.step = tau * op.frequency * noteHz * 2 ** (semitones / 12) / sampleRate
      }
    },
    get done() { return released >= tail },
    release() {
      if (released >= 0) return
      for (let i = 1; i <= 6; i++) ops[i].start = held(ops[i])
      released = 0
    },
    render(out) {
      // Multi-operator feedback and moving envelopes retain sample ordering.
      if (from === to && released < 0 && age >= sustainAt) {
        age += out.length
        return steady(ops, graphs[patch.algorithm-1], patch.feedback, values, out)
      }
      for (let frame = 0; frame < out.length; frame++) {
        if (released >= tail) {
          out.fill(0, frame)
          return frame
        }
        const sustained = released < 0 && age >= sustainAt
        const feedback = values[from] * patch.feedback
        for (let i = 6; i >= 1; i--) {
          const op = ops[i]
          const env = sustained ? op.sustain : released < 0 ? held(op)
            : released >= op.r ? 0 : op.start * (1 - released / op.r)
          let modulation = i === to ? feedback : 0
          const sources = inputs[i]
          for (let j = 0; j < sources.length; j++) modulation += values[sources[j]]
          values[i] = op.level * env * Math.sin(op.phase + tau * modulation)
          op.phase += op.step
          if (op.phase >= tau) op.phase = op.phase < 2*tau ? op.phase-tau : op.phase%tau
        }
        let sum = 0
        for (let j = 0; j < carriers.length; j++) sum += values[carriers[j]]
        out[frame] = sum / carriers.length
        age++
        if (released >= 0) released++
      }
      return out.length
    }
  }
}
