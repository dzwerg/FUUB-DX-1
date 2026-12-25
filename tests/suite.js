const results = []
const check = (condition, message) => { if (!condition) throw Error(message) }
const rate = 48000
const rms = samples => Math.sqrt(samples.reduce((sum, s) => sum + s * s, 0) / samples.length)

async function test(name, run) {
  const frame = document.createElement('iframe')
  const result = { name }
  results.push(result)
  try {
    const loaded = new Promise(resolve => frame.onload = resolve)
    frame.src = '/first-sound.html'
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
    w.AudioContext = function () {
      audio.resume = async () => {}
      return audio
    }
    const key = (type, key, props) => w.dispatchEvent(new KeyboardEvent(type, {
      key, code: 'Key' + key.toUpperCase(), ...props
    }))
    const controls = {
      w, $, keys, audio,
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
  await OfflineAudioContext.prototype.resume.call(t.audio)
  const samples = await rendering
  check(clear, 'Key still lit')
  check(rms(samples.slice(4800, 8000)) > .001, 'Missing attack')
  check(samples.slice(16000).every(s => s === 0), 'Stuck sound after release')
}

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
await fetch(location.hash.slice(1), {
  method: 'POST', body: JSON.stringify({ results, version: navigator.userAgent })
})
