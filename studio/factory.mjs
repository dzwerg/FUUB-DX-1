// Original scores for three FM pairs (5), two stacks (3), a shared
// modulator (22) and additive stops (32). No RNG or imported voices.
// name | algorithm, six frequencies | modulation %, second/third weight %,
// attack ms, brightness decay ms, cutoff Hz | optional B voice and blend.
// A negative blend selects the split key. Negative frequencies are fixed Hz.
import {route} from '../engine/routes.mjs'
import {restore} from './storage.mjs'

// Sustain, release, residual brightness, filter depth, LFO, chorus, room.
const groups=[
['Piano / Keys',[.22,.42,.13,.8,0,9,13],`
Walnut|5 1 1 2 3 1 7|26 48 52 3 580 4700
Felt Upright|5 1 2 1.002 1 3 5|16 65 21 9 420 2900
Copper Rhodes|5 1 1 1 14 2 3|24 25 37 4 175 6800
Warm Wurli|3 1 1 2 2 1 4|39 46 0 6 380 3600
Ivory Steps|22 1 3 2 1 4 2|22 32 19 2 910 6500
Night Suitcase|5 1 2 1 9 1.001 1|19 22 75 7 260 4000|Cloud Shelf 19
Tack Room|5 1 4 2.008 3 4 9|32 69 14 2 115 6400
Quiet Reed|3 1 2 1 1.003 3 2|19 69 0 14 940 2700
Sunken Stage|5 1 1 2 5 .5 1|27 40 33 8 240 3500
Clav Snap|22 1 2 1 3 2 4|47 43 54 1 115 7200
Paper Hammer|5 1 1 3 2 2 11|21 31 33 6 96 3200
Wide Grand|3 1 2 3 2.002 1 5|24 50 0 4 620 5700|Walnut 42
Cabinet|5 1 2 1 3 4 5|32 85 12 3 310 3800
Blue Spinet|5 1 3 2 6 1.004 1|23 52 70 7 510 4800
Daybreak|22 1 1 1.002 2 3 2|25 64 34 8 740 5500|Viola Row 23
Low Lantern|5 .5 1 1 2 2 5|20 60 41 8 410 3100|Walnut -55`],
['Bass',[.78,.16,.29,1.8,0,0,2],`
Round Sub|5 .5 .5 1 1 .5 2|12 28 80 4 120 750
Finger Oak|3 1 1 2 .5 1 3|34 89 0 3 210 1300
Rubber Boot|22 .5 .5 1 1 2 1|44 75 19 5 320 650
Palm Mute|5 .5 1 1 2 2 3|38 70 20 2 75 940
Black Vinyl|5 1 1 .5 .5 1 3|28 91 45 7 450 800
Octave Punch|5 .5 2 1 1 2 4|51 92 43 1 160 1850
Dock Cable|3 1 2 1 .5 .5 1|45 81 0 3 280 1500
Acid Plum|22 1 1 1 2 3 1|62 55 18 2 290 930
Soft Square|5 .5 1 1.5 2 2.5 1|16 32 13 9 230 1050
Sidewalk|5 1 3 .5 1 2 1|39 80 28 2 125 2350|Clav Snap -57
Bass Office|3 .5 .5 1 1 1 2|24 56 0 5 410 1200|Copper Rhodes -60
Slap Wire|5 1 4 2 6 .5 1|58 35 73 1 85 3500
Big Mono|5 .5 1 .5 2 1 3|29 77 51 3 390 1200|Round Sub 35
Fret Dust|22 1 2 1 2 3 3|33 42 21 4 190 1900
Long Hull|5 .5 .5 .501 1 1 1|18 82 35 22 810 700
Basement Duo|3 .5 1 2 1 2 1|29 63 0 3 230 1600|Reed Solo -54`],
['Lead',[.85,.29,.57,.65,.14,13,9],`
Reed Solo|5 1 2 3 2 1.003 4|28 24 61 19 240 3900
Cream Line|3 1 1 2 1.004 1 1|23 69 0 16 620 3000
Pulse Beacon|22 1 2 1 2 3 2|39 44 31 3 170 4700
Glass Flute|5 1 1 2 3 1.001 6|12 17 58 45 120 4500
Kite String|5 1 2 1.005 2 2 3|34 72 26 9 360 6200
Mini Saw|5 1 1 2 1 3 1|43 50 28 5 410 5200
Ribbon|3 1 2 3 2 1 2|31 43 0 31 500 3500|Cream Line 32
Nova Pipe|22 1 3 2 1.002 3 1|23 32 39 36 210 4000
Short Circuit|3 1 3 4 1 2 6|55 46 0 2 95 6900
Wool Whistle|5 2 2 1 2 2.006 1|9 63 61 57 350 2800
Dry Clarinet|5 1 2 3 4 5 6|17 37 12 21 190 3600
Wide Arc|5 1 1 1.006 1 .5 1|32 74 28 16 840 3400|Mini Saw 31
Copper Peel|22 1 2 2 3 4 1|48 64 44 12 270 4600
Twin Peaks|5 1 1 1.498 2 2 1|25 68 30 14 470 3900`],
['Pad',[.89,2.4,.51,.5,.68,39,36],`
Cloud Shelf|5 1 1 1.003 2 2 1|14 81 24 340 1900 2400
Rain Screen|22 1 2 1.004 3 2 1|29 75 27 540 2400 3800
Frost Linen|5 1 2 2.006 4 4 7|15 59 19 630 1100 4400
Ocean Floor|3 .5 1 1 1.003 1 2|18 76 0 470 2800 1300
Still Air|5 1 1 1.001 3 2 2|8 73 22 270 3400 3100|Glass Flute 19
Lilac|5 1 2 1.5 1 2.002 3|17 44 52 390 1750 2900
Quiet Choir|22 1 1 2 1.003 3 2|19 38 72 270 1370 1900
Winter Hall|5 .5 1 1 2 1.005 1|24 85 71 620 2150 1800|Frost Linen 32
Amber Drift|3 1 1 3 1.002 2 1|26 73 0 450 2800 2250
Dawn Mist|5 1 1 2 2 3.01 4|13 37 17 190 730 4100
Velour|5 1 2 1.006 1 .5 .5|17 76 41 320 1700 1550
Low Tide|22 .5 1 1 2 3 1|21 49 21 510 3300 1200|Rain Screen -58
Aurora|5 1 2 2.004 3 4.01 5|27 56 25 720 2800 4800|Cloud Shelf 47
Woven Fifth|3 1 1.5 3 1.5 1 2|23 62 0 460 1800 3400
Lunar Fade|5 1 3 1.002 4 2 7|16 84 47 810 3400 3600
Deep Field|5 .5 1 1 3 2 1|19 59 25 580 2650 1400|Quiet Choir 45`],
['Strings',[.91,1.05,.72,.3,.22,31,24],`
Viola Row|5 1 1 1.004 1 2 2|32 88 34 154 710 3400
Cello Desk|3 .5 .5 1 1 1 2|37 61 0 98 360 2600
Slow Bows|22 1 1 1.006 2 3 1|32 79 32 430 1850 3900
Chamber|5 1 2 1.003 1 3 1|26 82 24 118 920 4200|Cello Desk 24
First Chair|3 1 1 2 2.003 1 3|38 36 0 53 310 5800
Rosin|5 1 1 2 3 4.003 5|43 38 16 81 140 6400
Contra Bow|5 .5 .5 .501 1 1 2|31 76 41 126 470 1950|Viola Row -54
Silk Ensemble|5 1 2 2.005 1 1.002 2|22 35 79 225 1540 3700|Slow Bows 39
Baroque|22 1 1 2 3.004 4 2|25 56 24 48 510 5100
Film Section|3 1 2 1 1.005 1 3|33 79 0 275 970 3200|Chamber 42`],
['Brass',[.83,.41,.61,1.1,.07,12,16],`
Muted Cornet|5 1 1 2 2 3 1|32 57 19 39 230 2800
Horn Call|3 1 1 2 2 1 3|47 44 0 76 340 3500
Trombone|5 .5 .5 1 1 1.5 .5|42 67 22 58 190 2100
Flugel|22 1 1 2 3 4 1|33 51 24 65 430 2300
Tower Brass|5 1 1 1.006 1 2 2|57 84 54 42 310 4400|Trombone 28
Stab Section|3 1 1 3 1.003 2 1|61 62 0 11 145 5300
Mellow Tuba|5 .5 1 1 1 2 1|21 54 21 86 510 1700
Bright Valve|22 1 1 2 2 3 1|54 68 39 23 330 6000
Soft Mute|5 1 2 2 1 3 2|23 52 24 48 390 2600
Parade|5 .5 1 1 1 1.003 2|39 67 48 31 230 3700|Bright Valve -60`],
['Organ',[1,.085,1,0,.19,21,14],`
Oak Principal|32 1 2 3 4 6 8|16 62 34 8 300 6500
Gospel Stop|32 .5 1.5 1 2 3 4|46 83 99 4 200 5900
Chapel|32 1 2 4 8 3 6|36 72 49 34 900 8200|Oak Principal 41
Jazz Trio|5 1 3 2 4 3 5|11 62 31 2 150 5700
Slow Rotor|22 1 1 2 1.004 4 3|16 45 80 14 460 4300
Cathedral|32 .5 1 1.5 2 3 4|51 98 52 52 410 7800|Chapel 46
Flute Stop|32 1 2 4 3 5 6|6 34 19 22 250 4800
Red Combo|5 1 2 2 3 4 1|21 75 55 3 310 7100
Pedal Board|32 .5 1 2 3 4 6|13 71 24 17 510 2200|Jazz Trio -53
Reed Box|3 1 2 1 1.003 2 3|24 82 0 11 250 4200`],
['Bells',[.04,1.45,.07,.45,0,6,27],`
Porcelain|5 1 3.5 2 5 4 7|23 43 14 3 430 7200
Temple|3 1 1.414 2 2.71 3 5|41 40 0 7 1250 5500
Ice Drops|22 2 3 4 1 5 6.1|21 30 55 2 210 9300
Music Box|5 2 4 4 7 1 3|14 29 47 4 230 6700
Clock Tower|5 .5 1.21 1 2.76 2.4 3|37 70 35 9 1660 4200
Brass Bowl|5 1 2.02 2.7 3 4.1 5|29 51 27 16 1140 4900
Soft Mallet|5 1 2 4 2 3 6|14 27 19 6 160 3700
Vibra|22 1 4 2 3 4 7|12 32 12 8 270 5100
Small Gamelan|3 1 2.56 4 3.93 2 5|31 34 0 2 370 7800
Chime Garden|5 1 3.1 2 4.2 4 7.1|28 39 23 6 640 8600|Cloud Shelf 19
Water Glass|5 1 1.01 3.01 2 5 1|12 22 13 13 710 5300
Crotales|5 2 5.32 4.16 7 6.2 8|26 28 17 3 310 11000`],
['Percussion / Drums',[0,.21,0,2.1,0,0,5],`
Low Kick|5 -53 -41 -106 -52 -170 -77|84 42 17 1 63 460
Click Kick|3 -64 -52 -110 -220 -770 -920|69 34 0 1 39 1400
Wood Block|5 2 3.8 4 6 1 2|36 37 26 2 59 4400
Tom Skin|5 1 .83 1.51 2 2 1|54 42 19 1 145 2100
Rim Tap|22 -440 -1210 -770 -1390 -1710 -350|64 57 43 1 31 7800
Brush Snare|3 -183 -105 -87 -2200 -3081 -5170|92 90 0 1 96 9800
Closed Hat|3 -3740 -4620 -6981 -5820 -8110 -9123|96 81 0 1 38 15000
Open Hat|3 -3320 -4741 -6113 -5190 -7354 -8140|89 96 0 2 224 14500
Marimba|5 1 4 4 3 2 1|19 23 26 4 176 3600
Bongo|5 1 1.55 1.49 2 3 1|46 59 22 1 89 2900
Side Stick|5 -412 -740 -1480 -2300 -3150 -901|51 47 34 1 46 7600
Kick and Hat|5 -58 -45 -116 -55 -290 -91|79 41 12 1 71 650|Closed Hat -60`],
['Experimental',[.63,1.65,.43,1.4,1.38,34,32],`
Distant Radio|3 1 -37 2 1.005 -61 1|31 77 0 81 720 1600
Tidal Choir|5 1 1.5 1.002 .5 2 1.5|22 74 35 359 1210 2700
Slow Satellites|22 1 -8 2 3 1.002 -3|39 43 61 218 1750 3600
Rubber Glass|3 1 2.31 1 1.5 3.4 2|37 41 0 26 270 4300
Night Insects|5 2 -29 3 -43 4 -61|52 59 38 63 740 7400
Under Ice|5 .5 .501 1 1.01 2 .25|34 72 34 750 2600 1100
Rust Bloom|22 1 2 1.01 4 2.7 1.41|54 71 28 195 480 2800
Breathing Tape|5 1 -5 1.004 -7 .5 -3|19 82 51 235 1460 2200|Quiet Choir 33
Gravity Well|3 .5 .25 1 1 .5 1|48 64 0 163 3100 1200
Wire Forest|5 1 4.01 2 5.03 1.5 3.01|36 41 31 19 530 5500|Viola Row 34
Broken Compass|3 1 -11 1.5 2 -17 3|51 56 0 74 870 3100
Last Transmission|5 .5 -7 1 -13 1.005 -3|25 65 54 430 1450 1900|Aurora -57`]
]

