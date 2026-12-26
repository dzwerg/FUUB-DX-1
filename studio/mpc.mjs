import {instrument} from '../engine/instrument.mjs'
import {effects} from '../engine/effects.mjs'
import {pcm,wavHeader} from './wav.mjs'

const rate=44100
const text=new TextEncoder()

// Each sample covers at most one semitone in either direction. Never
// transpose a note from one side of a split into the other.
export function zones({mode,split}){
  const result=[]
  for(let low=0;low<128;){
    const limit=mode==='Split' && low<split?split-1:127
    const high=Math.min(limit,low+(low===0?1:2))
    result.push({low,high,root:Math.floor((low+high)/2)})
    low=high+1
  }
  return result
}

export function sample(patch,root){
  const {parts:{A,B},mode,split,mix,chorus,reverb,bypass}=patch
  const synth=instrument(A,B,rate), fx=effects(rate)
  synth.configure(mode,split)
  synth.blend(mix/100)
  if(!bypass) fx.set(chorus/100,reverb/100)
  const id=synth.on(root,127)
  const data=new Float32Array(rate*6)
  const held=data.subarray(0,rate*4)
  synth.render(held)
  synth.off(id)
  synth.render(data.subarray(held.length))
  fx.process(data)
  for(let i=0;i<data.length;i++){
    const fade=Math.min(1,(data.length-1-i)/2205)
    data[i]=.45*Math.tanh(3*data[i])*fade
  }
  return data
}

function program(name,groups){
  // XPM stores MIDI bounds zero-based but Layer/RootNote one-based.
  return `<?xml version="1.0" encoding="UTF-8"?>
<MPCVObject>
<Version><File_Version>2.1</File_Version><Application>MPC-V</Application><Application_Version>2.1.0.23</Application_Version><Platform>Windows</Platform></Version>
<Program type="Keygroup">
<ProgramName>${name}</ProgramName>
<Volume>0.707946</Volume><Pan>0.500000</Pan>
<Instruments>
${groups.map(({low,high,root,file},i)=>`<Instrument number="${i+1}">
<Volume>0.707946</Volume><Pan>0.500000</Pan><Polyphony>0</Polyphony>
<LowNote>${low}</LowNote><HighNote>${high}</HighNote>
<OneShot>False</OneShot><ZonePlay>1</ZonePlay><IgnoreBaseNote>False</IgnoreBaseNote>
<Cutoff>1</Cutoff><VolumeDecayType>True</VolumeDecayType>
<VolumeAttack>0</VolumeAttack><VolumeSustain>1</VolumeSustain><VolumeRelease>0.25</VolumeRelease>
<VelocitySensitivity>1</VelocitySensitivity>
<Layers><Layer number="1">
<Active>True</Active><Volume>1</Volume><Pan>0.5</Pan>
<Pitch>0</Pitch><TuneCoarse>0</TuneCoarse><TuneFine>0</TuneFine>
<VelStart>1</VelStart><VelEnd>127</VelEnd>
<SampleStart>0</SampleStart><SampleEnd>0</SampleEnd><Loop>False</Loop>
<RootNote>${root+1}</RootNote><KeyTrack>True</KeyTrack>
<SampleName>${file}</SampleName><SampleFile></SampleFile>
<SliceIndex>129</SliceIndex><SliceStart>0</SliceStart><SliceEnd>${rate*6}</SliceEnd><SliceLoop>0</SliceLoop>
</Layer></Layers></Instrument>`).join('\n')}
</Instruments>
<KeygroupMasterTranspose>0.5</KeygroupMasterTranspose>
<KeygroupNumKeygroups>${groups.length}</KeygroupNumKeygroups>
</Program></MPCVObject>\n`
}

// ZIP, stored entries. Only generated ASCII paths and bounded PCM sizes.
const table=Uint32Array.from({length:256},(_,c)=>{
  for(let i=0;i<8;i++) c=(c>>>1)^((c&1)?0xedb88320:0)
  return c
})
function archive(){
  const files=[],directory=[]
  let position=0,size=0
  return {
    add(path,...chunks){
      const filename=text.encode(path)
      let crc=-1,length=0
      for(const chunk of chunks){
        for(const byte of chunk) crc=(crc>>>8)^table[(crc^byte)&255]
        length+=chunk.length
      }
      const local=new DataView(new ArrayBuffer(30))
      local.setUint32(0,0x04034b50,true)
      local.setUint16(4,20,true)
      local.setUint16(12,33,true)
      local.setUint32(14,~crc,true)
      local.setUint32(18,length,true)
      local.setUint32(22,length,true)
      local.setUint16(26,filename.length,true)
      const entry=new DataView(new ArrayBuffer(46))
      entry.setUint32(0,0x02014b50,true)
      entry.setUint16(4,20,true)
      new Uint8Array(entry.buffer,6,26).set(new Uint8Array(local.buffer,4))
      entry.setUint32(42,position,true)
      files.push(new Blob([local,filename,...chunks]))
      directory.push(entry,filename)
      position+=30+filename.length+length
      size+=46+filename.length
    },
    async flush(writer){
      if(writer)await writer.write(new Blob(files.splice(0)))
    },
    finish(){
      const end=new DataView(new ArrayBuffer(22))
      end.setUint32(0,0x06054b50,true)
      end.setUint16(8,directory.length/2,true)
      end.setUint16(10,directory.length/2,true)
      end.setUint32(12,size,true)
      end.setUint32(16,position,true)
      return new Blob([...files,...directory,end],{type:'application/zip'})
    }
  }
}

function appendSound(zip,patch,name,prefix,report){
  const groups=zones(patch)
  let peak=0
  for(const [index,group] of groups.entries()){
    report({progress:`${prefix}Sampling ${index+1}/${groups.length}`})
    group.file=name+'-'+String(group.root).padStart(3,'0')
    group.data=sample(patch,group.root)
    for(const x of group.data) peak=Math.max(peak,Math.abs(x))
  }
  if(!Number.isFinite(peak)||peak<1/65536) throw Error('No audible samples · '+name)
  // One common gain preserves the relative levels of split parts and keys.
  const gain=Math.min(32,.35/peak)
  for(const group of groups){
    const bytes=pcm(group.data,gain)
    group.data=null
    zip.add(name+'/'+group.file+'.wav',wavHeader(rate,bytes.length),bytes)
  }
  zip.add(name+'/'+name+'.xpm',text.encode(program(name,groups)))
}

export async function exportMPC({items,handle},progress=postMessage){
  const name='FYUB-'+Date.now().toString(36).toUpperCase()
  const zip=archive(), writer=await handle?.createWritable()
  try{
    for(const [i,item] of items.entries()){
      appendSound(zip,item.state,item.name||name,items.length===1?'':(i+1)+'/'+items.length+' · ',progress)
      await zip.flush(writer)
    }
    const blob=zip.finish()
    if(!writer)return {name,zip:blob}
    await writer.write(blob)
    await writer.close()
    return {name}
  }catch(e){
    await writer?.abort()
    throw e
  }
}
if(typeof self!=='undefined' && typeof document==='undefined'){
  self.onmessage=({data})=>exportMPC(data).then(result=>postMessage(result),
    e=>postMessage({error:e.message}))
}
