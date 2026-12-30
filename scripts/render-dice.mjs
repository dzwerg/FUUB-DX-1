import {editor} from '../studio/model.mjs'
import {desktopValues,importDesktop} from '../studio/desktop.mjs'
import {instrument} from '../engine/instrument.mjs'
import {effects} from '../engine/effects.mjs'
import {writeFileSync} from 'node:fs'

const {roll}=await import(process.argv[2]||'../engine/random.mjs')
const initial=desktopValues({parts:editor().parts,mode:'Dual',split:60,mix:50,chorus:0,reverb:0,bypass:false})
const sr=48000, out=new Float32Array(128)
for(const name of ['everything','chaos']){
  let values=initial
  for(let i=0;i<1000;i++){
    values=roll(values,name,0,0,(i*2654435761)>>>0)
    const {parts:{A,B},mix,chorus,reverb,bypass}=importDesktop(['FUUB1',...values].join(' '))
    const synth=instrument(A,B,sr),fx=effects(sr)
    synth.configure('Dual')
    synth.blend(mix/100)
    if(!bypass) fx.set(chorus/100,reverb/100)
    const audio=new Float32Array(192*128)
    let offset=0
    for(const key of [48,60]){
      synth.panic()
      fx.panic()
      const note=synth.on(key)
      for(let j=0;j<(key===48?48:144);j++){
        if(j===96) synth.off(note)
        synth.render(out)
        fx.process(out)
        audio.set(out,offset)
        offset+=128
      }
    }
    writeFileSync(1,audio)
  }
}
