import {factory} from './factory.mjs'
import {route} from '../engine/routes.mjs'
import {restore} from './storage.mjs'

export const lessons=[]
const copy=structuredClone
const plain=copy(factory[0].state)
plain.chorus=plain.reverb=0
plain.parts.A.feedback=0
plain.parts.A.hybrid={amp:{release:2}}
plain.parts.A.operators.forEach((op,i)=>Object.assign(op,{
  frequency:1,level:i===0?.85:0,attack:.006,decay:.35,sustain:1,release:.25
}))
plain.parts.B=copy(plain.parts.A)
const controls=['level','frequency','attack','decay','sustain','release']
function change(state,key,value){
  let target=state
  if(/^\d/.test(key)){
    target=state.parts.A.operators[+key[0]-1]
    key=key.slice(1)
    if(key==='frequency'&&value<0){target.mode='fixed';value=-value}
  }else if(key.startsWith('h.')){
    target=state.parts.A.hybrid
    key=key.slice(2)
  }else if(['feedback','algorithm'].includes(key))target=state.parts.A
  target[key]=value
}
function setup(base,changes){
  const patch=copy(base)
  for(const [key,value] of Object.entries(changes))change(patch,key,value)
  return patch
}
function compare(base,key,a,b,words){
  const focus=key.replace(/^(\d|h\.)/,'')
  const index=/^\d/.test(key)?Number(key[0])-1:0
  const label=controls.includes(focus)?'OP '+(index+1)+' · '+focus:focus
  const variants=[a,b].map(value=>{
    const state=copy(base)
    if(key!=='velocity')change(state,key,value)
    return {state:restore(JSON.stringify(state)),velocity:key==='velocity'?value:108}
  })
  const fmt=v=>typeof v==='number'&&v<0&&focus==='frequency'?-v+' Hz':v
  lessons.push({variants,focus,index,title:label+' '+fmt(a)+' → '+fmt(b),text:words.split('|')})
}
function series(base,rows){
  for(const row of rows.trim().split('\n')){
    const [key,a,b,...words]=row.split(' ')
    compare(base,key,+a,+b,words.join(' '))
  }
}

// All initial phases are zero. Explore relative phase through drift.
series(plain,`
1level .22 .85 Eine Sinuswelle hat einen Spektralton. Mehr Pegel macht ihn lauter.|A sine has one spectral line. Gain raises it.|Iisa ang guhit ng sine. Lumalakas ito sa dagdag na level.
1frequency 1 2 Doppelte Frequenz halbiert die Periode. Zähle die Wellen.|Twice the frequency halves the period. Count the waves.|Doble ang dalas, kalahati ang panahon ng ikot. Bilangin ang mga alon.
1frequency 1 1.5 Drei Schwingungen gegen zwei ergeben eine reine Quinte.|Three cycles against two give a pure fifth.|Tatlong ikot laban sa dalawa ang purong kuwinta.
1frequency 1 -440 Spiele C und G. Fixed hält 440 Hz unabhängig von der Taste.|Play C and G. Fixed stays at 440 Hz across keys.|Tugtugin ang C at G. Nananatili sa 440 Hz ang Fixed.
1attack .002 .32 Langsamer Attack verteilt den Anstieg über viele Perioden.|Slow attack spreads the rise over many cycles.|Maraming ikot bago lumakas kapag mahaba ang attack.
1release .02 .85 Lass los. Der Ausklang dämpft die Welle ohne Tonhöhenwechsel.|Release the key. The tail shrinks without a pitch shift.|Bitawan ang tecla. Humihina ang alon pero pareho ang tono.
3level 0 .65 Zwei gleichphasige Träger addieren sich. Die Form bleibt sinusförmig.|In-phase carriers add. The shape stays sinusoidal.|Nagsasama ang magkasabay na carrier. Sine pa rin ang hugis.`)
const pair=setup(plain,{'3level':.79})
series(pair,`
3frequency 1 1.002 Langsame Phasendrift erzeugt eine Schwebung. Halte den Ton.|Slow phase drift causes beating. Hold the note.|Dahan-dahang nag-iiba ang phase kaya pumipintig. Idiin nang matagal.
3frequency 2 3 Die dritte Harmonische fügt zwei Knicke pro Grundperiode hinzu. Vergleiche die Formen.|The third harmonic cycles three times per period. Compare the shapes.|Tatlong ikot ang ikatlong harmoniko sa isang yugto. Ihambing ang hugis.
3frequency 3 5 Höhere ungerade Teiltöne färben den Klang hohler.|Higher odd partials produce a more hollow color.|Mas hungkag ang tunog ng mataas na odd na harmoniko.
3frequency 1.5 1.414 Die irrationale Näherung wiederholt sich erst viel später als die Quinte.|The approximate irrational ratio takes far longer to repeat than the fifth.|Mas matagal maulit ang siklo kaysa sa purong kuwinta.`)
const octave=setup(pair,{'3frequency':2,'5frequency':3,'5level':.52})
series(octave,`
1level .85 0 Zweiter und dritter Teilton können die fehlende Grundfrequenz andeuten.|Partials two and three can imply a missing fundamental.|Maaaring marinig ang nawawalang ugat mula sa ikalawa at ikatlong harmoniko.`)

