import {snapshot} from '../engine/patch.mjs'

function preset(algorithm,ratios,levels) {
  return snapshot({version:1,algorithm,feedback:.04,hybrid:{lowPass:9000,amp:{release:.4}},
    operators:ratios.map((frequency,i)=>({mode:'ratio',frequency,level:levels[i],
      attack:.008,decay:.35,sustain:i%2 ? .25 : .72,release:.42}))})
}

export function editor() {
  let parts = {A:preset(5,[1,3,2,7,1,2],[1,.28,.45,.16,.6,.1]),
    B:preset(22,[1,1,2,3,1,1],[1,.32,.5,.3,.7,.25])}
  const history=[]
  function replace(key,patch) {
    if (!Object.hasOwn(parts,key)) throw new RangeError('part')
    const next = snapshot(patch)
    history.push({parts})
    if (history.length>64) history.shift()
    parts={...parts,[key]:next}
  }
  return {
    get parts(){return Object.freeze(parts)},
    get canUndo(){return history.length>0},
    replace,
    edit(key,mutate){
      const draft=structuredClone(parts[key])
      mutate(draft)
      replace(key,draft)
    },
    load({A,B},extra){
      const next={A:snapshot(A),B:snapshot(B)}
      history.push({parts,extra})
      if(history.length>64) history.shift()
      parts=next
    },
    copy(key){replace(key==='A'?'B':'A',parts[key])},
    undo(){
      const entry=history.pop()
      if(entry) parts=entry.parts
      return entry?.extra
    }
  }
}
