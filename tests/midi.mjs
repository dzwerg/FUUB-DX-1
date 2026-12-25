import {midiInput} from '../studio/midi.mjs'
import assert from 'node:assert/strict'
const events=[]
const input=midiInput((...args)=>events.push(args),(...args)=>events.push(['cc',...args]))
for(const packet of [[144,60,78],[144,60,100],[160,60,12],[144,60,0],[128,60,10],
  [176,64,127],[224,0,64],[176,12,100],[176,123,0]]) input.receive('p',packet)
assert.deepEqual(events,[['on','midi0',60,78],['on','midi1',60,100],
  ['pressure','midi0',12],['pressure','midi1',12],['off','midi0'],['off','midi1'],
  ['sustain',true],['bend',0],['cc',12,100],['panic']])
console.log('PASS MIDI note identity, pressure, pedal, bend, CC and Panic')