function voice(category,profile,tuning,shape){
  const [algorithm,...freq]=tuning.split(' ').map(Number)
  const [m,b,c,ms,fall,lowPass]=shape.split(' ').map(Number)
  const [sustain,release,residual,depth,amount]=profile
  const attack=ms/1000, decay=fall/1000
  const drum=category==='Percussion / Drums'
  const brass=category==='Brass'
  const {carriers}=route(algorithm)
  const weights=[100,b,c,m,m*.55,m*.28]
  const operators=freq.map((f,i)=>{
    const rank=carriers.indexOf(i+1), carrier=rank>=0
    return {mode:f<0?'fixed':'ratio',frequency:Math.abs(f),
      level:carrier?weights[rank]/100:m/100*[.6,1,.55,.72,.86,.54][i],
      attack:carrier?attack:brass?attack*1.6:attack*.63,
      decay:carrier?(drum?decay*3:Math.max(decay*1.8,1.3))/(1+rank*.17):decay*(1+i*.06),
      sustain:carrier?sustain:residual,release:carrier?release:release*.79}
  })
  return {version:1,algorithm,feedback:m/520,operators,hybrid:{lowPass,
    resonance:m/185,depth,rate:.12+ms%17*.08,amount,
    amp:{attack:0,decay:0,sustain:1,release},
    contour:{attack:brass?attack:0,decay,sustain:.12,release}}}
}

