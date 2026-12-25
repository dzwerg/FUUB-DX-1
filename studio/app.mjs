import {editor} from './model.mjs'
import {route} from '../engine/routes.mjs'
const $=id=>document.getElementById(id)
const model=editor()
let part='A', index=0, ctx, node
const send=(...args)=>node?.port.postMessage(args)
const status=text=>$('status').textContent=text
function sync(){
  syncFX()
  for(const key of ['A','B']) send('part',key,model.parts[key])
  if($('split').checkValidity()) send('mode',$('mode').value,+$('split').value)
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
    update(p=>{
      const obj=parent(p)
      obj[key]=select && key!=='slope'?el.value:+el.value
      if(key==='mode') obj.frequency=obj.mode==='fixed'?440:1
    })
  }
  label.append(el)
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
  for(let i=6;i>=1;i--){
    const btn=document.createElement('button')
    const targets=r.inputs.flatMap((list,j)=>list.includes(i)?[j]:[])
    btn.innerHTML='OP '+i+'<span>→ '+(targets.join(', ')||'OUTPUT')+'</span>'
    btn.setAttribute('aria-pressed',index===i-1)
    btn.onclick=()=>{index=i-1;draw()}
    $('graph').append(btn)
  }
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
  sync()
}
for(let i=1;i<=32;i++) $('algo').add(new Option(i,i))
$('algo').onchange=e=>update(p=>p.algorithm=+e.target.value)
for(const id of ['A','B']) $(id).onclick=()=>{part=id;draw()}
$('undo').onclick=()=>{model.undo();draw()}
$('copy').onclick=()=>{model.copy(part);draw()}
$('mode').onchange=sync
$('split').onchange=()=>{if(!$('split').value||!$('split').checkValidity()) $('split').value=66;sync()}
$('mix').oninput=()=>send('blend',$('mix').value/100)
draw()
const held=new Map(), buttons=[]
function refresh(){
  buttons.forEach((b,i)=>b.classList.toggle('down',[...held.values()].includes(i)))
}
function on(id,i){
  if(!node||ctx.state!=='running') return status('Start audio first')
  if(held.has(id)) return
  held.set(id,i)
  send('on',id,60+i)
  refresh()
}
function off(id){
  if(held.delete(id)) send('off',id)
  refresh()
}
function panic(){
  send('panic')
  held.clear()
  refresh()
}
$('panic').onclick=panic
window.addEventListener('blur',panic)
document.onvisibilitychange=()=>{if(document.hidden) panic()}
window.onpagehide=panic
$('start').onclick=async()=>{
  $('start').disabled=true
  try {
    if(!ctx || ctx.state==='closed') ctx=new AudioContext()
    await ctx.resume()
    if(!node){
      await ctx.audioWorklet.addModule('./audio.mjs')
      node=new AudioWorkletNode(ctx,'fuub',{processorOptions:model.parts,outputChannelCount:[1]})
      node.onprocessorerror=()=>{panic();node=null;ctx.close();status('Retry audio')}
      node.connect(ctx.destination)
      sync()
    }
    ctx.onstatechange=()=>{
      if(ctx.state!=='running'){panic();status('Resume audio')}
    }
    status(ctx.state==='running'?'Ready':'Retry audio')
    $('start').textContent='Resume audio'
  }catch{
    node=null
    await ctx?.close().catch(()=>{})
    status('Retry audio over HTTPS')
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
    b.setPointerCapture(e.pointerId)
    on(e.pointerId,i)
  }
  b.onlostpointercapture=b.onpointerup=b.onpointercancel=e=>off(e.pointerId)
  b.onkeydown=e=>{if([' ','Enter'].includes(e.key)&&!e.repeat) on('focus'+i,i)}
  b.onkeyup=b.onblur=()=>off('focus'+i)
  buttons.push(b)
  $('keys').append(b)
}
window.onkeydown=e=>{
  if(e.key==='Escape') return panic()
  if(e.repeat||e.ctrlKey||e.altKey||e.metaKey||e.target.matches('input,select')) return
  const i=letters.indexOf(e.key.toLowerCase())
  if(i>=0) on(e.code,i)
}
window.onkeyup=e=>off(e.code)
function syncFX(){
  const wet=$('bypass').getAttribute('aria-pressed')==='true'?0:.01
  send('fx',wet*$('chorus').value,wet*$('reverb').value)
}
$('chorus').oninput=$('reverb').oninput=syncFX
$('bypass').onclick=()=>{
  $('bypass').setAttribute('aria-pressed',$('bypass').getAttribute('aria-pressed')!=='true')
  syncFX()
}
