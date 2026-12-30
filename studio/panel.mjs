const $=id=>document.getElementById(id)
const clamp=v=>Math.max(0,Math.min(1,v))
function drag(node,start,track,finish){
  let active=null, fallback=null
  node.onpointerdown=e=>{
    if(active!==null||e.button!==0)return
    e.preventDefault()
    active=e.pointerId
    try { node.setPointerCapture(active) } catch {
      // Continue this gesture outside the handle if capture is unavailable.
      fallback=new AbortController()
      const options={signal:fallback.signal,capture:true}
      document.addEventListener('pointermove',ev=>{
        if(ev.pointerId===active && ev.target!==node && node.isConnected) track(ev)
      },options)
      for(const type of ['pointerup','pointercancel'])
        document.addEventListener(type,node.onpointerup,options)
    }
    start(e)
  }
  node.onpointermove=e=>{if(e.pointerId===active) track(e)}
  node.onlostpointercapture=node.onpointerup=node.onpointercancel=e=>{
    if(e.pointerId!==active)return
    active=null
    fallback?.abort()
    fallback=null
    if(node.isConnected) finish(e)
  }
}

export function dial(label,input){
  const ring=document.createElement('span')
  ring.className='dial'
  // Cancel the enclosing label's click activation after pointer release.
  ring.onclick=e=>e.preventDefault()
  ring.addEventListener('pointerdown',()=>document.activeElement?.blur())
  ring.setAttribute('aria-hidden','true')
  label.insertBefore(ring,input)
  const min=+input.min, max=+input.max, step=+input.step
  const power=max>=60?2:1
  const normalize=()=>clamp((+input.value-min)/(max-min))**(1/power)
  const update=()=>ring.style.setProperty('--sweep',normalize()*270+'deg')
  let x,y,initial
  drag(ring,e=>{x=e.clientX;y=e.clientY;initial=normalize()},e=>{
    const f=clamp(initial+(e.clientX-x+y-e.clientY)/(e.shiftKey?1600:190))
    const v=min+Math.round(f**power*(max-min)/step)*step
    input.value=+Math.min(max,v).toFixed(4)
    update()
  },()=>input.dispatchEvent(new Event('change')))
  input.addEventListener('change',update)
  update()
}

function layout(r){
  const rows=Array(7).fill(0)
  for(let i=1;i<=6;i++)
    for(const src of r.inputs[i]) rows[src]=Math.max(rows[src],rows[i]+1)
  const max=Math.max(...rows),coords=[]
  for(let row=0;row<=max;row++){
    const ops=[1,2,3,4,5,6].filter(i=>rows[i]===row)
    ops.forEach((op,i)=>coords[op]=[(i+.5)*600/ops.length,max?254-220*row/max:138])
  }
  let lines='M 32 294 H 568'
  for(let i=1;i<=6;i++){
    for(const src of r.inputs[i]) lines+=' M '+coords[src]+' L '+coords[i]
    if(r.carriers.includes(i))lines+=' M '+coords[i]+' V 294'
  }
  return {coords,lines}
}

export function gallery(route,choose){
  const grid=$('tiles'), dialog=$('gallery')
  for(let n=1;n<=32;n++){
    const r=route(n),{coords,lines}=layout(r)
    const btn=document.createElement('button')
    const name=String(n).padStart(2,'0')
    const description='Algorithm '+name+' · Carriers '+r.carriers.join(', ')+' · Feedback OP '+r.from+' to '+r.to
    btn.title=description
    btn.setAttribute('aria-label',description)
    let blocks=''
    for(let i=1;i<=6;i++){
      const [x,y]=coords[i]
      blocks+='<rect x="'+(x-32)+'" y="'+(y-25)+'" width="64" height="50" rx="6" fill="'+
        (r.carriers.includes(i)?'var(--light)':'var(--paper)')+'"/>'
      if(i===r.from)blocks+='<circle cx="'+x+'" cy="'+y+'" r="14" fill="var(--ink)"/>'
    }
    btn.innerHTML='<span>'+name+'</span><svg viewBox="0 0 600 310" aria-hidden="true"><path d="'+lines+'"/>'+blocks+'</svg>'
    btn.onclick=()=>{
      dialog.close()
      if(n!==Number($('algo').value))choose(n)
    }
    grid.append(btn)
  }
  $('browse').onclick=()=>{
    const active=Number($('algo').value)-1
    $('galleryTitle').textContent='Engine '+document.documentElement.dataset.part+' / Algorithms'
    Array.from(grid.children).forEach((btn,i)=>btn.setAttribute('aria-pressed',i===active))
    dialog.showModal()
    grid.children[active].focus()
  }
  $('dismiss').onclick=()=>dialog.close()
}

export function graph(r,selected,choose){
  const graph=$('graph'),{coords,lines}=layout(r)
  graph.innerHTML='<svg viewBox="0 0 600 310" preserveAspectRatio="none" aria-hidden="true"><path d="'+lines+'"/></svg>'
  for(let i=6;i>=1;i--){
    const btn=document.createElement('button')
    btn.textContent='OP '+i
    btn.style.left=coords[i][0]/6+'%'
    btn.style.top=coords[i][1]/3.1+'%'
    const targets=r.inputs.flatMap((list,j)=>list.includes(i)?[j]:[])
    btn.title='OP '+i+' → '+(targets.join(', ')||'OUTPUT')
    btn.setAttribute('aria-pressed',selected===i-1)
    btn.onclick=()=>choose(i-1)
    graph.append(btn)
  }
}

export function contour(inputs){
  const plot=$('plot')
  plot.replaceChildren()
  plot.innerHTML='<svg viewBox="0 0 500 150" preserveAspectRatio="none" aria-hidden="true"><polygon/><polyline/></svg>'
  const handles=inputs.map((input,i)=>{
    const point=document.createElement('span')
    point.className='point'
    point.title=['Attack','Decay','Sustain','Release'][i]
    plot.append(point)
    drag(point,()=>{},e=>{
      const rect=plot.getBoundingClientRect()
      const x=500*(e.clientX-rect.left)/rect.width
      const y=150*(e.clientY-rect.top)/rect.height
      input.value=i===2?+clamp((137-y)/124).toFixed(2):
        +(60*clamp((x-[24,149,0,369][i])/105)**4).toFixed(3)
      paint()
    },()=>input.dispatchEvent(new Event('change')))
    return point
  })
  function paint(){
    const [a,d,s,r]=inputs.map(el=>+el.value)
    const y=137-124*s
    const t=v=>105*clamp(v/60)**.25
    const points=[[24+t(a),13],[149+t(d),y],[326,y],[369+t(r),137]]
    const line='8,137 '+points.join(' ')
    plot.querySelector('polyline').setAttribute('points',line)
    plot.querySelector('polygon').setAttribute('points',line)
    points.forEach(([x,y],i)=>{
      handles[i].style.left=x/5+'%'
      handles[i].style.top=y/1.5+'%'
    })
  }
  for(const input of inputs)input.addEventListener('change',paint)
  paint()
}
