import {snapshot} from '../engine/patch.mjs'
const steps=[
  ['One carrier','Play A. OP 1 goes to OUTPUT. All five other operators are silent. Listen for a steady sine tone.',0],
  ['Add a modulator','OP 2 now feeds OP 1 at level 0.25. Play the same key. Compare the extra harmonics with step 1.',1,'level',.25],
  ['Double the ratio','OP 2 now runs twice as fast. Compare the new tone with step 2. Does the pitch you play still feel the same?',1,'frequency',2],
  ['Fade the brightness','OP 2 sustain falls to zero. Hold A for a second and listen for the original sine tone after the bright attack.',1,'sustain',0],
  ['Stretch the decay','OP 2 now takes 1.5 seconds to fade. Hold the same key for two seconds and compare with step 4.',1,'decay',1.5],
  ['Let the carrier ring','OP 1 release increases to 1.2 seconds. Tap and release a key. Listen for the longer tail.',0,'release',1.2]
]
export const lessons=steps.map(([title,text,index],n)=>{
  const operators=Array.from({length:6},(_,i)=>({mode:'ratio',frequency:1,
    level:i===0?1:0,attack:.006,decay:.35,sustain:1,release:.12}))
  for(let i=1;i<=n;i++){
    const [,,target,key,value]=steps[i]
    operators[target][key]=value
  }
  return {title,text,index,focus:steps[n][3]??"level",patch:snapshot({version:1,algorithm:5,feedback:0,
    hybrid:{amp:{release:2}},operators})}
})
