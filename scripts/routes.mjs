import {route} from '../engine/routes.mjs'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'

// Optional external reference. Only topology is compared.
const rows = process.argv[2] && [...readFileSync(process.argv[2],'utf8')
  .matchAll(/\{ \{ (0x.*?) \}/g)]
if (rows) assert.equal(rows.length,32)
console.log('# Operator signal paths\n\nArrows run from modulator to destination. Dotted lines carry one sample of feedback. See ENGINE.md for verification.')
for (let n=1;n<=32;n++) {
  const {inputs,carriers,from,to} = route(n)
  if (rows) {
    const buses = [[],[],[]]
    const codes = rows[n-1][1].split(', ').map(Number)
    assert.equal(codes.length,6)
    for (let i=6;i>=1;i--) {
      const flags = codes[6-i]
      const src = (flags >> 4) & 3
      const dst = flags & 3
      assert.deepEqual([...inputs[i]].sort(),src ? [...buses[src]].sort() : [])
      assert.equal(Boolean(flags & 64),to===i)
      assert.equal(Boolean(flags & 128),from===i)
      if (!(flags & 4)) buses[dst] = []
      buses[dst].push(i)
    }
    assert.deepEqual(buses[0].sort(),carriers)
  }
  console.log('\n## Algorithm',n,'\n\n```mermaid\nflowchart TD')
  for (let i=6;i>=1;i--)
    for (const src of inputs[i]) console.log('  OP'+src+' --> OP'+i)
  for (const c of carriers) console.log('  OP'+c+' --> Mix')
  console.log('  OP'+from+' -.-> OP'+to+'\n```')
}
