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
    for(const bend of [0,24,-12]){
      a.bend(bend)
      b.bend(bend)
      const x=new Float32Array(10000),y=new Float32Array(10000)
      if(bend<0){a.release();b.release()}
      a.render(x)
      b.render(y)
      assert.ok(x.every((v,i)=>Object.is(v,y[i])),sr+' algorithm '+algorithm)
    }
  }
  console.log('PASS identical samples for 64 algorithm and rate pairs')
}
