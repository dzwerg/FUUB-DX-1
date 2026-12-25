import {hybrid} from './hybrid.mjs'
import {snapshot} from './patch.mjs'
import {createVoice} from './voice.mjs'

function midi(value) {
  if (!Number.isInteger(value) || value < 0 || value > 127) throw new RangeError('MIDI value')
  return value
}

export function instrument(a, b, sampleRate) {
  const parts = {A:snapshot(a), B:snapshot(b)}
  const notes = new Map()
  let mode = 'Single', split = 60, pedal = false, bend = 0
  let paths = 0
  let blend = .5
  const scratch = new Float32Array(128)

  function remove(id) {
    paths -= notes.get(id).layers.length
    notes.delete(id)
  }
  function release(note) {
    for (const layer of note.layers) {
      layer.voice.release()
      layer.fx?.release()
    }
  }
  return {
    blend(value) {
      if (!Number.isFinite(value) || value < 0 || value > 1) throw new RangeError("blend")
      blend = value
    },
    get paths() { return paths },
    part(key, patch) {
      if (!Object.hasOwn(parts,key)) throw new RangeError('part')
      if (patch !== undefined) parts[key] = snapshot(patch)
      return parts[key]
    },
    configure(next, boundary = split) {
      if (!['Single','Dual','Split'].includes(next)) throw new RangeError('mode')
      split = midi(boundary)
      mode = next
    },
    on(key, velocity = 127) {
      midi(key)
      if (!midi(velocity)) throw new RangeError('use off for zero velocity')
      const names = mode === 'Dual' ? ['A','B'] : [mode === 'Split' && key >= split ? 'B' : 'A']
      const layers = names.map(name => {
        const voice = createVoice(parts[name],440 * 2 ** ((key-69)/12),sampleRate)
        voice.bend(bend)
        const config = parts[name].hybrid
        return {name,voice,fx:config && hybrid(config,sampleRate)}
      })
      while (paths + layers.length > 32) remove(notes.keys().next().value)
      const id = Symbol()
      notes.set(id,{id, layers, velocity, pressure:0, held:true})
      paths += layers.length
      return id
    },
    off(id) {
      const note = notes.get(id)
      if (!note?.held) return
      note.held = false
      if (!pedal) release(note)
    },
    sustain(down) {
      pedal = Boolean(down)
      if (!pedal) for (const note of notes.values()) if (!note.held) release(note)
    },
    pressure(id,value) {
      const note = notes.get(id)
      if (note) note.pressure = midi(value)
    },
    bend(semitones) {
      if (!Number.isFinite(semitones) || Math.abs(semitones)>24) throw new RangeError('bend')
      bend = semitones
      for (const note of notes.values()) for (const layer of note.layers) layer.voice.bend(bend)
    },
    panic() {
      notes.clear()
      paths = bend = 0
      pedal = false
    },
    render(out) {
      out.fill(0)
      for (const note of notes.values()) {
        const gain = note.velocity / 127 * (.75 + .25 * note.pressure / 127) / 32
        let done = true
        for (let index=0; index<note.layers.length; ++index) {
          const {name,voice,fx} = note.layers[index]
          const weight = note.layers.length === 1 ? 1 : 2 * (name === "A" ? 1-blend : blend)
          for (let i=0;i<out.length && !voice.done;i+=128) {
            const block = i+128<=out.length ? scratch : scratch.subarray(0,out.length-i)
            const length = voice.render(block)
            fx?.apply(block,length)
            for (let j=0;j<block.length;j++) out[i+j] += gain * weight * block[j]
          }
          if (!voice.done) done = false
        }
        if (done) remove(note.id)
      }
    }
  }
}
