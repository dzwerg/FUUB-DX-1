// Topology-preserving state-variable filter. Each instance owns two integrators.
function stage() {
  let s1 = 0, s2 = 0
  return (x,g,k,high) => {
    const band = (s1 + g * (x - s2)) / (1 + g * (g + k))
    const low = s2 + g * band
    s1 = 2 * band - s1
    s2 = 2 * low - s2
    return high ? x - k * band - low : low
  }
}

export function filter(sampleRate, {highPass=0,lowPass=0,slope=12,resonance=0}={}) {
  if (!Number.isFinite(sampleRate) || sampleRate<8000 ||
      ![highPass,lowPass].every(x=>Number.isFinite(x) && x>=0 && x<=20000) ||
      ![12,24].includes(slope) || !Number.isFinite(resonance) ||
      resonance<0 || resonance>1) throw new RangeError('filter settings')
  const hp = stage(), lp = stage(), extra = stage()
  const tune = hz => Math.tan(Math.PI * Math.min(.45,hz/sampleRate))
  const h = tune(highPass), l = tune(lowPass)
  const damping = Math.SQRT2 * (1 - .9 * resonance)
  return (x,octaves=0) => {
    if (h) x = hp(x,h,Math.SQRT2,true)
    if (!l) return x
    const g = octaves===0 ? l : tune(lowPass * 2 ** Math.max(-12,Math.min(12,octaves)))
    const y = lp(x,g,damping,false)
    return slope===12 ? y : extra(y,g,Math.SQRT2,false)
  }
}
