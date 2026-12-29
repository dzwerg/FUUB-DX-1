import {factory} from './factory.mjs'
import {gallery,graph,contour,dial} from './panel.mjs'
import {roll} from '../engine/random.mjs'
import {importDesktop,exportDesktop,desktopValues} from './desktop.mjs'
import {lessons} from "./lessons.mjs"
import {decode,encode,toPart,fromPart} from "../engine/sysex.mjs"
import {restore} from "./storage.mjs"
import {midiInput} from "./midi.mjs"
import {pcm,wavHeader} from './wav.mjs'
import {editor} from './model.mjs'
import {route} from '../engine/routes.mjs'
const $=id=>document.getElementById(id)
let model=editor(), free=null, lesson=0
let envType='op'
let part='A', index=0, ctx, node
const send=(...args)=>node?.port.postMessage(args)
const status=text=>$('status').textContent=text
function sync(){
  syncFX()
  for(const key of ['A','B']) send('part',key,model.parts[key])
  if($('split').value && $('split').checkValidity()) send('mode',$('mode').value,+$('split').value)
  send('blend',$('mix').value/100)
}
function update(change){
  model.edit(part,change)
  draw()
}
function field(group,name,path,options){
  const label=document.createElement('label')
  label.textContent=name
  const select=typeof options[0]==='string'
  const el=document.createElement(select?'select':'input')
  if(select) for(const item of options) el.add(new Option(item,item))
  else {
    el.type='number'
    ;[el.min,el.max,el.step]=options
  }
  const key=path.at(-1)
  const parent=p=>path.slice(0,-1).reduce((a,k)=>a[k],p)
  el.value=parent(model.parts[part])[key]
  el.onchange=()=>{
    if(!select && (el.value==='' || el.validity.rangeUnderflow || el.validity.rangeOverflow)) return draw()
    model.edit(part,p=>{
      const obj=parent(p)
      obj[key]=select && key!=='slope'?el.value:+el.value
      if(key==='mode') obj.frequency=obj.mode==='fixed'?440:1
    })
    if(key==="mode") draw()
    else {
      $("undo").disabled=false
      send("part",part,model.parts[part])
    }
  }
  label.append(el)
  label.dataset.key=key
  if(!select&&!['attack','decay','sustain','release'].includes(key))dial(label,el)
  if(['attack','decay','sustain','release'].includes(key))el.step='any'
  $(group).append(label)
}
function draw(){
  const p=model.parts[part], op=p.operators[index], r=route(p.algorithm)
  for(const id of ['op','graph','filter','env']) $(id).replaceChildren()
  for(const id of ['A','B']) $(id).setAttribute('aria-pressed',id===part)
  $('copy').textContent=part==='A'?'Copy A → B':'Copy B → A'
  $('undo').disabled=!model.canUndo
  $('algo').value=p.algorithm
  $('feedback').textContent='Feedback · OP'+r.from+' → OP'+r.to
  document.documentElement.dataset.part=part
  graph(r,index,i=>{index=i;envType='op';draw()})
  $('title').textContent='Part '+part+' / Operator '+(index+1)
  const adsr=[['Attack s','attack',[0,60,.01]],['Decay s','decay',[0,60,.01]],['Sustain','sustain',[0,1,.01]],['Release s','release',[0,60,.01]]]
  for(const [name,key,range] of [['Tuning','mode',['ratio','fixed']],
    [op.mode==='ratio'?'Ratio':'Fixed Hz','frequency',[.001,op.mode==='ratio'?64:20000,.001]],
    ['Level','level',[0,1,.01]],...adsr]) field('op',name,['operators',index,key],range)
  field('op','Feedback',['feedback'],[0,1,.01])
  for(const [name,key,range] of [['High-pass Hz','highPass',[0,20000,10]],['Low-pass Hz','lowPass',[0,20000,10]],
    ['LP dB/oct','slope',['12','24']],['Resonance','resonance',[0,1,.01]],['Converter','converter',['Modern','Vintage']],
    ['Envelope oct','depth',[-8,8,.1]],['LFO Hz','rate',[0,40,.1]],['LFO oct','amount',[0,8,.1]]])
    field('filter',name,['hybrid',key],range)
  for(const type of ['contour','amp']) for(const [name,key,range] of adsr)
    field('env',(type==='amp'?'VCA ':'LP ')+name,['hybrid',type,key],range)
  const targets=envType==='op'?[...$('op').querySelectorAll('input')].slice(2,6):
    [...$('env').querySelectorAll('input')].slice(envType==='amp'?4:0,envType==='amp'?8:4)
  contour(targets)
  for(const btn of document.querySelectorAll('[data-env]')){
    btn.setAttribute('aria-pressed',btn.dataset.env===envType)
    btn.onclick=()=>{envType=btn.dataset.env;draw()}
  }
  for(const label of document.querySelectorAll('#op label,#env label')){
    if(['attack','decay','sustain','release'].includes(label.dataset.key))
      label.hidden=!targets.includes(label.querySelector('input'))
  }
  $('env').hidden=envType==='op'
  document.querySelectorAll('.cue').forEach(el=>el.classList.remove('cue'))
  if(free){
    const step=lessons[lesson],focus=step.focus
    if(index===step.index&&part==='A'){
      $('op').querySelector('[data-key="'+focus+'"]')?.classList.add('cue')
      if(envType==='op') $('plot').querySelector('[title="'+focus[0].toUpperCase()+focus.slice(1)+'"]')?.classList.add('cue')
    }
    $('filter').querySelector('[data-key="'+focus+'"]')?.classList.add('cue')
    $(focus==='algorithm'?'algo':focus==='velocity'?'listenB':focus)?.classList.add('cue')
  }
  sync()
}
for(let i=1;i<=32;i++) $('algo').add(new Option(i,i))
gallery(route,n=>update(p=>p.algorithm=n))
$('algo').onchange=e=>update(p=>p.algorithm=+e.target.value)
for(const id of ['A','B']) $(id).onclick=()=>{part=id;draw()}
function applyMix(values){
  for(const [key,value] of Object.entries(values??{})){
    if(key==='bypass') $('bypass').setAttribute('aria-pressed',value)
    else $(key).value=value
  }
}
$('undo').onclick=()=>{applyMix(model.undo());draw()}
for(const button of document.querySelectorAll('[data-dice]')){
  button.onclick=()=>{
    const scope=button.dataset.dice
    const before=performanceState()
    const values=roll(desktopValues(before),scope,Number(part==='B'),index,Math.floor(Math.random()*2**32))
    const after=importDesktop(['FUUB1',...values].join(' '))
    const parts={}
    for(const id of ['A','B']){
      parts[id]={...after.parts[id],legacy:before.parts[id].legacy}
    }
    const keys=scope==='everything'||scope==='chaos'?['mix','chorus','reverb','bypass']:
      scope==='fx'?['chorus','reverb','bypass']:[]
    const mixOf=s=>Object.fromEntries(keys.map(key=>[key,s[key]]))
    model.load(parts,mixOf(before))
    applyMix(mixOf(after))
    draw()
  }
}
$('copy').onclick=()=>{model.copy(part);draw()}
$('mode').onchange=sync
$('split').onchange=()=>{if(!$('split').value||!$('split').checkValidity()) $('split').value=66;sync()}
$('mix').oninput=()=>send('blend',$('mix').value/100)
draw()
const held=new Map(), buttons=[]
function refresh(){
  buttons.forEach((b,i)=>b.classList.toggle('down',[...held.values()].some(key=>key.i===i)))
}
// Preserve short taps during worklet loading, even if a pointer ID is reused.
const pending=new Map()
let startup, serial=0
function play(command,id,...args){
  if(command==='panic') return panic()
  if(command==='off' && pending.has(id)){
    pending.get(id).released=true
    return
  }
  if(command==='on' && ctx?.state==='closed') resetAudio()
  if(command!=='on'||(node && ctx.state==='running' && !startup))
    return send(command,id,...args)
  pending.set(id,{args})
  startAudio()
}
function flushNotes(){
  for(const [id,note] of pending){
    send('on',id,...note.args)
    if(note.released) setTimeout(()=>send('off',id),60)
  }
  pending.clear()
}
function on(id,i){
  if(ctx?.state==='closed') resetAudio()
  if(held.has(id)) return
  const voice='key'+serial++
  held.set(id,{i,voice})
  play('on',voice,60+i)
  refresh()
}
function off(id){
  const key=held.get(id)
  if(held.delete(id)) play('off',key.voice)
  refresh()
}
function panic(){
  pending.clear()
  midi.clear()
  send('panic')
  held.clear()
  refresh()
}
$('panic').onclick=panic
window.addEventListener('blur',panic)
document.onvisibilitychange=()=>{if(document.hidden) panic()}
window.onpagehide=panic
function resetAudio(){
  cancelAnimationFrame(frame)
  analyser=null
  panic()
  if(take) finishTake(true)
  if(node){
    node.onprocessorerror=null
    node.disconnect()
    node.port.close()
    node=null
  }
  if(ctx){
    ctx.onstatechange=null
    ctx.close().catch(()=>{})
    ctx=null
  }
  status('Audio unavailable · Retry')
  $('start').textContent='Retry audio'
}
async function withTimeout(promise){
  let timer
  try{
    await Promise.race([promise,new Promise((_,reject)=>{
      timer=setTimeout(()=>reject(Error('Audio startup timed out')),8000)
    })])
  }finally{clearTimeout(timer)}
}
$('start').onclick=startAudio
function startAudio(){
  return startup??=initializeAudio().finally(()=>{startup=null})
}
async function initializeAudio(){
  $('start').disabled=true
  status('Starting audio…')
  try {
    if(ctx?.state==='closed') resetAudio()
    if(!ctx) ctx=new AudioContext()
    await withTimeout(ctx.resume())
    if(!node){
      await withTimeout(ctx.audioWorklet.addModule('./audio.mjs'))
      node=new AudioWorkletNode(ctx,'fuub',{processorOptions:model.parts,outputChannelCount:[1]})
      node.onprocessorerror=resetAudio
      node.port.onmessage=audioChunk
      node.connect(ctx.destination)
      if(free)visualize()
      sync()
    }
    ctx.onstatechange=()=>{
      if(ctx.state!=='running'){panic();status('Resume audio')}
      else status('Ready')
    }
    if(ctx.state!=='running') throw Error('Audio interrupted')
    flushNotes()
    status('Ready')
    $('start').textContent='Resume audio'
  }catch(error){
    console.error(error)
    resetAudio()
  }finally{$('start').disabled=false}
}
$('toggle').onclick=()=>{
  panic()
  $('keys').hidden=!$('keys').hidden
  $('toggle').textContent=$('keys').hidden?'Show keys':'Hide keys'
}
const letters='awsedftgyhujk'
let white=0
for(const [i,key] of [...letters].entries()){
  const b=document.createElement('button')
  b.textContent=key.toUpperCase()
  if([1,3,6,8,10].includes(i)){
    b.className='black'
    b.style.left=(white*12.5-4)+'%'
  }else white++
  b.onpointerdown=e=>{
    if(e.button!==0) return
    // As in Classic, document-level release also works if capture fails.
    try { b.setPointerCapture(e.pointerId) } catch {}
    on(e.pointerId,i)
  }
  b.onlostpointercapture=e=>off(e.pointerId)
  b.onkeydown=e=>{if([' ','Enter'].includes(e.key)&&!e.repeat) on('focus'+i,i)}
  b.onkeyup=b.onblur=()=>off('focus'+i)
  buttons.push(b)
  $('keys').append(b)
}
for(const event of ['pointerup','pointercancel']){
  document.addEventListener(event,e=>off(e.pointerId),true)
}
const keyID=e=>e.code||e.key.toLowerCase()
window.onkeydown=e=>{
  if(e.key==='Enter' && e.target.matches?.('input[type=number]')){
    e.target.blur()
    return
  }
  if(e.key==='Escape') return panic()
  if(e.repeat||e.ctrlKey||e.altKey||e.metaKey||e.isComposing||e.target.matches?.('input:not([type=range]),select')) return
  const i=letters.indexOf(e.key.toLowerCase())
  if(i>=0) on(keyID(e),i)
}
window.onkeyup=e=>off(keyID(e))
function syncFX(){
  const wet=$('bypass').getAttribute('aria-pressed')==='true'?0:.01
  send('fx',wet*$('chorus').value,wet*$('reverb').value)
}
$('chorus').oninput=$('reverb').oninput=syncFX
$('bypass').onclick=()=>{
  $('bypass').setAttribute('aria-pressed',$('bypass').getAttribute('aria-pressed')!=='true')
  syncFX()
}

