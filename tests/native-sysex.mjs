import assert from 'node:assert/strict'
import {execFileSync,spawnSync} from 'node:child_process'
import {mkdtempSync,writeFileSync,readFileSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join,resolve} from 'node:path'
import {encode,fromPart,toPart} from '../engine/sysex.mjs'
import {editor} from '../studio/model.mjs'
import {importDesktop} from '../studio/desktop.mjs'

if(!process.argv[2]) console.log('SKIP optional native SysEx comparison')
else {
  const temp=mkdtempSync(join(tmpdir(),'fuub-syx-'))
  const binary=resolve(process.argv[2])
  const batch=input=>execFileSync(binary,['--batch'],{cwd:temp,input,encoding:'utf8'})
  try{
    const voice=fromPart(editor().parts.A)
    batch('export A default.syx')
    assert.deepEqual(new Uint8Array(readFileSync(join(temp,'default.syx'))),encode([voice]))
    for(const count of [1,32]){
      const voices=Array.from({length:count},(_,i)=>{
        const x=voice.slice()
        x[134]=i
        x[145]=88
        x[11]=3
        x[12]=2
        x[13]=7
        x[20]=14
        x[17]=1
        x[18]=31
        x[19]=99
        x[143]=7
        x[142]=5
        return x
      })
      const data=encode(voices,13)
      const path=join(temp,'test bank.syx')
      writeFileSync(path,data)
      const load='import B "test bank.syx" '+count+'\n'
      const save=(count===32?'bank':'export')+' A out.syx'
      const state=importDesktop(batch(load+'copy B\nset 68 0.3\nundo\n'+save))
      assert.equal(state.parts.B.algorithm,count)
      const expected=toPart(voices.at(-1))
      assert.ok(Math.abs(state.parts.B.operators[5].frequency-expected.operators[5].frequency)<1e-8)
      const saved=()=>new Uint8Array(readFileSync(join(temp,'out.syx')))
      assert.deepEqual(saved(),data)
      batch(load+'copy B\nset 68 0.3\n'+save)
      voices.at(-1)[16]=30
      assert.deepEqual(saved(),encode(voices,13))
      const corrupt=data.slice()
      corrupt[6]=100
      corrupt[corrupt.length-2]=(data.at(-2)+data[6]-100)&127
      for(const invalid of [data.slice(1),data.map((x,i)=>i===8?x^1:x),corrupt]){
        writeFileSync(path,invalid)
        assert.equal(spawnSync(binary,['--batch'],{cwd:temp,input:load}).status,8)
      }
    }
    console.log('PASS native DX7 import, isolated edit, single/bank retention and malformed data')
  }finally{rmSync(temp,{recursive:true,force:true})}
}
