import {useEffect,useRef,useState} from 'react'
import breeze from '../assets/brisa.mp3'

function room(){
  const ctx=new AudioContext()
  const audio=new Audio(breeze)
  audio.loop=true
  const volume=ctx.createGain()
  const wall=ctx.createBiquadFilter()
  ctx.createMediaElementSource(audio).connect(wall).connect(volume).connect(ctx.destination)
  const noise=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate)
  const channel=noise.getChannelData(0)
  for(let i=0;i<channel.length;i++) channel[i]=Math.random()*2-1
  const surface=(open:boolean)=>{
    wall.frequency.setTargetAtTime(open?11500:490,ctx.currentTime,.16)
    volume.gain.setTargetAtTime(open?.36:.065,ctx.currentTime,.17)
  }
  function effect(freq:number,duration:number,level:number,q:number,delay=0){
    const t=ctx.currentTime+delay
    const src=ctx.createBufferSource()
    src.buffer=noise
    const filter=ctx.createBiquadFilter()
    filter.type='bandpass'
    filter.Q.value=q
    filter.frequency.setValueAtTime(freq,t)
    filter.frequency.exponentialRampToValueAtTime(freq*.74,t+duration)
    const gain=ctx.createGain()
    gain.gain.setValueAtTime(0,t)
    gain.gain.linearRampToValueAtTime(level,t+.009)
    gain.gain.exponentialRampToValueAtTime(.0001,t+duration)
    src.connect(filter).connect(gain).connect(ctx.destination)
    src.start(t,Math.random()*.08,duration)
  }
  let last=-1
  return {
    async start(open:boolean){volume.gain.value=0;surface(open);await Promise.all([ctx.resume(),audio.play()])},
    close(){audio.pause(); void ctx.close()},
    hinge(open:boolean){
      surface(open)
      effect(open?920:690,.75,.42,28)
      effect(215,.27,.55,2,open?0:.49)
    },
    touch(glass:boolean,move:boolean){
      if(move && ctx.currentTime-last<.105)return
      last=ctx.currentTime
      if(move) effect(glass?1500:760,.16,.053,1.2)
      else {effect(270,.14,.4,2);effect(glass?3400:1840,.13,.25,15)}
    }
  }
}

export function useSound(open:boolean){
  const audio=useRef<ReturnType<typeof room>>(undefined)
  const [enabled,setEnabled]=useState(false)
  useEffect(()=>()=>audio.current?.close(),[])
  async function toggle(){
    if(audio.current){audio.current.close(); audio.current=undefined;setEnabled(false);return}
    try{
      const sound=room()
      audio.current=sound
      await sound.start(open)
      if(audio.current===sound)setEnabled(true)
    }catch{audio.current?.close();audio.current=undefined;setEnabled(false)}
  }
  return {audio,enabled,toggle}
}
