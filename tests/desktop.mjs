import assert from 'node:assert/strict'
import {editor} from '../studio/model.mjs'
import {exportDesktop,importDesktop} from '../studio/desktop.mjs'

const model=editor()
const state={version:1,mode:'Dual',split:66,mix:50,chorus:0,reverb:0,bypass:false,links:{},parts:model.parts}
assert.deepEqual(importDesktop(exportDesktop(state)),state)
model.edit('B',p=>{
  p.algorithm=32
  p.operators[3].mode='fixed'
  p.operators[3].frequency=19234.56
  Object.assign(p.hybrid,{depth:-5.5,highPass:93,slope:24,converter:'Vintage'})
})
Object.assign(state,{mode:'Split',split:127,bypass:true,chorus:20,reverb:55,parts:model.parts})
const text=exportDesktop(state)
assert.deepEqual(importDesktop(text),state)
for(const [i,v] of [[0,'FUUB2'],[1,'NaN'],[2,'1.1'],[6,'2'],[7,'33'],[27,'20001'],[138,'-1']]){
  const fields=text.trim().split('\n')
  fields[i]=v
  assert.throws(()=>importDesktop(fields.join('\n')))
}
assert.throws(()=>importDesktop(text+'5'))
assert.throws(()=>importDesktop(text.slice(0,100)))
console.log('PASS desktop preset mapping, fixed tuning, bounds and framing')

if(process.argv[2]){
  const {execFileSync,spawnSync}=await import('node:child_process')
  const {mkdtempSync,writeFileSync,rmSync}=await import('node:fs')
  const {tmpdir}=await import('node:os')
  const {join}=await import('node:path')
  const temp=mkdtempSync(join(tmpdir(),'fuub-presets-'))
  try{
    const path=join(temp,'test patch.fuub')
    const args=['--check-preset',path]
    writeFileSync(path,text)
    assert.deepEqual(importDesktop(execFileSync(process.argv[2],args,{encoding:'utf8'})),state)
    writeFileSync(path,text.slice(0,100))
    assert.equal(spawnSync(process.argv[2],args).status,8)
    console.log('PASS Studio to standalone to Studio and truncated preset rejection')
  }finally{rmSync(temp,{recursive:true,force:true})}
}
