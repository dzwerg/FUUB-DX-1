const results = []
const check = (condition, message) => { if (!condition) throw Error(message) }
const rate = 48000
const rms = samples => Math.sqrt(samples.reduce((sum, s) => sum + s * s, 0) / samples.length)

let preview = false
async function test(name, run, autoStart = true) {
  const frame = document.createElement('iframe')
  const result = { name: (preview ? 'Preview ' : 'Baseline ') + name }
  results.push(result)
  try {
    const loaded = new Promise(resolve => frame.onload = resolve)
    frame.src = preview ? '/preview/index.html' : '/first-sound.html'
    document.body.append(frame)
    await loaded
    const w = frame.contentWindow
    const errors = []
    w.addEventListener('error', e => errors.push(e.message))
    const $ = id => w.document.getElementById(id)
    const keys = [...$('keys').children]
    check(keys.length === 8, 'Expected eight keys')
    const audio = new OfflineAudioContext(1, rate / 2, rate)
    // Keep the real Web Audio nodes and automation, replace only the device clock.
    const device = {
      state: 'suspended', destination: audio.destination,
      createGain: () => audio.createGain(),
      createOscillator: () => audio.createOscillator(),
      get currentTime() { return audio.currentTime },
      async resume() { this.state = 'running' }
    }
    w.AudioContext = function () { return device }
    if (preview && autoStart) {
      await $('start').onclick()
      check(!keys[0].disabled, 'Start failed')
    }
    const key = (type, key, props) => w.dispatchEvent(new KeyboardEvent(type, {
      key, code: 'Key' + key.toUpperCase(), ...props
    }))
    const controls = {
      w, $, keys, audio, device, frame,
      pointer(type, id, target = w) {
        target.dispatchEvent(new PointerEvent(type, { pointerId: id, pointerType: 'touch', bubbles: true }))
      },
      down: (k, props) => key('keydown', k, props),
      up: k => key('keyup', k),
      lit: () => keys.filter(el => el.classList.contains('down')).map(el => el.textContent).join(''),
      slider(id, value) {
        $(id).value = value
        $(id).dispatchEvent(new Event('input'))
      },
      async render() {
        const samples = (await audio.startRendering()).getChannelData(0)
        check(samples.every(Number.isFinite), 'Non-finite samples')
        return samples
      }
    }
    result.detail = await run(controls)
    check(!errors.length, errors.join(', '))
  } catch (e) {
    result.error = String(e.stack || e)
  } finally {
    frame.remove()
  }
}

async function release(t, stop) {
  t.down('a')
  check(t.lit() === 'A', 'Note did not start')
  const suspended = t.audio.suspend(.18)
  const rendering = t.render()
  await suspended
  stop()
  const clear = t.lit() === ''
  await t.audio.resume()
  const samples = await rendering
  check(clear, 'Key still lit')
  check(rms(samples.slice(4800, 8000)) > .001, 'Missing attack')
  check(samples.slice(16000).every(s => s === 0), 'Stuck sound after release')
}

async function common() {
  await test('Note release', t => release(t, () => t.up('a')))
  await test('Window blur', t => release(t, () => t.w.dispatchEvent(new Event('blur'))))
  await test('Panic button', t => release(t, () => t.$('panic').click()))
  await test('Escape', t => release(t, () => t.down('Escape')))
  await test('Oldest of eight stolen, late release leaves replacement held', t => {
    for (const k of 'asdfghjk') t.down(k)
    check(t.lit() === 'ASDFGHJK', 'Chord missing')
    t.down('d', { code: 'SecondD' })
    check(t.lit() === 'SDFGHJK', 'Oldest still held')
    t.up('a')
    t.up('d')
    check(t.lit() === 'SDFGHJK', 'Replacement released early')
    t.$('panic').click()
    check(!t.lit(), 'Panic left notes on')
  })

  const layers = []
  for (const [label, mix] of [['Glass', 0], ['Brass', 100], ['Blend', 50]]) {
    await test(label, async t => {
      t.slider('mix', mix)
      t.down('a')
      const samples = (await t.render()).slice(9600)
      const level = rms(samples)
      check(level > .001, 'Silent layer')
      layers.push(samples)
      if (mix === 50) {
        const [a, b] = layers
        check(rms(a.map((x, i) => x - b[i])) > .005, 'Identical layers')
        check(rms(samples.map((x, i) => x - (a[i] + b[i]) / 2)) < .00001, 'Wrong blend')
      }
      return 'RMS ' + level.toFixed(5)
    })
  }
}

