import {route} from './routes.mjs'

// Stable zero-based FUUB1 offsets. native/generate-random.mjs emits this
// same function body for C++ hosts. Use integer draws in separate statements.
export const dice=['A','B','everything','op','all','algo','filter','lfo','fx','chaos']
export const masks=Array.from({length:32},(_,i)=>
  route(i+1).carriers.reduce((mask,n)=>mask|(1<<(n-1)),0))

// One equal-probability choice per patch. Both parts share a character
// but draw independent routings, envelopes and timbres.
//                               feedback/FM %, cutoff Hz, attack/decay ms,
//                               sustain %, release ms, chorus/room maxima %
const rows=[
  //                  fb  fm    lp    a     d   s     r   ch  room
  /* warm */          [ 8, 14, 1800,  45,  700, 78,  900, 24, 28],
  /* analog */        [23, 24, 3300,  14,  480, 68,  480, 35, 18],
  /* bass */          [18, 30, 1400,   7,  300, 75,  220,  8,  9],
  /* pad */           [10, 17, 4200, 145, 1300, 85, 2200, 52, 58],
  /* lead / pluck */  [21, 35, 6000,   6,  320, 32,  350, 22, 24],
  /* percussion */    [28, 48, 4800,   2,  140,  0,  160, 10, 22],
  /* bell */          [12, 44, 9500,   5, 1200, 12, 1900, 18, 48],
  /* texture */       [42, 59, 6800,  55, 1000, 58, 1600, 47, 53]
]
export const fields=['feedback','fm','cutoff','attack','decay','sustain','release','chorus','room']

export const profiles=rows.map(row=>Object.fromEntries(fields.map((key,i)=>[key,row[i]])))

export function rules(scope,active,selected,set,pick,get){
  if(scope===2){
    const family=pick(8);
    const p=profiles[family];
    const analog=family===1;
    const bass=family===2;
    const pad=family===3;
    const hit=family===5;
    const bell=family===6;
    const texture=family===7;
    const moving=pick(2);
    for(let engine=0;engine<2;engine++){
      const base=6+engine*66;
      const support=engine!==moving;
      const old=get(base);
      const algorithm=1+(old+pick(31))%32;
      set(base,algorithm);
      set(base+1,pick(p.feedback+1)/100.0);
      set(base+6,!support&&(analog||pick(5)===0)?1:0);
      // One unobstructed VCA and a static filter retain a playable onset.
      set(base+10,support?0:pick(pad?91:16)/1000.0);
      set(base+11,(30+pick(p.decay))/1000.0);
      set(base+12,support?1:(66+pick(35))/100.0);
      set(base+13,(p.release+pick(p.release))/1000.0);
      set(base+2,support||bass?0:10*pick(8));
      set(base+3,(p.cutoff+pick(2*p.cutoff))/2.0);
      set(base+4,support?0:pick(2));
      set(base+5,pick(analog||texture?55:31)/100.0);
      set(base+7,support?0:(pick(analog||bass?31:21)-4)/10.0);
      set(base+14,(2+pick(p.attack))/1000.0);
      set(base+15,(30+pick(p.decay))/1000.0);
      set(base+16,pick(81)/100.0);
      set(base+17,(20+pick(p.release))/1000.0);
      set(base+8,(1+pick(pad?12:texture?120:45))/10.0);
      set(base+9,support?0:pick(texture?141:pad?61:27)/100.0);
      for(let i=0;i<6;i++){
        const op=base+18+8*i;
        const carrier=(masks[algorithm-1]&(1<<i))!==0;
        const anchor=i===0;
        const tuning=pick(10);
        set(op,0);
        // Keep a pitch reference in each part, including octave-down bass.
        if(anchor) set(op+1,bass?0.5:1);
        else if(bell) set(op+1,tuning<3?2:tuning<6?2.76:tuning<8?4.07:5.43);
        else if(texture&&tuning<6) set(op+1,(25+pick(1176))/100.0);
        else if(hit&&!carrier&&tuning<4) set(op+1,(50+pick(551))/100.0);
        else if((analog||pad)&&carrier) set(op+1,(992+pick(17))/1000.0);
        else if(bass) set(op+1,tuning<5?0.5:tuning<9?1:2);
        else set(op+1,tuning<5?1:tuning<8?2:1+pick(carrier?3:6));
        set(op+3,carrier?(64+pick(23))/100.0:(3+pick(p.fm-2))/100.0);
        const swell=!anchor&&(pad||texture)&&pick(2)===0;
        set(op+4,swell?(120+pick(550))/1000.0:(1+pick(p.attack))/1000.0);
        set(op+5,(p.decay+pick(2*p.decay))/2000.0);
        const sustain=hit?0:p.sustain+pick(15);
        set(op+6,sustain/(carrier?100.0:150.0));
        set(op+7,(p.release+pick(2*p.release))/2000.0);
      }
    }
    set(0,(27+pick(47))/100.0);
    set(3,pick(p.chorus+1)/100.0);
    set(4,pick(p.room+1)/100.0);
    set(5,0);
    return;
  }
  const both=scope===9;
  for(let engine=0;engine<2;engine++){
    const whole=both||scope===engine;
    if(!whole&&engine!==active) continue;
    const base=6+engine*66;
    // Keep an occasional full-range layer, without routinely stacking
    // high fixed tones, self-feedback and resonant high-pass filtering.
    const shaped=both&&pick(8)!==7;
    const algorithm=whole||scope===5?1+pick(32):1;
    if(whole||scope===5) set(base,algorithm);
    if(whole){
      set(base+1,pick(shaped?32:101)/100.0);
      set(base+6,pick(2));
    }
    const filter=whole||scope===6;
    if(filter){
      set(base+2,10*pick(shaped?24:2001));
      set(base+3,shaped?900+10*pick(1001):10*pick(2001));
      set(base+4,pick(2));
      set(base+5,pick(shaped?57:101)/100.0);
      set(base+7,(shaped?pick(61)-20:pick(161)-80)/10.0);
    }
    if(whole||scope===7){
      set(base+8,pick(401)/10.0);
      set(base+9,pick(shaped?26:81)/10.0);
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
        if(shaped){
          const carrier=(masks[algorithm-1]&(1<<i))!==0;
          const root=pick(4);
          set(op,i===0||pick(5)!==0?0:1);
          if(i===0) set(op+1,root===0?0.5:root===3?2:1);
          else if(pick(2)===0) set(op+1,(1+pick(10))/2.0);
          else set(op+1,(20+pick(781))/100.0);
          set(op+2,30+pick(3001));
          set(op+3,carrier?(35+pick(66))/100.0:pick(49)/100.0);
        }else{
          set(op,pick(2));
          set(op+1,(1+pick(64000))/1000.0);
          set(op+2,(1+pick(20000000))/1000.0);
          set(op+3,pick(101)/100.0);
        }
        env=op+4;
      }
      if(both){
        const fast=pick(4)!==3;
        set(env,pick(fast?61:501)/1000.0);
        set(env+1,pick(shaped?2001:60001)/1000.0);
        set(env+2,pick(101)/100.0);
        set(env+3,pick(3001)/1000.0);
        continue;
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
