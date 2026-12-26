// Stable zero-based FUUB1 offsets. native/generate-random.mjs emits this
// same function body for C++ hosts. Use integer draws in separate statements.
export const dice=['A','B','everything','op','all','algo','filter','lfo','fx']
export function rules(scope,active,selected,set,pick){
  const both=scope===2;
  for(let engine=0;engine<2;engine++){
    const whole=both||scope===engine;
    if(!whole&&engine!==active) continue;
    const base=6+engine*66;
    if(whole||scope===5) set(base,1+pick(32));
    if(whole){
      set(base+1,pick(101)/100.0);
      set(base+6,pick(2));
    }
    const filter=whole||scope===6;
    if(filter){
      set(base+2,10*pick(2001));
      set(base+3,10*pick(2001));
      set(base+4,pick(2));
      set(base+5,pick(101)/100.0);
      set(base+7,(pick(161)-80)/10.0);
    }
    if(whole||scope===7){
      set(base+8,pick(401)/10.0);
      set(base+9,pick(81)/10.0);
    }
    // Amp, filter and six operator envelopes share the same ADSR bounds.
    for(let i=-2;i<6;i++){
      let env=base+10;
      if(i===-2){
        if(!whole) continue;
      }else if(i===-1){
        if(!filter) continue;
        env=base+14;
      }else{
        if(!whole&&scope!==4&&!(scope===3&&selected===i)) continue;
        const op=base+18+8*i;
        set(op,pick(2));
        set(op+1,(1+pick(64000))/1000.0);
        set(op+2,(1+pick(20000000))/1000.0);
        set(op+3,pick(101)/100.0);
        env=op+4;
      }
      // Operator and amp gains multiply during attack. Weight their time
      // scales toward fast onsets. Scale 15 still draws every millisecond
      // through 60 s. The filter contour does not multiply the amplitude.
      const scale=i===-1?15:pick(16);
      const shift=15-((scale*scale/15)|0);
      set(env,(pick(60001)>>shift)/1000.0);
      set(env+1,pick(60001)/1000.0);
      set(env+2,pick(101)/100.0);
      set(env+3,pick(60001)/1000.0);
    }
  }
  if(both) set(0,pick(101)/100.0);
  if(both||scope===8){
    set(3,pick(101)/100.0);
    set(4,pick(101)/100.0);
    set(5,pick(2));
  }
}

export function roll(values,name,part,op,seed){
  const scope=dice.indexOf(name)
  if(scope<0) throw RangeError('dice')
  const pick=n=>{
    seed=(1664525*seed+1013904223)>>>0
    return Math.floor(seed*n/4294967296)
  }
  const result=values.slice()
  rules(scope,part,op,(i,v)=>result[i]=v,pick)
  return result
}
