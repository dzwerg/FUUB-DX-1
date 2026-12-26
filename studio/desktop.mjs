// FUUB1 uses the stable plain-value order in native/controls.hpp.
import {restore} from './storage.mjs'

const modes=['Single','Dual','Split']
const envelope=e=>[e.attack,e.decay,e.sustain,e.release]
export function exportDesktop(state){
  return ['FUUB1',...desktopValues(restore(JSON.stringify(state))),''].join('\n')
}

export function desktopValues(s){
  const fields=[s.mix/100,modes.indexOf(s.mode),s.split,s.chorus/100,s.reverb/100,+s.bypass]
  for(const p of [s.parts.A,s.parts.B]){
    const h=p.hybrid
    fields.push(p.algorithm,p.feedback,h.highPass,h.lowPass,+(h.slope===24),h.resonance,
      +(h.converter==='Vintage'),h.depth,h.rate,h.amount,...envelope(h.amp),...envelope(h.contour))
    for(const op of p.operators){
      const fixed=op.mode==='fixed'
      fields.push(+fixed,fixed?1:op.frequency,fixed?op.frequency:440,op.level,...envelope(op))
    }
  }
  return fields
}

export function importDesktop(text,links={}){
  const tokens=text.trim().split(/\s+/)
  if(tokens.length!==139||tokens[0]!=='FUUB1') throw Error('Format')
  let pos=1
  function read(min=0,max=1,integer=false){
    const token=tokens[pos++]
    const v=Number(token)
    if(!/^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(token)||
       !Number.isFinite(v)||v<min||v>max||(integer&&!Number.isInteger(v))) throw Error('Range')
    return v
  }
  const flag=()=>Boolean(read(0,1,true))
  const percent=()=>Math.round(100*read())
  const env=()=>({attack:read(0,60),decay:read(0,60),sustain:read(),release:read(0,60)})
  function part(){
    const algorithm=read(1,32,true), feedback=read()
    const hybrid={highPass:read(0,20000),lowPass:read(0,20000),slope:flag()?24:12,
      resonance:read(),converter:flag()?'Vintage':'Modern',depth:read(-8,8),rate:read(0,40),
      amount:read(0,8),amp:env(),contour:env()}
    const operators=Array.from({length:6},()=>{
      const fixed=flag(),ratio=read(.001,64),hz=read(.001,20000)
      return {mode:fixed?'fixed':'ratio',frequency:fixed?hz:ratio,level:read(),...env()}
    })
    return {version:1,algorithm,feedback,hybrid,operators}
  }
  const s={version:1,mix:percent(),mode:modes[read(0,2,true)],split:read(0,127,true),
    chorus:percent(),reverb:percent(),bypass:flag(),parts:{A:part(),B:part()},links}
  return restore(JSON.stringify(s))
}