const fm=setup(plain,{'2level':.27})
series(fm,`
2level 0 .12 OP1 ist der hörbare Träger. OP2 ist sein Modulator. Seine Schwingung verschiebt die Phase des Trägers.|OP1 is the audible carrier. OP2 is its modulator. It shifts the carrier phase.|OP1 ang naririnig na carrier. OP2 ang modulator nito. Inililipat nito ang phase ng carrier.
1level .8 .15 Der Träger skaliert das gesamte Ergebnis einschließlich der Seitenbänder.|Carrier gain scales the whole result including sidebands.|Lahat pati sideband ay humihina sa pagbaba ng carrier.
2level .09 .31 Mehr Modulation erzeugt weitere Seitenbänder.|More modulation produces additional sidebands.|Mas marami ang sideband kapag dinagdagan ang modulasyon.
2level .32 .71 Starke Modulation kann den Grundton schwächen. Verfolge den ersten Peak.|Strong modulation can weaken the fundamental. Track the first peak.|Puwedeng humina ang ugat sa malakas na modulasyon. Tingnan ang unang tuktok.
2frequency 1 .01 Unterhalb des Hörbereichs wird die Phasenänderung als Tonbewegung hörbar.|At subaudio speed the phase change becomes pitch motion.|Kapag napakabagal ng modulasyon, maririnig ang paggalaw ng tono.
2frequency .01 -5 Fixed 5 Hz hält die Bewegung auch auf hohen Tasten langsam.|Fixed 5 Hz keeps motion slow even on high keys.|Mabagal pa rin sa mataas na tecla kapag Fixed 5 Hz.
2level .27 .48 Der Pegel steuert den Index. Vergleiche Lautheit und Helligkeit getrennt.|Level controls the index. Compare loudness and brightness separately.|Level ang kumokontrol sa index. Ihiwalay ang lakas sa talas.`)
const pairs=setup(fm,{'3level':.62,'3frequency':2,'4frequency':3,'5frequency':.5,'6frequency':1})
series(pairs,`
3level .62 0 Ohne OP3 fehlt die direkte Oktave. OP1 bleibt hörbar.|Without OP3 the direct octave vanishes. OP1 stays audible.|Nawawala ang direktang oktaba kung walang OP3. Naroon pa ang OP1.`)
const stack=setup(fm,{algorithm:3,'3frequency':3,'4level':.22,'4frequency':2})
series(stack,`
3level 0 .37 Eine tiefe Kette erzeugt viele Kombinationstöne schon mit drei Operatoren.|A deep stack creates many combinations with just three operators.|Tatlong operator sa serye ay lumilikha ng maraming kombinasyon.
4level .22 .85 Mehr direkter Oktavton rückt den zweiten Stapel in den Vordergrund.|Raising the direct octave brings the second stack forward.|Ang paglakas ng oktaba ay nagpapalitaw sa ikalawang hanay.`)
const chain=setup(stack,{'3level':.34})
series(chain,`
2level .27 0 OP2 ist die Brücke. Ohne sie erreicht auch OP3 den Ausgang nicht.|OP2 is the bridge. Muting it also disconnects OP3.|Tulay ang OP2. Kung tahimik ito, hindi rin aabot ang OP3.
algorithm 3 5 Gleiche Werte, neue Kabel. OP3 wird selbst zum Ausgang.|Same values, new wiring. OP3 becomes an output.|Ibang ruta sa parehong halaga. Labasan na ngayon ang OP3.`)

