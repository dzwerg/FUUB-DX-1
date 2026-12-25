// DX7 VCED fields grouped by their VMEM bytes, [width, inclusive maximum].
const field=max=>[[7,max]]
const repeat=(n,max)=>Array.from({length:n},()=>field(max))
const operator=[...repeat(11,99),[[2,3],[2,3]],[[3,7],[4,14]],
  [[2,3],[3,7]],field(99),[[1,1],[5,31]],field(99)]
const schema=[...Array(6).fill(operator).flat(),...repeat(8,99),field(31),
  [[3,7],[1,1]],...repeat(4,99),[[1,1],[3,5],[3,7]],field(48),...repeat(10,127)]
function requireValid(condition){
  if(!condition) throw new RangeError('Invalid DX7 data')
}
function reorder(bytes,pack){
  const copy=Array.from(bytes)
  for(let i=0;i<126;i+=21){
    const [detune]=copy.splice(i+(pack?20:14),1)
    copy.splice(i+(pack?14:20),0,detune)
  }
  return copy
}
function convert(data,packed){
  requireValid(data.length===(packed?128:155))
  if(!packed) data=reorder(data,true)
  const result=[]
  let index=0
  for(const group of schema){
    let byte=packed?data[index++]:0, shift=0
    for(const [width,max] of group){
      const value=packed?(byte>>shift)&((1<<width)-1):data[index++]
      requireValid(Number.isInteger(value)&&value>=0&&value<=max)
      if(packed) result.push(value)
      else byte|=value<<shift
      shift+=width
    }
    if(packed) requireValid(byte>>shift===0)
    else result.push(byte)
  }
  return Uint8Array.from(packed?reorder(result,false):result)
}
const checksum=bytes=>(-bytes.reduce((a,b)=>a+b,0))&127
export function decode(bytes){
  requireValid(bytes instanceof Uint8Array && [163,4104].includes(bytes.length))
  const bank=bytes.length===4104
  const body=bytes.slice(6,-2)
  requireValid(bytes[0]===240&&bytes[1]===67&&bytes[2]<16&&bytes[3]===(bank?9:0)
    &&bytes[4]===(bank?32:1)&&bytes[5]===(bank?0:27)&&bytes.at(-1)===247
    &&body.every(v=>v<128)&&checksum(body)===bytes.at(-2))
  if(!bank) convert(body,false)
  return {channel:bytes[2],voices:bank?Array.from({length:32},(_,i)=>
    convert(body.slice(i*128,i*128+128),true)):[body]}
}
export function encode(voices,channel=0){
  requireValid([1,32].includes(voices.length)&&Number.isInteger(channel)&&channel>=0&&channel<16)
  const bank=voices.length===32
  const data=[]
  for(const v of voices){
    const packed=convert(v,false)
    data.push(...(bank?packed:v))
  }
  return Uint8Array.from([240,67,channel,...(bank?[9,32,0]:[0,1,27]),...data,checksum(data),247])
}

// Approximate normalized synthesis controls. Preserve original bytes separately.
export function legacyData({voice,channel=0}){
  requireValid(Array.isArray(voice)&&voice.length===155)
  requireValid(Number.isInteger(channel)&&channel>=0&&channel<16)
  convert(voice,false)
  return Object.freeze({voice:Object.freeze([...voice]),channel})
}
export function toPart(v,channel=0){
  convert(v,false)
  const time=rate=>.004*2**((99-rate)/10)
  const operators=Array.from({length:6},(_,i)=>{
    const x=v.slice((5-i)*21)
    const fixed=x[17]===1
    return {mode:fixed?'fixed':'ratio',frequency:fixed?10**(x[18]%4+x[19]/100):
      (x[18]||.5)*(1+x[19]/100),level:x[16]/99,attack:time(x[0]),
      decay:time(x[1]),sustain:x[6]/99,release:time(x[3])}
  })
  return {version:1,algorithm:v[134]+1,feedback:v[135]/7,operators,
    hybrid:{amp:{release:4}},legacy:legacyData({voice:[...v],channel})}
}
export function fromPart(p){
  const v=new Uint8Array(155)
  const rate=t=>Math.max(0,Math.min(99,Math.round(99-10*Math.log2(Math.max(.004,t)/.004))))
  p.operators.forEach((op,i)=>{
    const fixed=op.mode==='fixed'
    const f=fixed?Math.min(3.99,Math.max(0,Math.log10(op.frequency))):op.frequency
    const coarse=Math.min(31,Math.floor(f))
    const fine=Math.max(0,Math.min(99,Math.round(100*(fixed?f-coarse:f/(coarse||.5)-1))))
    v.set([rate(op.attack),rate(op.decay),99,rate(op.release),99,Math.round(99*op.sustain),
      Math.round(99*op.sustain),0,39,0,0,0,0,0,0,0,Math.round(99*op.level),
      Number(fixed),coarse,fine,7],(5-i)*21)
  })
  v.set([99,99,99,99,50,50,50,50,p.algorithm-1,Math.round(7*p.feedback),1,
    35,0,0,0,0,0,3,24,...new TextEncoder().encode('FUUB DX-1 ')],126)
  if(!p.legacy) return v
  // Keep the original bytes for every field the player did not edit.
  const source=Uint8Array.from(p.legacy.voice)
  const before=toPart(source)
  if(before.algorithm!==p.algorithm) source[134]=v[134]
  if(before.feedback!==p.feedback) source[135]=v[135]
  p.operators.forEach((op,i)=>{
    const prior=before.operators[i], offset=(5-i)*21
    function copy(...indices){
      for(const field of indices) source[offset+field]=v[offset+field]
    }
    if(op.attack!==prior.attack) copy(0)
    if(op.decay!==prior.decay) copy(1)
    if(op.release!==prior.release) copy(3)
    if(op.sustain!==prior.sustain) copy(5,6)
    if(op.level!==prior.level) copy(16)
    if(op.mode!==prior.mode||op.frequency!==prior.frequency) copy(17,18,19)
  })
  return source
}
