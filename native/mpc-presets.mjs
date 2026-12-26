import {factory} from '../studio/factory.mjs'
import {desktopValues} from '../studio/desktop.mjs'
import {mkdirSync,writeFileSync} from 'node:fs'
const root=process.argv[2]+'/presets'
mkdirSync(root,{recursive:true})
const presets=factory.map(({name,category,number,state})=>{
  const [mix,,split,...rest]=desktopValues(state)
  const values={mix:Math.round(mix*100),mode:state.mode,split}
  rest.forEach((v,i)=>{values['fuub'+(i+4)]=v})
  return {number,name,folder:category.replace(' / ',' '),values}
})
writeFileSync(root+'/presets.json',JSON.stringify({presets}))