// Distinguish the spacing of sidebands from the carrier pitch.
series(fm,`
2frequency 1 2 Bei 1:2 liegen die Seitenbänder auf ungeraden Vielfachen.|At 1:2 the sidebands land on odd multiples.|Sa 1:2, odd na multiple ang mga sideband.
2frequency 2 3 Drei Grundfrequenzen Abstand lassen Lücken im Spektrum.|Three fundamentals of spacing leave gaps in the spectrum.|May puwang sa spectrum kapag tatlong ugat ang pagitan.
2frequency 3 4 Die untere Differenz wird an null gespiegelt. Suche den dritten Teilton.|Negative differences fold at zero. Find harmonic three.|Bumabalik mula sa sero ang negatibong kaibhan. Hanapin ang ikatlong harmoniko.
2frequency .5 .25 Viertelschritte verlängern den gemeinsamen Zyklus auf vier Perioden.|Quarter spacing stretches the joint cycle to four periods.|Apat na yugto ang pinagsamang ikot sa agwat na sangkapat.
2frequency 1.5 2.5 Dieselbe gemeinsame Basis verteilt die Energie auf andere Obertöne.|The same underlying grid now emphasizes different partials.|Iba ang litaw na harmoniko kahit pareho ang batayang grid.
2frequency 2.003 2.08 Der Versatz wächst mit der Ordnung des Seitenbands. Höre die Rauheit.|Offset grows with sideband order. Listen for roughness.|Mas malaki ang lihis sa malayong sideband. Pakinggan ang gaspang.
2frequency 1.5 1.4142 Der lange gemeinsame Zyklus löst den vertrauten Quintenklang auf.|A long joint cycle breaks up the familiar fifth.|Nawawala ang pamilyar na kuwinta sa mahabang ikot.
1frequency 1 2 Der Träger rückt zur zweiten Harmonischen. Der Modulator bleibt bei eins.|The carrier moves to harmonic two while the modulator stays at one.|Umaakyat sa ikalawang harmoniko ang carrier habang nasa isa ang modulator.
1frequency 1 -330 Fester Träger, variable Seitenbänder. Prüfe zwei Tasten auf Tonhöhenbindung.|Fixed carrier, moving sidebands. Check pitch tracking on two keys.|Nakapirmi ang carrier pero gumagalaw ang sideband. Subukan ang dalawang tecla.`)

