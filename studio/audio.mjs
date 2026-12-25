import {effects} from '../engine/effects.mjs'
import {instrument} from '../engine/instrument.mjs'
class Synth extends AudioWorkletProcessor {
  constructor({processorOptions:{A,B}}) {
    super()
    const synth=this.synth=instrument(A,B,sampleRate)
    const keys=new Map()
    const fx=this.fx=effects(sampleRate)
    this.port.onmessage=({data:[cmd,id,value,velocity]})=>{
      switch(cmd) {
        case 'on':
          synth.off(keys.get(id))
          keys.set(id,synth.on(value,velocity))
          break
        case 'off': synth.off(keys.get(id)); keys.delete(id); break
        case 'panic': keys.clear(); fx.panic(); synth.panic(); break
        case 'part': synth.part(id,value); break
        case 'mode': synth.configure(id,value); break
        case 'blend': synth.blend(id); break
        case 'fx': fx.set(id,value); break
        case 'pressure': synth.pressure(keys.get(id),value); break
        case 'bend': synth.bend(id); break
        case 'sustain': synth.sustain(id); break
      }
    }
  }
  process(_,outputs) {
    const out=outputs[0][0]
    this.synth.render(out)
    this.fx.process(out)
    for(let i=0;i<out.length;i++) out[i]=.45*Math.tanh(3*out[i])
    return true
  }
}
registerProcessor('fuub',Synth)
