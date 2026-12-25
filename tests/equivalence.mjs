// Optional regression comparison against a checkout or git archive.
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import {createVoice} from '../engine/voice.mjs'
import {editor} from '../studio/model.mjs'
import assert from 'node:assert/strict'
if(!process.argv[2]){
  console.log('SKIP optional reference checkout comparison')
}else{
  const {createVoice:original}=await import(pathToFileURL(resolve(process.argv[2],'engine/voice.mjs')))
  const {A}=editor().parts
  for(const sr of [44100,48000]) for(let algorithm=1;algorithm<=32;algorithm++){
    const patch={...A,algorithm,feedback:1}
    const a=original(patch,880,sr), b=createVoice(patch,880,sr)
    for(const bend of [0,24,7,0,-12]){
      a.bend(bend)
      b.bend(bend)
      const x=new Float32Array(10000),y=new Float32Array(10000)
      if(bend<0){a.release();b.release()}
      a.render(x)
      b.render(y)
      assert.ok(x.every((v,i)=>Object.is(v,y[i])),sr+' algorithm '+algorithm)
    }
  }
  const {instrument} = await import('../engine/instrument.mjs')
  const {instrument:reference} = await import(pathToFileURL(resolve(process.argv[2],'engine/instrument.mjs')))
  for(const sr of [44100,48000]){
    const {A,B} = editor().parts
    const rigs = [reference, instrument].map(factory=>{
      const s=factory(A,B,sr)
      s.configure('Dual')
      const ids=Array.from({length:16},(_,i)=>s.on(43+i,80+i))
      return {s,ids}
    })
    for(let i=0;i<380;i++){
      const blocks=rigs.map(({s,ids})=>{
        if(i===192) s.bend(3)
        if(i===200) s.on(77)
        if(i===203) ids.forEach(id=>s.off(id))
        const data = new Float32Array(i%3===0 ? 127 : 128)
        s.render(data)
        return data
      })
      assert.deepEqual(blocks[0],blocks[1])
    }
  }
  console.log('PASS complete 32-path factory mix through bend, stealing and release')
  console.log('PASS identical samples for 64 algorithm and rate pairs')
}
