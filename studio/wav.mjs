// Mono PCM16. Keep the live chunks separate so Stop only adds a header.
export function pcm(samples,gain=1){
  const bytes=new Uint8Array(samples.length*2)
  const view=new DataView(bytes.buffer)
  for(let i=0;i<samples.length;i++){
    const value=Math.round(samples[i]*gain*32768)
    view.setInt16(i*2,Math.max(-32768,Math.min(32767,value)),true)
  }
  return bytes
}
export function wavHeader(rate,length){
  const data=new Uint8Array(44), view=new DataView(data.buffer)
  const text=new TextEncoder()
  data.set(text.encode('RIFF'))
  data.set(text.encode('WAVEfmt '),8)
  data.set(text.encode('data'),36)
  for(const [offset,value] of [[4,length+36],[16,16],[24,rate],[28,rate*2],[40,length]])
    view.setUint32(offset,value,true)
  for(const [offset,value] of [[20,1],[22,1],[32,2],[34,16]]) view.setUint16(offset,value,true)
  return data
}
