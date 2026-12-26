import { createServer } from 'node:http'
import { existsSync } from 'node:fs'
import { mkdtemp, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { randomUUID } from 'node:crypto'

const chrome = process.env.CHROME || [
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome', '/usr/bin/chromium'
].find(existsSync)
if (!chrome) throw Error('Set CHROME to your Chrome or Chromium executable')

const token = '/' + randomUUID()
const pages = new Map([
  ['/tests', '<!doctype html><script type="module" src="/suite.js"></script>'],
  ['/suite.js', await readFile(new URL('suite.js', import.meta.url))],
  ['/first-sound.html', await readFile(new URL('../first-sound.html', import.meta.url))]
])
for (const name of ['index.html', 'panel.css', 'instrument.js']) {
  pages.set('/preview/' + name, await readFile(new URL('../preview/' + name, import.meta.url)))
}
const { promise, resolve, reject } = Promise.withResolvers()
const server = createServer(async (req, res) => {
  if (req.method === 'POST' && req.url === token) {
    let report = ''
    for await (const chunk of req) report += chunk
    res.end()
    resolve(report)
  } else if (pages.has(req.url)) {
    res.setHeader('Content-Type', req.url.endsWith('.js') ? 'text/javascript' : req.url.endsWith('.css') ? 'text/css' : 'text/html; charset=utf-8')
    res.end(pages.get(req.url))
  } else res.writeHead(404).end()
})
const profile = await mkdtemp(join(tmpdir(), 'fuub-browser-'))
server.listen(0, '127.0.0.1')
await once(server, 'listening')
const url = 'http://127.0.0.1:' + server.address().port
console.log('Serving', url)
const browser = spawn(chrome, ['--headless', '--no-first-run', '--disable-background-networking',
  '--user-data-dir=' + profile, url + '/tests#' + token], { windowsHide: true })
browser.on('error', reject)
browser.on('exit', code => reject(Error('Browser exited early: ' + (code ?? browser.signalCode) + "\n" + diagnostics)))
let diagnostics = ''
browser.stderr.on('data', chunk => diagnostics = (diagnostics + chunk).slice(-2000))
const timeout = setTimeout(() => reject(Error('Browser timed out. ' + diagnostics)), 30000)
try {
  const { results, version } = JSON.parse(await promise)
  console.log(version)
  for (const { name, error, detail } of results) {
    console.log(error ? 'FAIL' : 'PASS', name, error || detail || '')
    if (error) process.exitCode = 1
  }
  if (!results.length) throw Error('Missing test results')
} finally {
  clearTimeout(timeout)
  server.close()
  if (browser.pid && browser.exitCode === null && browser.signalCode === null) {
    const exit = once(browser, 'exit')
    browser.kill()
    await exit
  }
  await rm(profile, { recursive: true, force: true, maxRetries: 8, retryDelay: 200 })
}