const env=setup(fm,{'1sustain':.38,'2sustain':.13,'2level':.51,'2frequency':2})
series(env,`
2attack .002 .31 Später Phasenhub öffnet die Klangfarbe nach dem Anschlag.|Delayed deviation opens the tone after onset.|Bumubuka ang timbre pagkalipas ng atake dahil nahuhuli ang modulasyon.
1decay .07 .81 Der Träger bestimmt, wie lange der Akzent laut bleibt.|Carrier decay sets how long the accent stays loud.|Decay ng carrier ang tagal ng malakas na diin.
2decay .05 1.2 Ein langer Modulatorabfall zieht das helle Anschlagsgeräusch auseinander.|A long modulator decay stretches the bright transient.|Pinahahaba ng decay ng modulator ang matalas na simula.
1sustain .12 .94 Nach dem Abfall bleibt mehr Energie am Ausgang.|More energy remains at the output after decay.|Mas malakas ang natitira matapos ang decay.
2sustain 0 .85 Halte die Taste. Restmodulation hält die Obertöne offen.|Hold a key. Residual modulation sustains the upper partials.|Diinan ang tecla. Pinananatili ng modulasyon ang matataas na harmoniko.
1release .01 1.6 Der Träger kann nach dem Ende der Modulation nachklingen.|The carrier can ring after modulation has ended.|Puwede pang tumunog ang carrier matapos ang modulasyon.
`)
series(setup(env,{'2sustain':.85,'1release':.78}),`
2release .005 .72 Kurzer Modulatorausklang reinigt den Ton beim Loslassen.|A short modulator release clears the tone at key-up.|Luminaw ang tono sa pagbitaw kapag maikli ang release ng modulator.
2decay .4 0 Bei null Decay springt der Pegel sofort auf Sustain.|Zero decay jumps straight to sustain.|Kapag sero ang decay, diretso sa sustain ang level.`)
const loop=setup(fm,{algorithm:6,'5level':.65,'6level':.53,'6frequency':2})
series(loop,`
feedback 0 .34 OP5 speist sein voriges Sample in OP6 zurück und fügt Seitenbänder hinzu.|OP5 feeds its previous sample back into OP6 and adds sidebands.|Bumabalik ang nakaraang sample ng OP5 sa OP6 kaya dumarami ang sideband.
feedback .38 .77 Hohe Schleifenverstärkung kann periodische Bewegung aufbrechen. Leise vergleichen.|High loop gain can break periodic motion. Compare quietly.|Puwedeng masira ang regular na ikot sa malakas na balik. Hinaan muna.`)
const selfLoop=setup(loop,{algorithm:5,feedback:.49})
series(selfLoop,`
6level .13 .52 Der Ausgang von OP6 steuert gleichzeitig Rückweg und Modulation.|OP6 gain controls both the return and modulation.|Sabay na kinokontrol ng OP6 ang balik at modulasyon.
6sustain 1 0 Die Schleife klingt mit der Hüllkurve aus. Nur der Anschlag bleibt rau.|The loop fades with the envelope. Only the attack stays rough.|Kasabay ng envelope ang paghina ng balik. Simula lang ang magaspang.
6frequency 2 .5 Eine langsamere Rückkopplungsquelle rückt ihre Teiltöne zusammen.|A slower feedback source brings its partials closer together.|Mas magkakalapit ang harmoniko ng mabagal na pinagmulan ng balik.
5level .65 0 Der letzte Träger trennt den rauen Zweig vom Ausgang.|Muting its carrier disconnects the rough branch from the output.|Tinatanggal ng tahimik na carrier ang magaspang na sangay.
6attack .006 .63 Der verzögerte Feedbackaufbau lässt den Klang erst später aufrauen.|Delayed feedback buildup makes the sound roughen late.|Nahuhuli ang gaspang kapag mabagal lumakas ang feedback.`)

// Each wiring diagram determines its exercise, including shared sources.
for(let algorithm=1;algorithm<=32;algorithm++){
  const {inputs,carriers,from,to}=route(algorithm)
  const base=setup(plain,{algorithm})
  const destinations=i=>inputs.flatMap((src,j)=>src.includes(i)?[j]:[])
  const depth=i=>Math.max(0,...destinations(i).map(j=>1+depth(j)))
  const order=[1,2,3,4,5,6].sort((a,b)=>destinations(b).length-destinations(a).length||depth(b)-depth(a))
  const src=order[0], dest=destinations(src)
  base.parts.A.operators.forEach((op,i)=>{
    op.frequency=[1,2,3,1.5,4,5][i]
    op.level=carriers.includes(i+1)?.67:.24
  })
  const edge='OP'+src+' → '+dest.join(' + ')
  const outs=carriers.join(', ')
  const neighbors=[2,4,6,8,9,11,13,15,17,27]
  if(neighbors.includes(algorithm)){
    const prev=route(algorithm-1)
    const path='OP'+prev.from+'→'+prev.to+' / OP'+from+'→'+to
    base.parts.A.feedback=.59
    compare(base,'algorithm',algorithm-1,algorithm,
      `${path}. Gleiche Verkabelung, anderer Rückweg. Bestimme, welcher Zweig jetzt rauer wird.|${path}. Same forward wiring, different return. Identify which branch gains bite.|${path}. Pareho ang pasulong na ruta, iba ang balik. Aling sangay ang tumatalas?`)
  }else if(dest.length>1){
    compare(base,src+'level',0,.49,
      `${edge}. Eine Quelle steuert ${dest.length} Ziele. Verfolge, welche Ausgänge gemeinsam heller werden.|${edge}. One source drives ${dest.length} targets. Trace which outputs brighten together.|${edge}. Iisa ang pinagmulan ng ${dest.length} destinasyon. Aling mga labasan ang sabay na tumatalas?`)
  }else if(algorithm===32){
    compare(base,'feedback',0,.46,
      'OP6 ist ein Ausgang. Selbstmodulation macht aus nur einem der sechs Sinustöne einen komplexen Klang.|OP6 is an output. Self modulation turns just one of six sines into a complex voice.|Labasan ang OP6. Sa sariling modulasyon, isa lang sa anim na sine ang nagiging masalimuot.')
  }else{
    const sum=inputs.findIndex(list=>list.length>1)
    const target=sum>0?inputs[sum][0]:src
    const path=sum>0?'OP '+inputs[sum].join(' + ')+' → '+sum:edge
    const label=' · OUT '+outs
    compare(base,target+'level',0,.49,sum>0?
      `${path}${label}. Stummschalten einer Quelle lässt die übrigen Modulatoren am Summenpunkt aktiv.|${path}${label}. Mute one source and identify the remaining modulators at the junction.|${path}${label}. Patahimikin ang isa. Aling modulator ang aktibo pa sa tagpuan?`:
      `${path}${label}. Zähle ${depth(src)} Modulationsstufen. Isoliere den betroffenen Träger über seinen Pegel.|${path}${label}. Count ${depth(src)} modulation stages. Isolate the affected carrier using its level.|${path}${label}. Bilangin ang ${depth(src)} antas ng modulasyon. Ihiwalay ang apektadong carrier gamit ang level.`)
  }
  const step=lessons.at(-1)
  step.title='ALG '+algorithm+' · '+step.title
  if(step.focus==='feedback')step.index=from-1
}

