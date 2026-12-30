'use strict'

const $ = id => document.getElementById(id)
const letters = 'asdfghjk'
const notes = [60, 62, 64, 65, 67, 69, 71, 72]
const ratios = {
  a: [[1, 2.01], [2, 3.51], [3, 5.02]],
  b: [[1, 1], [1.003, 2], [2, 1]]
}
const voices = new Map()
const keys = []
let context, master, ready = false, starting = false

function showAudio(running, message) {
  ready = running
  $('start').disabled = running || starting
  $('start').textContent = running ? 'Audio on' : starting ? 'Starting…' : 'Retry audio'
  $('status').textContent = message
  for (const key of keys) key.disabled = !running
}

function stateChanged() {
  if (starting) return
  if (context.state !== 'running') {
    panic()
    showAudio(false, 'Audio paused')
  } else {
    showAudio(true, 'Ready to play')
  }
}

$('start').onclick = async () => {
  starting = true
  showAudio(false, 'Connecting…')
  let timer
  try {
    if (!context || context.state === 'closed') {
      context = new AudioContext()
      master = context.createGain()
      master.gain.value = .065
      master.connect(context.destination)
      context.onstatechange = stateChanged
    }
    await Promise.race([
      context.resume(),
      new Promise((_, reject) => { timer = setTimeout(reject, 4000) })
    ])
    starting = false
    stateChanged()
  } catch {
    starting = false
    showAudio(false, 'Check audio access and try again')
  } finally {
    clearTimeout(timer)
  }
}

function smooth(param, value) {
  param.setTargetAtTime(value, context.currentTime, .012)
}

function update() {
  const mix = $('mix').value / 100
  for (const id of ['a', 'b', 'mix']) {
    $(id).previousElementSibling.value = $(id).value + (id === 'mix' ? '%' : '')
  }
  for (const voice of voices.values()) {
    for (const part of voice.parts) {
      smooth(part.output.gain, part.id === 'a' ? 1 - mix : mix)
      for (const pair of part.pairs) smooth(pair.depth.gain, pair.scale * $(part.id).value)
    }
  }
}

function layer(id, frequency, voice) {
  const output = context.createGain()
  output.gain.value = 0
  output.connect(voice.amp)
  const pairs = ratios[id].map(([c, m], i) => {
    const carrier = context.createOscillator()
    const modulator = context.createOscillator()
    const depth = context.createGain()
    const level = context.createGain()
    carrier.frequency.value = frequency * c
    modulator.frequency.value = frequency * m
    level.gain.value = [.6, .25, .15][i]
    depth.gain.value = 0
    modulator.connect(depth).connect(carrier.frequency)
    carrier.connect(level).connect(output)
    voice.oscs.push(modulator, carrier)
    return { depth, scale: frequency * m / (i + 1) }
  })
  return { id, output, pairs }
}

function display(key) {
  const held = [...voices.values()].some(v => v.key === key)
  keys[key].classList.toggle('down', held)
  keys[key].setAttribute('aria-pressed', String(held))
  $('count').textContent = voices.size + ' / 8 notes'
}

function off(id) {
  const voice = voices.get(id)
  if (!voice) return
  voices.delete(id)
  display(voice.key)
  smooth(voice.amp.gain, 0)
  for (const osc of voice.oscs) osc.stop(context.currentTime + .12)
}

function on(id, key) {
  if (!ready || context.state !== 'running' || voices.has(id)) return
  if (voices.size >= 8) off(voices.keys().next().value)
  const frequency = 440 * 2 ** ((notes[key] - 69) / 12)
  const voice = { key, amp: context.createGain(), oscs: [] }
  voice.amp.gain.value = 0
  voice.amp.connect(master)
  voice.parts = ['a', 'b'].map(part => layer(part, frequency, voice))
  voices.set(id, voice)
  update()
  for (const osc of voice.oscs) osc.start()
  smooth(voice.amp.gain, 1)
  display(key)
}

function panic() {
  for (const id of voices.keys()) off(id)
}

for (const [i, letter] of [...letters].entries()) {
  const el = document.createElement('button')
  el.disabled = true
  el.textContent = letter.toUpperCase()
  el.dataset.note = 'CDEFGABC'[i] + (i === 7 ? '5' : '4')
  el.setAttribute('aria-label', el.dataset.note + ' (' + letter.toUpperCase() + ')')
  el.setAttribute('aria-pressed', 'false')
  keys.push(el)
  $('keys').append(el)
  el.onpointerdown = e => {
    if (e.button !== 0) return
    // Document-level release below also covers browsers that reject capture.
    try { el.setPointerCapture(e.pointerId) } catch {}
    on(e.pointerId, i)
  }
  el.onlostpointercapture = e => off(e.pointerId)
  el.oncontextmenu = e => e.preventDefault()
  el.onkeydown = e => {
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault()
      if (!e.repeat) on(e.code || e.key, i)
    }
  }
}

for (const id of ['a', 'b', 'mix']) $(id).oninput = update
for (const event of ['pointerup', 'pointercancel']) {
  window.addEventListener(event, e => off(e.pointerId), true)
}
$('panic').onclick = panic
window.onblur = window.onpagehide = panic
document.onvisibilitychange = () => { if (document.hidden) panic() }
window.onkeydown = e => {
  if (e.key === 'Escape') panic()
  if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || e.isComposing) return
  const i = letters.indexOf(e.key.toLowerCase())
  if (i >= 0) on(e.code || letters[i], i)
}
window.onkeyup = e => off(e.code || e.key.toLowerCase())
