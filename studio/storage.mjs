import {snapshot} from '../engine/patch.mjs'
export function restore(json){
  const {version,parts,mode,split,mix,chorus,reverb,bypass,links}=JSON.parse(json)
  if(version!==1||!['Single','Dual','Split'].includes(mode)||typeof bypass!=='boolean'
    ||![split,mix,chorus,reverb].every((v,i)=>Number.isInteger(v)&&v>=0&&v<=(i?100:127))
    ||!links||typeof links!=='object'||Array.isArray(links)
    ||Object.entries(links).some(([cc,id])=>!Number.isInteger(+cc)||+cc<0||+cc>127||
      !['mix','chorus','reverb'].includes(id))) throw new RangeError('Invalid performance')
  const A=snapshot(parts.A),B=snapshot(parts.B)
  if(!A.hybrid?.amp||!B.hybrid?.amp) throw new RangeError('Missing VCA')
  return {version,parts:{A,B},mode,split,mix,chorus,reverb,bypass,links}
}
