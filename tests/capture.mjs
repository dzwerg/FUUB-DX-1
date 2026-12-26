import assert from 'node:assert/strict'
import {sample,zones} from '../studio/mpc.mjs'
import {editor} from '../studio/model.mjs'
import {pcm,wavHeader} from '../studio/wav.mjs'

const patch={parts:editor().parts,mode:'Dual',split:60,mix:50,chorus:0,reverb:0,bypass:false}
for(let split=0;split<128;split++){
  const map=zones({mode:'Split',split})
  let next=0
  for(const {low,root,high} of map){
    assert.equal(low,next)
    assert(low<=root && root<=high && root-low<=1 && high-root<=1)
    assert(!(low<split && high>=split))
    next=high+1
  }
  assert.equal(next,128)
}
assert.equal(zones(patch).length,43)
const A=sample({...patch,mode:'Single'},60)
const B=sample({...patch,mode:'Split'},60)
assert.deepEqual(A,sample({...patch,mode:'Split',split:61},60))
assert.notDeepEqual(A,B)
const dry=sample(patch,60)
assert.notDeepEqual(dry,sample({...patch,mix:0},60))
const wet={...patch,chorus:70,reverb:80}
assert.notDeepEqual(dry,sample(wet,60))
assert.deepEqual(dry,sample({...wet,bypass:true},60))
assert.deepEqual([...pcm([-2,-1,0,1,2])],[0,128,0,128,0,0,255,127,255,127])
assert.equal(new DataView(wavHeader(44100,100).buffer).getUint32(40,true),100)

// Exercise the actual worklet logic and transferable buffers without a device.
let Synth
globalThis.registerProcessor=(_,Class)=>{Synth=Class}
globalThis.AudioWorkletProcessor=class {
  port={postMessage:(msg,transfer)=>chunks.push(structuredClone(msg,{transfer}))}
}
const chunks=[]
await import('../studio/audio.mjs')
for(const rate of [44100,48000]){
  globalThis.sampleRate=rate
  const synth=new Synth({processorOptions:patch.parts})
  const send=(...data)=>synth.port.onmessage({data})
  send('mode','Dual',60)
  send('fx',.7,.8)
  send('record')
  send('on','k',60,127)
  const audio=new Float32Array(128*70)
  for(let i=0;i<audio.length;i+=128) synth.process([],[[audio.subarray(i,i+128)]])
  send('stop')
  assert.deepEqual(chunks.map(x=>x.count),[8192,768])
  assert(chunks[1].done)
  const captured=Float32Array.from(chunks.flatMap(x=>[...x.block.subarray(0,x.count)]))
  assert.deepEqual(captured,audio)
  if(rate===44100) assert.deepEqual(audio,sample(wet,60).subarray(0,audio.length))
  chunks.length=0
  send('record')
  assert.equal(synth.remaining,rate*600)
  synth.remaining=73
  synth.process([],[[new Float32Array(128)]])
  send('stop')
  assert.equal(chunks.length,1)
  assert(chunks.pop().done)
}
console.log('PASS all split points, modes, effects, PCM, exact worklet capture and auto-stop at both rates')