// Rebuild a signature detail of each original voice.
function instrument(name,key,a,b,words){
  const voice=factory.find(x=>x.name===name)
  compare(voice.state,key,a,b,words)
  lessons.at(-1).title=name+' · '+lessons.at(-1).title
}
instrument('Walnut','2decay',.04,.58,'Lass den Hammer kurz aufleuchten. OP2 verliert Energie schneller als die Saite.|Let the hammer flash. OP2 loses energy faster than the string.|Mabilis humina ang OP2 kaysa kuwerdas kaya maikli ang hampas.')
instrument('Felt Upright','3frequency',1,1.002,'Verstimme die zweite Saite minimal für ein lebendiges Klavier.|Detune the second string slightly to animate the piano.|Bahagyang ilihis ang ikalawang kuwerdas para mabuhay ang piyano.')
instrument('Copper Rhodes','4frequency',2,14,'Der hohe Modulator im leisen Zweig liefert das Tine-Klicken.|The high modulator in the soft branch creates the tine click.|Mataas na modulator sa mahinang sangay ang gumagawa ng tik ng metal.')
instrument('Slap Wire','2frequency',1,4,'Die vierfache Frequenz legt hohe Bundgeräusche über den Bass.|Fourfold modulation adds fret clatter above the bass.|Apat na ulit na dalas ang tunog ng kalansing sa ibabaw ng bass.')
instrument('Rubber Boot','h.resonance',.05,.82,'Resonanz betont den wandernden Filterrand. Höre den Gummieffekt.|Resonance accents the moving cutoff for a rubbery bounce.|Pinatitindi ng resonance ang gumagalaw na hangganan kaya tumatalbog ang tunog.')
instrument('Glass Flute','1attack',.001,.09,'Baue Atemdruck vor dem vollen Flötenton auf.|Build breath pressure before the flute reaches full volume.|Unti-unting itaas ang lakas na parang hininga sa plawta.')
instrument('Dry Clarinet','3level',0,.55,'Die dritte Harmonische stärkt die hohle Rohrblattfarbe.|Harmonic three reinforces the hollow reed color.|Pinatitindi ng ikatlong harmoniko ang hungkag na tunog ng klarinete.')
instrument('Mini Saw','2sustain',0,.9,'Halte die Sägezahnfarbe mit bleibender Modulation lebendig.|Sustain the saw-like edge with persistent modulation.|Panatilihin ang talas ng lagari sa tuloy-tuloy na modulasyon.')
instrument('Cloud Shelf','h.amount',0,1.4,'Bewege die Grenzfrequenz für eine atmende Fläche.|Move the cutoff for a breathing pad.|Pagalawin ang cutoff para huminga ang pad.')
instrument('Quiet Choir','1attack',.01,.56,'Lass die oberen Stimmen vor dem Grundton einsetzen.|Let the upper voices enter before the root.|Paunahin ang matataas na boses bago ang ugat.')
instrument('Cello Desk','4level',0,.75,'Der zweite Stapel gibt dem tiefen Cello eine singende Oktave.|The second stack adds a singing octave to the cello.|Nagdaragdag ng oktabang umaawit ang ikalawang hanay sa tselo.')
instrument('Horn Call','h.depth',0,2.4,'Ein öffnender Tiefpass zeichnet den Luftstoß nach.|An opening low-pass traces the breath accent.|Ginagaya ng pagbukas ng low-pass ang biglang ihip.')
instrument('Trombone','2level',.06,.53,'Steigere den Lippenanteil über mehr Seitenbänder im tiefen Register.|More low-register sidebands bring out lip buzz.|Dagdag na mababang sideband ang nagpapalinaw sa ugong ng labi.')
instrument('Oak Principal','5level',0,.56,'Ziehe den sechsten Teilton der Pfeifenreihe hinzu.|Draw in the sixth partial of the pipe rank.|Idagdag ang ikaanim na harmoniko ng mga tubo.')
compare(setup(factory.find(v=>v.name==='Jazz Trio').state,{'5sustain':0}),'5decay',.1,.92,'Senke zuerst OP5 Sustain für perkussiven Organschlag und vergleiche die Länge.|First lower OP5 sustain for organ percussion and compare its length.|Ibaba muna ang sustain ng OP5 para sa pukpok ng organ at ihambing ang haba.')
instrument('Temple','2frequency',1,1.414,'Glocken brauchen unabhängige Schwingungsmoden. Löse das ganzzahlige Raster.|Bells need independent modes. Break the integer grid.|Magkakaiba ang panginginig ng kampana. Lumihis sa buong bilang.')
instrument('Marimba','3decay',.83,.07,'Lass den hohen Holzanschlag vor dem Resonator verschwinden.|Let the high wooden attack disappear before the resonator.|Paunahin ang pagkawala ng mataas na hampas kaysa sa ugong.')
instrument('Low Kick','1frequency',-92,-48,'Stimme den Trommelkörper fest. Vergleiche mehrere Tasten.|Fix the drum body pitch. Compare several keys.|Itakda ang tono ng tambol. Ihambing ang mga tecla.')
instrument('Brush Snare','feedback',0,.78,'Rückkopplung zerlegt den hellen Zweig in einen rauen Teppich.|Feedback breaks the bright branch into a rough snare bed.|Ginagawang magaspang ng feedback ang maliwanag na sangay.')

