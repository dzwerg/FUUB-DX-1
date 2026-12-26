// Topology-preserving state-variable filter. Each instance owns two integrators.
function stage() {
  const state = new Float64Array(2)
  return (x,g,k,high) => {
    const s1 = state[0], s2 = state[1]
    const band = (s1 + g * (x - s2)) / (1 + g * (g + k))
    const low = s2 + g * band
    state[0] = 2 * band - s1
    state[1] = 2 * low - s2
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
  const tuning = new Float64Array([0,l])
  return (x,octaves=0) => {
    if (h) x = hp(x,h,Math.SQRT2,true)
    if (!l) return x
    if (octaves!==tuning[0]) {
      tuning[1] = octaves===0 ? l : tune(lowPass * 2 ** Math.max(-12,Math.min(12,octaves)))
      tuning[0] = octaves
    }
    const g = tuning[1]
    const y = lp(x,g,damping,false)
    return slope===12 ? y : extra(y,g,Math.SQRT2,false)
  }
}
