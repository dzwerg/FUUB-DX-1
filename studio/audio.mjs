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
        case 'record':
          this.remaining=Math.min(sampleRate*600,32*1024*1024)
          this.buffer=new Float32Array(8192)
          this.used=0
          break
        case 'stop':
          if(this.buffer) this.flush(true)
          break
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
  flush(done){
    const block=this.buffer
    this.port.postMessage({block,count:this.used,done},[block.buffer])
    this.buffer=done?null:new Float32Array(8192)
    this.used=0
  }
  process(_,outputs) {
    const out=outputs[0][0]
    this.synth.render(out)
    this.fx.process(out)
    for(let i=0;i<out.length;i++) out[i]=.45*Math.tanh(3*out[i])
    if(this.buffer){
      let offset=0
      while(offset<out.length && this.buffer){
        const n=Math.min(this.remaining,out.length-offset,this.buffer.length-this.used)
        this.buffer.set(n===out.length?out:out.subarray(offset,offset+n),this.used)
        this.used+=n
        this.remaining-=n
        offset+=n
        if(!this.remaining || this.used===this.buffer.length) this.flush(!this.remaining)
      }
    }
    return true
  }
}
registerProcessor('fuub',Synth)
