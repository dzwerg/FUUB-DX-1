// Mono modulated delay followed by four parallel damped feedback combs.
export function effects(sr) {
  const ring = new Float32Array(Math.ceil(.04*sr))
  const lines = [.0297,.0371,.0411,.0437].map(seconds=>({
    data:new Float32Array(Math.round(seconds*sr)), pos:0, low:0
  }))
  let pos=0, phase=0, chorus=0, reverb=0
  function clearRoom(){
    for(const line of lines){
      line.data.fill(0)
      line.pos=line.low=0
    }
  }
  return {
    set(c,r){
      if(![c,r].every(x=>Number.isFinite(x)&&x>=0&&x<=1)) throw new RangeError('effects')
      if(!c && chorus) ring.fill(0)
      if(!r && reverb) clearRoom()
      chorus=c
      reverb=r
    },
    panic(){
      ring.fill(0)
      clearRoom()
      pos=phase=0
    },
    process(out){
      if(!chorus&&!reverb) return
      for(let i=0;i<out.length;i++){
        let x=out[i]
        if(chorus){
          const read=(pos+ring.length-sr*(.016+.004*Math.sin(phase)))%ring.length
          const a=Math.floor(read), f=read-a
          const delayed=ring[a]*(1-f)+ring[(a+1)%ring.length]*f
          ring[pos]=x
          pos=(pos+1)%ring.length
          phase=(phase+2*Math.PI*.65/sr)%(2*Math.PI)
          x+=.5*chorus*(delayed-x)
        }
        if(reverb){
          let wet=0
          for(let j=0;j<lines.length;j++){
            const l=lines[j], y=l.data[l.pos]
            l.low+=.6*(y-l.low)
            const next=.28*x+.72*l.low
            l.data[l.pos]=Math.abs(next)<1e-10?0:next
            l.pos=(l.pos+1)%l.data.length
            wet+=y*.25
          }
          x+=.65*reverb*(wet-x)
        }
        out[i]=x
      }
    }
  }
}
