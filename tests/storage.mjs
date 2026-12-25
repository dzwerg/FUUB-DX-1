import {restore} from '../studio/storage.mjs'
import {editor} from '../studio/model.mjs'
import assert from 'node:assert/strict'
const e=editor()
const state={version:1,parts:e.parts,mode:'Dual',split:62,mix:80,chorus:10,reverb:0,
  bypass:false,links:{7:'mix'}}
assert.deepEqual(restore(JSON.stringify(state)),state)
for(const patch of [{version:2},{mix:-1},{links:{4:'panic'}},{split:128},{parts:{}}])
  assert.throws(()=>restore(JSON.stringify({...state,...patch})))
assert.throws(()=>e.load({A:e.parts.B,B:{}}))
assert.equal(e.parts,state.parts)
console.log('PASS versioned performance and atomic load')
