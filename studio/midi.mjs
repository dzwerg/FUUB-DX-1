// Port and channel are part of note identity. Match repeated notes FIFO.
export function midiInput(send,control){
  let serial=0
  const queues=new Map()
  return {
    clear(){queues.clear()},
    receive(port,[status,key,value]){
      const channel=status&15, type=status>>4
      const token=JSON.stringify([port,channel,key])
      const queue=queues.get(token)??[]
      if(type===9 && value){
        const id='midi'+serial++
        queue.push(id)
        queues.set(token,queue)
        send('on',id,key,value)
      }else if(type===8 || type===9){
        if(queue.length) send('off',queue.shift())
        if(!queue.length) queues.delete(token)
      }else if(type===10){
        for(const id of queue) send('pressure',id,value)
      }else if(type===14){
        send('bend',((value<<7)+key-8192)/4096)
      }else if(type===11){
        if(key===64) send('sustain',value>=64)
        else if(key===120 || key===123){
          queues.clear()
          send('panic')
        }else control(key,value)
      }
    }
  }
}
