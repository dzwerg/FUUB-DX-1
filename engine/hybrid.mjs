import {filter} from './filter.mjs'

function check(x,min,max) {
  if (!Number.isFinite(x) || x<min || x>max) throw new RangeError('hybrid parameter')
  return x
}
function envelope({attack=0,decay=0,sustain=1,release=0}={}) {
  return Object.freeze({attack:check(attack,0,60),decay:check(decay,0,60),
    sustain:check(sustain,0,1),release:check(release,0,60)})
}
export function settings({highPass=0,lowPass=0,slope=12,resonance=0,
  amp,contour,depth=0,rate=1,amount=0,converter='Modern'}={}) {
  if (!['Modern','Vintage'].includes(converter)) throw new RangeError('converter')
  filter(48000,{highPass,lowPass,slope,resonance})
  return Object.freeze({highPass,lowPass,slope,resonance,converter,
    amp:amp===undefined ? undefined : envelope(amp),contour:envelope(contour),
    depth:check(depth,-8,8),rate:check(rate,0,40),amount:check(amount,0,8)})
}

function curve(env,sr) {
  const a=Math.round(env.attack*sr), d=Math.round(env.decay*sr), r=Math.round(env.release*sr)
  function held(t) {
    if (t<a) return t/a
    if (t<a+d) return 1+(env.sustain-1)*(t-a)/d
    return env.sustain
  }
  return (age,off) => off<0 ? held(age) :
    age-off>=r ? 0 : held(off)*(1-(age-off)/r)
}

export function hybrid(config,sr) {
  const process = filter(sr,config)
  const amp = config.amp && curve(config.amp,sr)
  const contour = curve(config.contour,sr)
  const speed = 2*Math.PI*config.rate/sr
  const settle = e => e ? Math.round(e.attack*sr)+Math.round(e.decay*sr) : 0
  const sustainedAt = Math.max(settle(config.amp),settle(config.contour))
  const gain = config.amp?.sustain ?? 1
  const depth = config.depth ? config.depth*config.contour.sustain : 0
  const vintage = config.converter==='Vintage'
  const amount = config.amount
  // A static modern filter with unity VCA needs neither per-sample
  // modulation nor envelope evaluation before key-up.
  const steady = !config.amount && !config.depth && config.converter === 'Modern' &&
    (!amp || (!config.amp.attack && config.amp.sustain === 1))
  let age=0, off=-1
  return {
    release() { if (off<0) off=age },
    apply(out,length=out.length) {
      if (steady && off < 0) {
        age += length
        if (config.highPass || config.lowPass)
          for (let i=0; i<length; ++i) out[i] = process(out[i])
        return
      }
      // When both envelopes have settled, use their exact sustain values
      // for this block. Keep the LFO sample clock and filter state continuous.
      if (off<0 && age>=sustainedAt) {
        for (let i=0;i<length;i++) {
          const octaves = amount ? depth+amount*Math.sin(speed*(age+i)) : depth
          const x = vintage ? Math.round(out[i]*2047)/2047 : out[i]
          out[i] = process(x,octaves)*gain
        }
        age += length
        return
      }
      for (let i=0;i<length;i++,age++) {
        const lfo = config.amount ? config.amount*Math.sin(speed*age) : 0
        const octaves = config.depth ? config.depth*contour(age,off)+lfo : lfo
        const x = config.converter==='Vintage' ? Math.round(out[i]*2047)/2047 : out[i]
        out[i] = process(x,octaves)*(amp ? amp(age,off) : 1)
      }
    }
  }
}
