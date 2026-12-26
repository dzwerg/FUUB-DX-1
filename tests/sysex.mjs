import {encode,decode,fromPart,toPart} from '../engine/sysex.mjs'
import {editor} from '../studio/model.mjs'
import {snapshot} from '../engine/patch.mjs'
import assert from 'node:assert/strict'
const v=fromPart(editor().parts.A)
assert.equal(snapshot(toPart(v)).algorithm,5)
for(const count of [1,32]){
  const voices=Array.from({length:count},(_,i)=>{
    const x=v.slice()
    x[134]=i
    x[11]=3
    x[12]=2
    x[13]=7
    x[20]=14
    x[16]=99
    x[17]=1
    x[18]=31
    return x
  })
  const raw=encode(voices,15)
  assert.equal(raw.length,count===1?163:4104)
  if(count===32) assert.deepEqual([...raw.slice(17,23)],[11,119,0,99,63,0])
  assert.deepEqual(decode(raw),{channel:15,voices})
  assert.deepEqual(encode(decode(raw).voices,15),raw)
  for(const index of [0,1,3,4,5,6,raw.length-2,raw.length-1]){
    const bad=raw.slice()
    bad[index]^=1
    assert.throws(()=>decode(bad))
  }
  assert.throws(()=>decode(raw.slice(1)))
  const bad=raw.slice()
  bad[6]=100
  bad[bad.length-2]=(raw.at(-2)+raw[6]-100)&127
  assert.throws(()=>decode(bad))
}
console.log('PASS DX7 single and bank packing, bounds, framing and checksums')

const imported=v.slice()
imported[11]=3
imported[20]=12
imported[140]=88
imported[145]=88
const e=editor()
e.replace('B',toPart(imported,12))
const reloaded=snapshot(JSON.parse(JSON.stringify(e.parts.B)))
assert.equal(reloaded.legacy.channel,12)
assert.deepEqual(fromPart(reloaded),imported)
assert.throws(()=>{reloaded.legacy.voice[1]=0})
e.copy('B')
e.edit('A',p=>p.operators[5].level=.5)
const edited=fromPart(e.parts.A)
assert.deepEqual(edited,imported.map((v,i)=>i===16?50:v))
assert.deepEqual(fromPart(e.parts.B),imported)
e.undo()
assert.deepEqual(fromPart(e.parts.A),imported)
assert.throws(()=>snapshot({...reloaded,legacy:{voice:[1]}}))
console.log('PASS imported metadata, isolated edits, local persistence and undo')
