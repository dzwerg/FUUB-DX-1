import {route} from './routes.mjs'

// Stable zero-based FUUB1 offsets. native/generate-random.mjs emits this
// same function body for C++ hosts. Use integer draws in separate statements.
export const dice=['A','B','everything','op','all','algo','filter','lfo','fx','chaos']
export const masks=Array.from({length:32},(_,i)=>
  route(i+1).carriers.reduce((mask,n)=>mask|(1<<(n-1)),0))

export function rules(scope,active,selected,set,pick,get){
  // Musical Everything. Keep draw order stable across hosts.
  if(scope===2){
    const tolerance=0.00001;
    const moving=pick(2);
    for(let engine=0;engine<2;engine++){
      const base=6+engine*66;
      const support=engine!==moving;
      const old=get(base);
      const algorithm=1+(old+pick(31))%32;
      set(base,algorithm);
      set(base+1,pick(support?33:47)/100.0);
      set(base+6,!support&&pick(4)===0?1:0);
      // The supporting layer gets its attack and sustain from its six
      // operator envelopes. Keep its extra VCA at unity until key-up.
      set(base+10,support?0:(3+pick(78))/1000.0);
      set(base+11,(9+pick(142))/100.0);
      set(base+12,support?1:(61+pick(37))/100.0);
      set(base+13,(14+pick(167))/100.0);
      set(base+2,(support||pick(2)===0)?0:10*pick(13));
      set(base+3,(support?2400:1600)+100*pick(126));
      set(base+4,support?0:pick(2));
      set(base+5,pick(support?43:58)/100.0);
      set(base+7,support?0:(pick(46)-13)/10.0);
      set(base+14,(2+pick(748))/1000.0);
      set(base+15,(6+pick(175))/100.0);
      set(base+16,(5+pick(91))/100.0);
      set(base+17,(8+pick(153))/100.0);
      const rate=(1+pick(110))/10.0;
      set(base+8,Math.abs(get(base+8)-rate)>tolerance?rate:(rate>3?rate-1:rate+1));
      // Envelopes can supply the movement without a permanent sweep.
      set(base+9,(support||pick(4)===0)?0:(5+pick(86))/100.0);
      for(let i=0;i<6;i++){
        const op=base+18+8*i;
        const carrier=(masks[algorithm-1]&(1<<i))!==0;
        // OP1 is a carrier in every routing. Keep the fundamental clear
        // while secondary carriers beat against it or add upper partials.
        const anchor=i===0;
        const tuning=pick(10);
        set(op,0);
        if(anchor) set(op+1,1);
        else if(carrier){
          set(op+1,tuning<2?1:tuning<4?2:tuning===4?0.5:tuning===5?1.5:
            tuning===6?3:tuning===7?2.75:tuning===8?0.995:1.005);
        }else{
          // Mix harmonic FM with quarter steps and inharmonic sidebands.
          if(tuning<4) set(op+1,1+pick(9));
          else if(tuning<8) set(op+1,(1+pick(48))/4.0);
          else set(op+1,(35+pick(1166))/100.0);
        }
        const level=((carrier?64:16)+pick(carrier?23:47))/100.0;
        set(op+3,Math.abs(get(op+3)-level)>tolerance?level:(level>0.75||(!carrier&&level>0.25)?level-0.05:level+0.05));
        // Slow swells and short metallic transients leave OP1 responsive.
        const swell=!anchor&&pick(4)===0;
        set(op+4,swell?(100+pick(651))/1000.0:(2+pick(carrier?34:88))/1000.0);
        set(op+5,(5+pick(swell?196:101))/100.0);
        set(op+6,((carrier?66:5)+pick(carrier?25:74))/100.0);
        set(op+7,(12+pick(swell?189:99))/100.0);
      }
    }
    const blend=(27+pick(47))/100.0;
    set(0,Math.abs(get(0)-blend)>tolerance?blend:(blend>0.5?0.4:0.6));
    const chorus=(6+pick(43))/100.0;
    set(3,Math.abs(get(3)-chorus)>tolerance?chorus:(chorus>0.2?0.12:0.24));
    set(4,(8+pick(48))/100.0);
    set(5,0);
    return;
  }
  const both=scope===9;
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
  rules(scope,part,op,(i,v)=>result[i]=v,pick,i=>result[i])
  return result
}
