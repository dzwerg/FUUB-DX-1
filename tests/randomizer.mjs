import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {dice,roll,rules} from '../engine/random.mjs'
import {desktopValues,importDesktop} from '../studio/desktop.mjs'
import {editor} from '../studio/model.mjs'
import {instrument} from '../engine/instrument.mjs'
import {effects} from '../engine/effects.mjs'

if(!process.argv.includes('--web')){
  const {header}=await import('../native/generate-random.mjs')
  assert.equal(readFileSync(new URL('../native/random.hpp',import.meta.url),'utf8').replaceAll('\r',''),header)
}
const start=desktopValues({parts:editor().parts,mode:'Split',mix:22,split:71,chorus:88,reverb:99,bypass:true})
const range=(base,n)=>Array.from({length:n},(_,i)=>base+i)
for(let i=0;i<100;i++){
  const part=i%2,op=Math.floor(i/2)%6
  const base=6+part*66
  const allowed={A:range(6,66),B:range(72,66),chaos:[0,...range(3,135)],everything:[0,...range(3,135)],
    op:range(base+18+8*op,8),all:range(base+18,48),algo:[base],
    filter:[2,3,4,5,7,14,15,16,17].map(n=>base+n),lfo:[base+8,base+9],fx:[3,4,5]}
  for(const name of dice){
    const after=roll(start,name,part,op,(i*2654435761)>>>0)
    importDesktop(['FUUB1',...after].join(' '))
    if(name==='everything'){
      assert(after[0]>=.27&&after[0]<=.73&&after[5]===0)
      assert([6,72].some(b=>after[b+10]===0&&after[b+12]===1))
      for(const b of [6,72]) for(let j=0;j<6;j++) assert.equal(after[b+18+j*8],0)
    }
    after.forEach((v,k)=>{
      if(!allowed[name].includes(k)) assert.equal(v,start[k],name)
    })
    if(i===99) console.log('PASS 100 rolls for',name)
  }
}

for(const ratio of [1,1.375]){
  const values=start.slice()
  let draw=0
  rules(3,0,0,(k,v)=>values[k]=v,()=>draw++===1?ratio*1000-1:0)
  assert.equal(values[24],0)
  assert.equal(values[25],ratio)
}

// Force both endpoints, including silent patches and identical layers.
for(const high of [false,true]){
  const values=start.slice()
  rules(9,0,0,(k,v)=>values[k]=v,n=>high||n===8?n-1:0)
  const env=high?[.5,60,1,3]:[0,0,0,0]
  const op=high?[1,64,20000,1]:[0,.001,.001,0]
  const part=high?[32,1,20000,20000,1,1,1,8,40,8]:[1,0,0,0,0,0,0,-8,0,0]
  part.push(...env,...env)
  for(let i=0;i<6;i++) part.push(...op,...env)
  const v=Number(high)
  assert.deepEqual(values,[v,start[1],start[2],v,v,v,...part,...part])
  importDesktop(['FUUB1',...values].join(' '))
}
for(let i=0;i<32;i++){
  rules(5,0,0,(k,v)=>assert.deepEqual([k,v],[6,i+1]),n=>{
    assert.equal(n,32)
    return i
  })
}

// Silence is valid for individual patches. A whole series of inaudible
// attacks on short notes was a regression even though all samples were finite.
let audible=0
for(let i=0;i<16;i++){
  const values=roll(start,'chaos',0,0,(i*2654435761)>>>0)
  const {parts:{A,B}}=importDesktop(['FUUB1',...values].join(' '))
  const synth=instrument(A,B,48000)
  synth.configure('Single',30)
  synth.on(60)
  const out=new Float32Array(128)
  let peak=0
  for(let block=0;block<75;block++){
    synth.render(out)
    for(const sample of out) peak=Math.max(peak,Math.abs(sample))
  }
  assert(Number.isFinite(peak))
  if(peak>.001) audible++
}
assert(audible>=12, audible+' of 16 short notes above -60 dBFS')
console.log('PASS',audible,'of 16 short notes above -60 dBFS')

for(const sr of [44100,48000]){
  const peaks=[]
  for(let i=0;i<2;i++){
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
      assert(Number.isFinite(peak)&&peak<=1,[sr,i,mode,peak])
      peaks.push(peak)
    }
  }
  console.log('PASS',sr,peaks.length,'renders, peaks',Math.min(...peaks),Math.max(...peaks))
}

if(process.argv[2] && process.argv[2]!=='--web'){
  const rows=execFileSync(process.argv[2],['--dice'],{encoding:'utf8'}).trim().split(/\r?\n/)
  assert.equal(rows.length,120)
  let patch=Array(138).fill(0),seed=123456789
  patch[6]=5
  patch[72]=22
  for(let i=0;i<120;i++){
    const pick=n=>{
      seed=(1664525*seed+1013904223)>>>0
      return Math.floor(seed*n/4294967296)
    }
    rules(i%10,Math.floor(i/60),Math.floor(i/10)%6,(j,v)=>patch[j]=v,pick,j=>patch[j])
    assert.deepEqual(rows[i].trim().split(/\s+/).map(Number),patch)
  }
  console.log('PASS 120 C++ and JS rolls match')
}