const message=text=>$('message').textContent=text
for(let i=1;i<=16;i++) $('slot').add(new Option(i,i))
const slot=()=>'fuub.studio.v1.'+$('slot').value
let links={}, learning=null, imported
function performanceState(){
  const state={version:1,parts:model.parts,mode:$('mode').value,links,
    bypass:$('bypass').getAttribute('aria-pressed')==='true'}
  for(const id of ['split','mix','chorus','reverb']) state[id]=+$(id).value
  return restore(JSON.stringify(state))
}
function applyState(state){
  panic()
  const {parts,links:oldLinks,version,...before}=performanceState()
  model.load(state.parts,before)
  links=state.links
  learning=null
  for(const id of ['mode','split','mix','chorus','reverb']) $(id).value=state[id]
  $('bypass').setAttribute('aria-pressed',state.bypass)
  draw()
}
const category=$('category'), sound=$('sound')
for(const group of ['Factory',...new Set(factory.map(x=>x.category)),'User'])
  category.add(new Option(group,group))
function listSounds(){
  sound.replaceChildren(new Option('Choose preset',''))
  if(category.value==='User'){
    for(let i=1;i<=16;i++) sound.add(new Option('User '+String(i).padStart(2,'0'),i))
  }else for(const item of factory){
    if(category.value==='Factory'||item.category===category.value)
      sound.add(new Option(String(item.number).padStart(3,'0')+' · '+item.name,item.number))
  }
}
function selectSound(){
  if(!sound.value||free)return
  if(category.value==='User'){
    $('slot').value=sound.value
    $('load').click()
    $('soundInfo').textContent=$('message').textContent
  }else{
    const voice=factory[+sound.value-1]
    applyState({...voice.state,links})
    $('soundInfo').textContent=voice.category+' · '+voice.state.mode
  }
}
category.onchange=listSounds
sound.onchange=selectSound
for(const [id,d] of [['prevSound',-1],['nextSound',1]]) $(id).onclick=()=>{
  const n=sound.length-1
  sound.selectedIndex=sound.selectedIndex?1+(sound.selectedIndex-1+d+n)%n:d>0?1:n
  selectSound()
}
listSounds()
$('save').onclick=()=>{
  try{
    localStorage.setItem(slot(),JSON.stringify(performanceState()))
    message('Saved on this device')
  }catch{message('Could not save this patch')}
}
$('load').onclick=()=>{
  try{
    applyState(restore(localStorage.getItem(slot())))
    message('Loaded local patch')
  }catch{message('Empty or invalid slot')}
}
$('openDesktop').onclick=async()=>{
  const file=$('desktop').files[0]
  if(!file||file.size>16384) return message('Choose a small .fuub preset')
  try{
    const text=await file.text()
    if(free||file!==$('desktop').files[0]) return
    applyState(importDesktop(text,links))
    message('Standalone preset loaded')
  }catch{message('Invalid standalone preset')}
}
$('saveDesktop').onclick=()=>{
  try{
    downloadFile('FUUB-DX-1.fuub',exportDesktop(performanceState()))
  }catch{message('Check the current performance settings')}
}
const midi=midiInput(play,(cc,value)=>{
  if(free) return
  if(learning){
    links[cc]=learning
    message('CC '+cc+' controls '+learning)
    learning=null
  }
  const id=links[cc]
  if(id){
    $(id).value=Math.round(value*100/127)
    $(id).dispatchEvent(new Event('input'))
  }
})
const midiIn=$('midiIn')
let access
function closePorts(){
  $('ports').hidden=true
  $('midi').setAttribute('aria-expanded','false')
}
function bindPorts(){
  for(const port of access.inputs.values())
    port.onmidimessage=midiIn.value==='*'||midiIn.value===port.id?
      e=>midi.receive(port.id,e.data):null
  $('midiInfo').textContent=access.inputs.size+' MIDI inputs'
}
function refreshPorts(){
  const choice=midiIn.value||'*'
  midiIn.replaceChildren(new Option('All inputs','*'),new Option('Off','-'))
  for(const port of access.inputs.values()) midiIn.add(new Option(port.name||port.id,port.id))
  midiIn.value=choice
  if(!midiIn.value)midiIn.value='-'
  bindPorts()
}
midiIn.onchange=()=>{panic();bindPorts();closePorts()}
document.addEventListener('pointerdown',e=>{if(!e.target.closest('.ports'))closePorts()})
$('midi').onclick=async()=>{
  if(!$('ports').hidden)return closePorts()
  $('ports').hidden=false
  $('midi').setAttribute('aria-expanded','true')
  try{
    access??=await navigator.requestMIDIAccess()
    access.onstatechange=()=>{panic();refreshPorts()}
    refreshPorts()
  }catch{ $('midiInfo').textContent='MIDI unavailable or permission denied' }
}
$('learn').onclick=()=>{
  learning=$('target').value
  message('Move a MIDI controller')
}
$('file').onchange=async()=>{
  const file=$('file').files[0]
  imported=null
  $('voice').replaceChildren()
  if(!file) return
  try{
    if(![163,4104].includes(file.size)) throw Error()
    const bytes=new Uint8Array(await file.arrayBuffer())
    if(file!==$('file').files[0]) return
    imported=decode(bytes)
    imported.voices.forEach((v,i)=>$('voice').add(new Option((i+1)+' · '+String.fromCharCode(...v.slice(145)),i)))
    message('Validated '+imported.voices.length+' voices')
  }catch{message('Invalid DX7 file or checksum')}
}
$('import').onclick=()=>{
  if(!imported) return message('Choose a valid DX7 file')
  model.replace(part,toPart(imported.voices[+$('voice').value],imported.channel))
  draw()
  message('Approximate DX7 voice loaded into '+part)
}
function download(bank){
  const active=fromPart(model.parts[part])
  const voices=bank?(imported?.voices.length===32?[...imported.voices]:Array(32).fill(active)):[active]
  if(bank) voices[+$('voice').value]=active
  downloadFile('FUUB-'+(bank?'bank':part)+'.syx',
    encode(voices,bank && imported?.voices.length===32 ? imported.channel : model.parts[part].legacy?.channel))
}
function downloadFile(filename,data){
  const link=document.createElement('a')
  link.download=filename
  link.href=URL.createObjectURL(data instanceof Blob?data:new Blob([data]))
  link.click()
  setTimeout(()=>URL.revokeObjectURL(link.href),1000)
}
const rec=$('rec'), mpc=$('mpc'), capture=$('capture')
let take
function finishTake(interrupted=false){
  const {rate,chunks,length}=take
  take=null
  rec.disabled=mpc.disabled=false
  rec.setAttribute('aria-pressed','false')
  rec.textContent='REC WAV'
  if(!length){
    capture.textContent='No audio recorded'
    return
  }
  const wav=new Blob([wavHeader(rate,length),...chunks],{type:'audio/wav'})
  downloadFile('FYUB-'+Date.now()+'.wav',wav)
  capture.textContent=interrupted?'Interrupted · partial WAV':'WAV · '+(length/2/rate).toFixed(1)+' s'
}
function audioChunk({data:{block,count,done}}){
  if(!take) return
  if(count){
    take.chunks.push(pcm(block.subarray(0,count)))
    take.length+=2*count
    capture.textContent=(take.length/2/take.rate).toFixed(1)+' s'
  }
  if(done) finishTake()
}
rec.onclick=async()=>{
  if(take){
    rec.disabled=true
    send('stop')
    return
  }
  if($('start').disabled) return
  rec.disabled=mpc.disabled=true
  if(!node || ctx.state!=='running') await $('start').onclick()
  rec.disabled=false
  if(!node || ctx.state!=='running'){
    mpc.disabled=false
    capture.textContent='Start audio to record'
    return
  }
  take={rate:ctx.sampleRate,chunks:[],length:0}
  capture.textContent='0.0 s'
  rec.textContent='Stop WAV'
  rec.setAttribute('aria-pressed','true')
  send('record')
}
function packItems(){
  const source=$('packSource').value
  if(source==='current')return [{state:performanceState()}]
  if(source==='user'){
    const items=[]
    for(let i=1;i<=16;i++){
      const json=localStorage.getItem('fuub.studio.v1.'+i)
      if(json)items.push({name:'User-'+i,state:restore(json)})
    }
    return items
  }
  return factory.filter(x=>source==='all'||category.value===x.category)
    .map(x=>({name:String(x.number).padStart(3,'0')+'-'+x.name.replaceAll(' ','-'),state:x.state}))
}
mpc.onclick=async()=>{
  let worker
  const finish=text=>{
    worker?.terminate()
    $('cancelPack').hidden=true
    rec.disabled=mpc.disabled=false
    capture.textContent=text
  }
  try{
    const items=packItems()
    if(!items.length)return finish('Choose a category or save a user sound first')
    rec.disabled=mpc.disabled=true
    const handle=items.length>1&&window.showSaveFilePicker?
      await showSaveFilePicker({suggestedName:'FYUB-MPC.zip'}):null
    $('cancelPack').hidden=false
    $('cancelPack').onclick=()=>finish('Export cancelled')
    capture.textContent='Sampling…'
    worker=new Worker(new URL('./mpc.mjs',import.meta.url),{type:'module'})
    worker.onerror=()=>finish('MPC export failed')
    worker.onmessage=({data})=>{
      if(data.error) return finish(data.error)
      if(data.progress) capture.textContent=data.progress
      else {
        if(data.zip)downloadFile(data.name+'.zip',data.zip)
        finish('Unzip · load the .xpm')
      }
    }
    worker.postMessage({items,handle})
  }catch{finish('Check settings and browser support')}
}
$('bank').onclick=()=>download(true)
$('export').onclick=()=>download(false)