const expressive=setup(fm,{'2level':.6,'2frequency':4,'h.lowPass':1800,'h.rate':2,'h.amount':.5,'h.contour':{attack:.1,decay:.62,sustain:.22,release:.3}})
series(expressive,`
velocity 32 112 Anschlag skaliert hier die Stimme. Nutze die Hörknöpfe für definierte Werte.|Velocity scales this voice. Use the listen buttons for exact values.|Lakas ng pindot ang lakas ng boses. Gamitin ang mga pindutan para sa eksaktong halaga.
h.lowPass 9000 900 Der Tiefpass unterdrückt Seitenbänder oberhalb der Grenze.|The low-pass attenuates sidebands above cutoff.|Pinahihina ng low-pass ang sideband sa itaas ng cutoff.
h.highPass 0 550 Der Hochpass nimmt dem Ton sein tiefes Gewicht.|The high-pass removes weight from the lower register.|Inaalis ng high-pass ang bigat ng mababang tono.
h.slope 12 24 Die zweite Filterstufe dämpft entfernte Höhen stärker.|A second filter stage attenuates distant highs more strongly.|Mas pinahihina ng ikalawang filter ang malalayong mataas na tono.
h.resonance 0 .85 Hebe die Grenzregion an. Folge dem wandernden Peak.|Boost the cutoff region. Follow its moving peak.|Palakasin ang paligid ng cutoff. Sundan ang tuktok.
h.depth 0 2 Eine positive Kontur verschiebt die Grenze um Oktaven nach oben.|Positive contour depth raises the cutoff in octaves.|Itinataas ng positibong contour ang cutoff nang ilang oktaba.
h.depth 0 -2 Negative Tiefe dreht die Filterbewegung um.|Negative depth reverses filter motion.|Binabaligtad ng negatibong lalim ang galaw ng filter.
h.amount 0 1.6 Der LFO wiederholt die Helligkeitsänderung auch bei gehaltener Note.|The LFO repeats brightness changes during a held note.|Inuulit ng LFO ang pagbabago ng talas sa mahabang nota.
h.rate .4 6 Zähle die Filterzyklen pro Sekunde. Die Tonhöhe bleibt gleich.|Count filter cycles per second. Pitch stays fixed.|Bilangin ang ikot ng filter bawat segundo. Pareho ang tono.
h.rate 6 31 Schnelle Filterbewegung erzeugt eine raue Pulsation.|Rapid filter motion produces a rough pulse.|Magaspang ang pulso ng mabilis na filter.
chorus 0 85 Eine modulierte Verzögerung mischt eine schwankende Kopie hinzu.|Modulated delay blends in a wavering copy.|Inihahalo ng chorus ang bahagyang umuugoy na kopya.
reverb 0 88 Lass los. Gedämpfte Rückwege bilden den Raumklang.|Release the key. Damped returns form a room tail.|Bitawan. Ang mga humihinang balik ang tunog ng silid.`)
compare(factory[0].state,'bypass',false,true,'Bypass entfernt beide Effekte. Prüfe den trockenen Anschlag.|Bypass removes both effects. Check the dry attack.|Inaalis ng bypass ang dalawang epekto. Suriin ang tuyong atake.')