const scores=groups.flatMap(([category,profile,rows])=>rows.trim().split('\n').map(line=>{
  const [name,tuning,shape,layer]=line.split('|')
  return {category,name,profile,layer,patch:voice(category,profile,tuning,shape)}
}))
// Per-performance carrier trims from the loudest 50 ms across three registers.
// Leave headroom for chords. Do not feed trims back into the FM network.
const trims=[
  1,0.881,1,0.912,1,0.457,1,0.631,
  1,1,1,0.513,0.832,0.871,0.733,1,
  0.767,0.638,1,0.881,0.822,0.861,0.513,1,
  0.955,0.923,0.75,0.966,0.363,1,0.75,0.631,
  0.902,0.75,1,0.955,0.75,1,0.447,1,
  0.804,0.912,1,0.617,1,1,1,1,
  1,0.813,0.575,1,1,0.537,0.891,1,
  0.955,1,0.733,1,1,0.902,1,0.933,
  1,0.531,0.933,1,1,0.631,1,0.462,
  1,0.822,1,1,0.513,0.804,1,1,
  1,1,1,1,1,1,1,1,
  1,0.861,1,0.569,1,1,1,1,
  1,1,1,1,1,0.804,1,1,
  1,1,1,1,1,0.759,0.912,0.708,
  1,1,1,0.912,0.955,1,1,1,
  1,0.955,1,0.708,0.923,0.989,1,1,
]
function trim(patch,gain){
  const copy=structuredClone(patch)
  for(const id of route(copy.algorithm).carriers) copy.operators[id-1].level*=gain
  return copy
}
export const factory=scores.map(({name,category,profile,patch,layer},i)=>{
  const blend=layer?Number(layer.split(' ').at(-1)):50
  const second=layer?scores.find(s=>s.name===layer.slice(0,layer.lastIndexOf(' '))):scores[0]
  const mode=!layer?'Single':blend<0?'Split':'Dual'
  const state=restore(JSON.stringify({version:1,parts:{A:trim(patch,trims[i]),B:trim(second.patch,trims[i])},mode,
    split:blend<0?-blend:60,mix:blend<0?50:blend,chorus:profile[5],reverb:profile[6],bypass:false,links:{}}))
  return {name,category,number:i+1,state}
})