const local=(key,fallback)=>{try{return localStorage.getItem('fyub.academy.'+key)??fallback}catch{return fallback}}
const persist=(key,value)=>{try{localStorage.setItem('fyub.academy.'+key,value)}catch{}}
const completed=new Set(local('done','').split(',').map(Number).filter(x=>Number.isInteger(x)&&x>=1&&x<=lessons.length))
let language=Number(local('lang','0'))||0, variant=1, analyser,frame,preview
if(![0,1,2].includes(language))language=0
$('language').selectedIndex=language
const tr=(...labels)=>labels[language]
const chapters=[
  [1,'Schwingungen','Waves','Mga alon',
   'Spiele beide Beispiele. Links siehst du die Welle, rechts die Frequenzen von tief nach hoch.',
   'Play both examples. See the wave on the left and frequencies from low to high on the right.',
   'Pakinggan ang dalawa. Nasa kaliwa ang alon at nasa kanan ang dalas mula mababa hanggang mataas.'],
  [13,'Signalweg','Signal path','Ruta ng tunog',
   'Lies von oben nach unten. Träger gehen zum Ausgang. Modulatoren verschieben die Phase und erzeugen zusätzliche Töne, die Seitenbänder.',
   'Read down the diagram. Carriers reach the output. Modulators shift phase, producing extra tones called sidebands.',
   'Basahin pababa. Carrier ang papunta sa labasan. Binabago ng modulator ang phase kaya may dagdag na tonong tinatawag na sideband.'],
  [25,'Verhältnisse','Ratios','Mga proporsiyon',
   'Ratio multipliziert die Tastenfrequenz. Erste Seitenbänder liegen bei Summe und absoluter Differenz von Träger und Modulator.',
   'Ratio multiplies the key frequency. First sidebands occur at the sum and absolute difference of carrier and modulator frequencies.',
   'Minumultiplika ng ratio ang dalas ng tecla. Ang unang sideband ay nasa suma at laki ng diperensya ng dalawang dalas.'],
  [34,'Hüllkurven','Envelopes','Hugis ng lakas',
   'ADSR beschreibt Anstieg, Abfall, Haltepegel und Ausklang. Am DX7 setzt du vier Zielpegel und vier Raten. Höhere Rate bedeutet schneller.',
   'ADSR means rise, decay, held level and release. On a DX7 set four target levels and four rates. Higher rates move faster.',
   'Ang ADSR ay pagtaas, pagbaba, antas habang hawak at paghina sa pagbitaw. Sa DX7 may apat na antas at apat na bilis. Mas mataas ang rate, mas mabilis.'],
  [49,'Algorithmen','Algorithms','Mga algoritmo',
   'Verfolge die Pfeile. OUT nennt die Träger. Schalte zum Nachbauen zuerst alle Modulatoren leise und öffne dann einen nach dem anderen.',
   'Trace the arrows. OUT lists carriers. To recreate a patch, mute all modulators first and raise them one by one.',
   'Sundan ang mga palaso. Carrier ang nasa OUT. Patahimikin ang mga modulator at isa-isang palakasin para buuin muli ang tunog.'],
  [81,'Instrumente','Instruments','Mga instrumento',
   'Baue den Klang selbst nach. Wähle den Algorithmus, stimme die Träger, forme zuerst den Anschlag und dann den gehaltenen Klang.',
   'Rebuild the voice. Choose its algorithm, tune the carriers, then shape the attack and the held tone separately.',
   'Buuin muli ang tunog. Piliin ang algoritmo, itono ang carrier, saka hubugin ang simula at ang mahabang tono nang hiwalay.'],
  [100,'Anschlag und Effekte','Velocity and effects','Diin at epekto',
   'Hier wirkt Anschlag auf die Lautstärke. Am DX7 kann er einzelne Operatoren steuern. Die Filter und Audioeffekte sind Erweiterungen dieses Instruments.',
   'Velocity here controls volume. A DX7 can apply it per operator. These filters and audio effects are extensions specific to this instrument.',
   'Dito, lakas ang epekto ng diin. Sa DX7 puwede ito sa bawat operator. Dagdag dito ang mga filter at epekto.'],
  [113,'Zwei Engines','Two engines','Dalawang makina',
   'Ein DX7 spielt einen Klang. Hier kannst du zwei kombinieren. Teste Split auch mit einer externen Tastatur unter MIDI 60.',
   'A DX7 plays one patch. Here you can combine two. Try Split below MIDI 60 on an external keyboard too.',
   'Iisang patch ang DX7. Dito puwedeng pagsamahin ang dalawa. Subukan din ang Split sa ibaba ng MIDI 60 gamit ang panlabas na teklado.']
]
function describe(){
  const chapter=chapters.filter(c=>c[0]<=lesson+1).at(-1)
  $('chapter').textContent=chapter[1+language]+' · '+chapter[4+language]
  $('bonus').hidden=completed.size!==lessons.length
  const item=lessons[lesson]
  $('step').textContent=item.title
  $('hint').textContent=item.text[language]
  $('back').textContent=tr('Zurück','Back','Balik')
  $('next').textContent=tr('Weiter','Next','Sunod')
  $('done').textContent=(completed.has(lesson+1)?'✓ ':'')+tr('Verstanden','Understood','Nauunawaan')+' · '+completed.size+'/'+lessons.length
  $('lesson').textContent=tr('Beenden','Exit','Lumabas')
  $('listenA').textContent='▶ '+tr('Vorher','Before','Bago')
  $('listenB').textContent='▶ '+tr('Nachher','After','Pagkatapos')
  $('listenA').setAttribute('aria-pressed',variant===0)
  $('listenB').setAttribute('aria-pressed',variant===1)
  $('next').disabled=lesson===lessons.length-1
  $('back').disabled=lesson===0
  $('lessonList').selectedIndex=lesson
  $('axes').textContent=tr('Zeit · Frequenz','Time · Frequency','Oras · Dalas')+' · '+(ctx?(780000/ctx.sampleRate).toFixed(1)+' ms / 0–'+(390*ctx.sampleRate/4096000).toFixed(1)+' kHz':'')
}
lessons.forEach((s,i)=>$('lessonList').add(new Option(String(i+1).padStart(3,'0')+' · '+s.title,i)))
function showLesson(which=1){
  clearTimeout(preview)
  panic()
  variant=which
  const step=lessons[lesson],s=step.variants[variant].state
  model=editor()
  model.load(s.parts)
  part='A'
  index=step.index
  envType='op'
  applyMix({mode:s.mode,split:s.split,mix:s.mix,chorus:s.chorus,reverb:s.reverb,bypass:s.bypass})
  describe()
  draw()
  persist('position',lesson)
}
function visualize(){
  if(!free||!node)return
  describe()
  if(!analyser){
    analyser=ctx.createAnalyser()
    analyser.fftSize=4096
    analyser.smoothingTimeConstant=.48
    node.connect(analyser)
  }
  const time=new Float32Array(analyser.fftSize),bins=new Uint8Array(analyser.frequencyBinCount)
  const canvas=$('wave'),g=canvas.getContext('2d')
  function plot(){
    if(!free||!analyser)return
    analyser.getFloatTimeDomainData(time)
    analyser.getByteFrequencyData(bins)
    g.fillStyle='#10171d'
    g.fillRect(0,0,800,126)
    g.strokeStyle='#70efda'
    g.beginPath()
    let peak=.001
    for(let i=0;i<780;i++)peak=Math.max(peak,Math.abs(time[i]))
    for(let i=0;i<390;i++)g.lineTo(i,63-55*time[i*2]/peak)
    g.stroke()
    g.fillStyle='#ff9157'
    for(let i=0;i<390;i++){
      const h=bins[i]*.42
      g.fillRect(410+i,117-h,1,h)
    }
    frame=requestAnimationFrame(plot)
  }
  cancelAnimationFrame(frame)
  plot()
}
async function listen(which){
  if(!node||ctx.state!=='running')await $('start').onclick()
  if(!free||!node)return
  showLesson(which)
  send('on','example',60,lessons[lesson].variants[which].velocity)
  preview=setTimeout(()=>send('off','example'),1300)
}
$('listenA').onclick=()=>listen(0)
$('listenB').onclick=()=>listen(1)
$('language').onchange=e=>{language=e.target.selectedIndex;persist('lang',language);describe()}
$('lessonList').onchange=e=>{lesson=e.target.selectedIndex;showLesson()}
$('back').onclick=()=>{lesson--;showLesson()}
$('next').onclick=()=>{lesson++;showLesson()}
$('done').onclick=()=>{
  completed.add(lesson+1)
  persist('done',[...completed].join(','))
  describe()
}
$('lesson').onclick=()=>{
  const controls=['copy','save','load','openDesktop','saveDesktop','learn','import']
  if(!free){
    free={model,part,index,envType,settings:performanceState()}
    lesson=Math.max(0,Math.min(lessons.length-1,parseInt(local('position','0'),10)||0))
    showLesson()
    visualize()
  }else{
    clearTimeout(preview)
    cancelAnimationFrame(frame)
    if(analyser&&node)node.disconnect(analyser)
    analyser=null
    panic()
    model=free.model
    part=free.part
    index=free.index
    envType=free.envType
    const {parts,links,version,...settings}=free.settings
    applyMix(settings)
    free=null
    $('lesson').textContent='Teacher'
    draw()
  }
  $('sounds').hidden=!!free
  $('steps').hidden=!free
  for(const id of controls) $(id).disabled=!!free
  for(const button of document.querySelectorAll('[data-dice]')) button.disabled=!!free
}

$('start').disabled=false
status('Audio off')

// Scale the complete desktop panel. Expanded views retain natural scrolling.
const panel=document.querySelector('main')
const desktop=matchMedia('(hover: hover), (pointer: fine)')
function fitPanel(){
  const fit=desktop.matches && $('steps').hidden && !panel.querySelector('details[open]')
  document.body.classList.toggle('fit',fit)
  if(fit){
    const viewport=document.body.getBoundingClientRect()
    const stage=panel.parentElement
    const size=getComputedStyle(stage)
    // Allow for subpixel rounding when centering at fractional browser zoom.
    const scale=Math.min((viewport.width-1)/parseFloat(size.width),(viewport.height-1)/parseFloat(size.height))
    stage.style.setProperty('--fit',scale)
  }
}
new ResizeObserver(fitPanel).observe(panel)
window.addEventListener('resize',fitPanel)
document.addEventListener('fullscreenchange',fitPanel)
desktop.addEventListener('change',fitPanel)
fitPanel()