const layer=setup(factory[5].state,{mix:50})
compare(layer,'mode','Single','Dual','Dual startet beide Stimmen mit derselben Taste. Verfolge den späten Pad-Einsatz.|Dual starts both voices on one key. Track the late pad entrance.|Sabay sinisimulan ng Dual ang dalawang boses. Pakinggan ang huling pasok ng pad.')
series(layer,`
mix 0 100 Vergleiche die Endpunkte. Links spielt nur A, rechts nur B.|Compare endpoints. Left isolates A and right isolates B.|Ihambing ang dulo. A lang sa kaliwa at B lang sa kanan.
mix 0 24 Etwas B füllt Pausen nach dem Anschlag von A.|A little B fills gaps after the attack of A.|Pinupuno ng kaunting B ang puwang matapos ang atake ng A.
1attack .003 .52 Verzögere A. Ohne schnellen Träger verschwimmt die Tastenkante.|Delay A. Losing its quick carrier softens the key edge.|Iantala ang A. Lumalambot ang simula kapag nahuli ang carrier.`)
for(const [name,words] of [
 ['Big Mono','Ein zweites Bassfundament hebt tiefe Spitzen an. Lasse Reserven.|A second bass foundation raises low peaks. Leave headroom.|Lumalaki ang mababang tuktok sa dalawang bass. Maglaan ng puwang.'],
 ['Aurora','Zwei unterschiedliche Einschwingzeiten formen einen gleitenden Akkord.|Two attack times shape a swelling chord.|Dalawang oras ng pagpasok ang nagpapalago sa akorde.'],
 ['Wire Forest','Die Streicher verdecken einen Teil der rauen Seitenbänder.|Strings mask some of the rough sidebands.|Tinatakpan ng kuwerdas ang ilang magaspang na sideband.']
])instrument(name,'mix',12,66,words)
compare(layer,'mode','Dual','Split','Split verteilt statt zu schichten. Spiele unter und über MIDI 60.|Split assigns separate zones. Play below and above MIDI 60.|Magkahiwalay ang sona sa Split. Tumugtog sa ibaba at itaas ng MIDI 60.')
instrument('Bass Office','split',60,61,'MIDI 60 gehört ab der Grenze zu B. Versetze sie um eine Taste.|MIDI 60 belongs to B at the boundary. Move it one key.|Sa hangganan, sa B ang MIDI 60. Ilipat nang isang tecla.')
instrument('Kick and Hat','split',54,66,'Verteile zwei feste Schlagzeugklänge auf verschiedene Tastengruppen.|Assign two fixed drum sounds to separate key groups.|Hatiin ang dalawang tunog ng tambol sa magkaibang grupo ng tecla.')
compare(factory.at(-1).state,'mode','Split','Dual','Abschlussaufgabe. Baue einen bewegten Bass und eine Fläche. Vergleiche getrennte Zonen mit gemeinsamer Schichtung.|Final task. Build moving bass and pad voices. Compare separate zones with a shared layer.|Huling gawain. Bumuo ng gumagalaw na bass at pad. Ihambing ang magkahiwalay na sona sa pagsasama.')
