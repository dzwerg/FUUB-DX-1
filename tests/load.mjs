// Offline render budget probe, not a hardware dropout counter.
import {editor} from '../studio/model.mjs'
import {instrument} from '../engine/instrument.mjs'
import {effects} from '../engine/effects.mjs'
import {performance} from 'node:perf_hooks'
const {A,B}=editor().parts
for(const sr of [44100,48000]) for(const count of [1,4,8,16]){
  const synth=instrument(A,B,sr)
  synth.configure('Dual')
  const fx=effects(sr)
  fx.set(.5,.4)
  for(let i=0;i<count;i++) synth.on(48+i)
  const out=new Float32Array(128)
  const block=()=>{synth.render(out);fx.process(out)}
  for(let i=0;i<200;i++) block()
  const times=[], budget=128000/sr, n=Math.ceil(sr*10/128)
  const cpu=process.cpuUsage()
  for(let i=0;i<n;i++){
    const start=performance.now()
    block()
    times.push(performance.now()-start)
  }
  const {user,system}=process.cpuUsage(cpu)
  times.sort((a,b)=>a-b)
  console.log(sr,count,'Dual CPU%',((user+system)/1e5).toFixed(1),
    'p99 ms',times[Math.floor(.99*n)].toFixed(3),'over budget',times.filter(t=>t>budget).length,'/',n)
}
