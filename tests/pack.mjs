import {exportMPC} from '../studio/mpc.mjs'
import {factory} from '../studio/factory.mjs'
import assert from 'node:assert/strict'
import {open} from 'node:fs/promises'
const count=process.argv.includes('--full')?128:2
const file=await open(process.argv[2],'wx')
let writes=0
const handle={createWritable:async()=>({
  async write(blob){await file.writeFile(blob.stream());writes++},
  async close(){await file.close()},
  async abort(){await file.close()}
})}
const items=factory.slice(0,count).map(x=>({name:'FYUB-'+x.number,state:x.state}))
await exportMPC({items,handle},()=>{})
assert.equal(writes,count+1)
console.log('PASS streamed',count,'factory sounds')
