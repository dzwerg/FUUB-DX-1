import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {header} from '../native/generate-random.mjs'
import {dice,roll,rules,masks} from '../engine/random.mjs'
import {desktopValues,importDesktop} from '../studio/desktop.mjs'
import {editor} from '../studio/model.mjs'
import {instrument} from '../engine/instrument.mjs'
import {effects} from '../engine/effects.mjs'

assert.equal(readFileSync(new URL('../native/random.hpp',import.meta.url),'utf8').replaceAll('\r',''),header)
const start=desktopValues({parts:editor().parts,mode:'Split',mix:22,split:71,chorus:88,reverb:99,bypass:true})
const range=(base,n)=>Array.from({length:n},(_,i)=>base+i)
for(const part of [0,1]) for(const op of range(0,6)){
  const base=6+part*66
  const allowed={A:range(6,66),B:range(72,66),everything:[0,...range(3,135)],
    op:range(base+18+8*op,8),all:range(base+18,48),algo:[base],
    filter:[2,3,4,5,7,14,15,16,17].map(n=>base+n),lfo:[base+8,base+9],fx:[3,4,5]}
  for(const name of dice){
    let before=start
    for(let i=0;i<64;i++){
      const after=roll(before,name,part,op,(i*2654435761)>>>0)
      const changed=after.flatMap((v,k)=>v===before[k]?[]:[k])
      assert(changed.length&&changed.every(k=>allowed[name].includes(k)),name)
      if(name==='all') for(const j of range(0,6)) assert(changed.includes(base+21+8*j))
      if(name==='everything'){
        assert(changed.includes(0)&&changed.includes(3)&&changed.includes(6)&&changed.includes(72))
        assert([6,72].some(b=>[2,4,6,7,9,10].every(k=>after[b+k]===0)&&after[b+12]===1))
      }
      if(name==='lfo') assert(after[base+9]>0)
      importDesktop(['FUUB1',...after].join(' '))
      before=after
    }
  }
}

// Even if five operators are muted, an algorithm-only roll should
// still route the remaining audible one to the output.
for(const part of [0,1]) for(const audible of range(0,6)){
  const base=6+part*66
  let values=start.slice()
  values[base]=32
  for(const i of range(0,6)) values[base+21+8*i]=i===audible ? .8 : 0
  for(let seed=0;seed<32;seed++){
    const next=roll(values,'algo',part,0,seed)
    assert.notEqual(next[base],values[base])
    assert(masks[next[base]-1]&(1<<audible))
    values=next
  }
}

for(const sr of [44100,48000]){
  const peaks=[]
  for(let i=0;i<64;i++){
    const values=roll(start,'everything',0,0,(i*2654435761)>>>0)
    const {parts:{A,B},mix,chorus,reverb}=importDesktop(['FUUB1',...values].join(' '))
    const fx=effects(sr)
    fx.set(chorus/100,reverb/100)
    for(const mode of ['Single','Split','Dual']){
      const synth=instrument(A,B,sr)
      synth.configure(mode,30)
      synth.blend(mix/100)
      synth.on(36+i%48)
      const out=new Float32Array(128)
      let peak=0
      for(let j=0;j<64;j++){
        synth.render(out)
        if(mode==='Dual') fx.process(out)
        for(const v of out) peak=Math.max(peak,Math.abs(v))
      }
      assert(peak>.0005&&peak<.1,[sr,i,mode,peak])
      peaks.push(peak)
    }
  }
  console.log('PASS',sr,peaks.length,'renders, peaks',Math.min(...peaks),Math.max(...peaks))
}

if(process.argv[2]){
  const rows=execFileSync(process.argv[2],['--dice'],{encoding:'utf8'}).trim().split(/\r?\n/)
  assert.equal(rows.length,108)
  let patch=Array(138).fill(0),seed=123456789
  patch[6]=5
  patch[72]=22
  for(let i=0;i<108;i++){
    const pick=n=>{
      seed=(1664525*seed+1013904223)>>>0
      return Math.floor(seed*n/4294967296)
    }
    rules(i%9,Math.floor(i/54),Math.floor(i/9)%6,j=>patch[j],(j,v)=>patch[j]=v,pick,n=>masks[n-1])
    assert.deepEqual(rows[i].trim().split(/\s+/).map(Number),patch)
  }
  console.log('PASS 108 C++ and JS rolls match')
}
