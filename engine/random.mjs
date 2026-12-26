import {route} from './routes.mjs'

// Stable zero-based FUUB1 offsets. native/generate-random.mjs emits this
// same function body for C++ hosts. Use integer draws in separate statements.
export const dice=['A','B','everything','op','all','algo','filter','lfo','fx']
export const masks=Array.from({length:32},(_,i)=>
  route(i+1).carriers.reduce((mask,n)=>mask|(1<<(n-1)),0))

export function rules(scope,active,selected,get,set,pick,mask){
  // Allow for host float rounding when avoiding repeated values.
  const tolerance=0.00001;
  const both=scope===2;
  // Give one layer the moving filter and the other a steady foundation.
  // Local rolls remain independent of these whole-patch voicing choices.
  const moving=both?pick(2):active;
  for(let engine=0;engine<2;engine++){
    const whole=both||scope===engine;
    if(!whole&&engine!==active) continue;
    const base=6+engine*66;
    const support=both&&engine!==moving;
    if(whole||scope===5){
      const old=get(base);
      const start=pick(31);
      // Prefer a different routing with an audible carrier even if some
      // operators in the current patch are muted.
      for(let j=0;j<31;j++){
        const next=1+(old+(start+j)%31)%32;
        let audible=false;
        for(let i=0;i<6;i++){
          if((mask(next)&(1<<i))&&get(base+21+i*8)>0) audible=true;
        }
        if(whole||audible||j===30){
          set(base,next);
          break;
        }
      }
    }
    if(whole){
      set(base+1,pick(19)/100.0);
      set(base+6,!support&&pick(4)===0?1:0);
      // The supporting layer gets its attack and sustain from its six
      // operator envelopes. Keep its extra VCA at unity until key-up.
      set(base+10,support?0:(4+pick(50))/1000.0);
      set(base+11,(18+pick(55))/100.0);
      set(base+12,support?1:(70+pick(24))/100.0);
      set(base+13,(16+pick(65))/100.0);
    }
    if(whole||scope===6){
      set(base+2,whole&&(support||pick(4)!==0)?0:10*pick(6));
      set(base+3,2400+100*pick(96));
      set(base+4,support?0:pick(2));
      set(base+5,pick(36)/100.0);
      set(base+7,support?0:(pick(26)-6)/10.0);
      set(base+14,(5+pick(280))/1000.0);
      set(base+15,(12+pick(87))/100.0);
      set(base+16,(15+pick(66))/100.0);
      set(base+17,(10+pick(60))/100.0);
    }
    if(whole||scope===7){
      const rate=(2+pick(57))/10.0;
      set(base+8,Math.abs(get(base+8)-rate)>tolerance?rate:(rate>3?rate-1:rate+1));
      // Envelopes can supply the movement without a permanent sweep.
      set(base+9,whole&&(support||pick(5)!==0)?0:(4+pick(37))/100.0);
    }
    for(let i=0;i<6;i++){
      if(!whole&&scope!==4&&!(scope===3&&selected===i)) continue;
      const op=base+18+8*i;
      const carrier=(mask(get(base))&(1<<i))!==0;
      const harmonic=pick(10);
      set(op,0);
      set(op+1,carrier?(i===0||harmonic<6?1:harmonic<9?2:0.5):
        (harmonic<2?0.5:harmonic<4?1:harmonic-2));
      const level=((carrier?64:9)+pick(carrier?23:32))/100.0;
      set(op+3,Math.abs(get(op+3)-level)>tolerance?level:(level>0.75||(!carrier&&level>0.25)?level-0.05:level+0.05));
      set(op+4,(3+pick(carrier?30:90))/1000.0);
      set(op+5,(12+pick(65))/100.0);
      set(op+6,((carrier?66:12)+pick(carrier?25:54))/100.0);
      set(op+7,(15+pick(65))/100.0);
    }
  }
  if(both){
    const blend=(27+pick(47))/100.0;
    set(0,Math.abs(get(0)-blend)>tolerance?blend:(blend>0.5?0.4:0.6));
  }
  if(both||scope===8){
    const chorus=(5+pick(28))/100.0;
    set(3,Math.abs(get(3)-chorus)>tolerance?chorus:(chorus>0.2?0.12:0.24));
    set(4,(6+pick(25))/100.0);
    set(5,0);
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
  rules(scope,part,op,i=>result[i],(i,v)=>result[i]=v,pick,n=>masks[n-1])
  return result
}