await common()
preview = true
await common()

await test('Start rejected then retried', async t => {
  const start = t.$('start')
  t.down('a')
  check(!t.lit(), 'Started without permission')
  const resume = t.device.resume
  t.device.resume = async () => { throw Error('Denied') }
  await start.onclick()
  check(!start.disabled && start.textContent === 'Retry audio', 'No retry')
  t.device.resume = resume
  await start.onclick()
  t.down('a')
  check(t.lit() === 'A', 'Retry failed')
}, false)

await test('Context interrupted and recovered', async t => {
  t.down('d')
  t.device.state = 'interrupted'
  t.device.onstatechange()
  check(!t.lit() && !t.$('start').disabled, 'Interrupted note held')
  await t.$('start').onclick()
  t.down('d')
  check(t.lit() === 'D', 'Restart failed')
})

await test('Page hidden', t => release(t, () => {
  Object.defineProperty(t.w.document, 'hidden', { value: true })
  t.w.document.dispatchEvent(new Event('visibilitychange'))
}))
await test('Page navigation', t => release(t, () => t.w.dispatchEvent(new Event('pagehide'))))
await test('Two fingers, shared key, cancellation and lost capture', t => {
  t.down('a')
  t.pointer('pointerdown', 1, t.keys[0])
  t.pointer('pointerdown', 2, t.keys[4])
  t.up('a')
  check(t.lit() === 'AG', 'Missing touch')
  t.pointer('pointercancel', 1)
  check(t.lit() === 'G', 'Wrong cancellation')
  t.pointer('lostpointercapture', 2, t.keys[4])
  check(!t.lit(), 'Stuck capture')
  t.pointer('pointerdown', 3, t.keys[1])
  t.pointer('pointerup', 3, t.w.document.body)
  check(!t.lit(), 'Outside release ignored')
})
await test('Shortcut, repeat and missing physical key code', t => {
  t.down('a', { ctrlKey: true })
  t.down('s', { repeat: true })
  check(!t.lit(), 'Unexpected note')
  t.down('g', { code: '' })
  check(t.lit() === 'G', 'No fallback')
  t.w.dispatchEvent(new KeyboardEvent('keyup', { key: 'G' }))
  check(!t.lit(), 'Fallback release failed')
})
await test('Eight held notes at maximum depth', async t => {
  t.slider('a', 6)
  t.slider('b', 6)
  for (const k of 'asdfghjk') t.down(k)
  const peak = Math.max(...(await t.render()).map(Math.abs))
  check(peak > .01 && peak <= .521, 'Unexpected peak ' + peak)
  return 'peak ' + peak.toFixed(5)
})
await test('Phone, tablet and desktop width', t => {
  for (const width of [320, 390, 668, 768, 1024, 1440]) {
    t.frame.width = width
    t.frame.height = 900
    check(t.w.document.documentElement.scrollWidth <= width, 'Overflow at ' + width)
    for (const label of t.w.document.querySelectorAll('label')) {
      check(label.scrollWidth <= label.clientWidth, 'Label overflow at ' + width)
    }
  }
})
// Compare the same note with and without a mid-render control move.
for (const [control, mix, value] of [['mix', 0, 100], ['a', 0, 5], ['b', 100, 5]]) {
  let reference
  for (const change of [false, true]) {
    await test('Held C4 - ' + control + (change ? ' moved' : ' reference'), async t => {
      t.slider('mix', mix)
      t.down('a')
      const at = t.audio.suspend(.2)
      const rendering = t.render()
      await at
      if (change) t.slider(control, value)
      await t.audio.resume()
      const samples = await rendering
      if (!change) {
        reference = samples
        return
      }
      const diff = samples.map((x, i) => x - reference[i])
      check(rms(diff.slice(0, 9000)) < .00001, 'Different attack')
      check(rms(diff.slice(16000)) > .005, 'No change while held')
    })
  }
}
await fetch(location.hash.slice(1), {
  method: 'POST', body: JSON.stringify({ results, version: navigator.userAgent })
})
