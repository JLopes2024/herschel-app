import { useLayoutEffect, useRef } from 'react'
import { colors, type Light } from '../physics/spectrum'

type Projection = NonNullable<NonNullable<Light>['spectrum']>

// Um gradiente angular por posição do prisma, em vez de um por linha.
export default function Fan({s}:{s:Projection}) {
  const ref=useRef<HTMLCanvasElement>(null)
  const {entry,left,y,width}=s
  const origin=(entry.x-left)/width
  useLayoutEffect(()=>{
    const canvas=ref.current
    const ctx=canvas?.getContext('2d')
    if (!canvas || !ctx) return
    const w=canvas.width, h=canvas.height, x=origin*w
    ctx.clearRect(0,0,w,h)
    const angular=typeof ctx.createConicGradient==='function'
    const gradient=angular ? ctx.createConicGradient(0,x,0) : ctx.createLinearGradient(0,0,w,0)
    for(const [u,color] of colors){
      const angle=Math.atan2(h,u*w-x)/(2*Math.PI)
      gradient.addColorStop(angular ? angle : u,color)
    }
    ctx.fillStyle=gradient
    ctx.globalAlpha=.22
    ctx.beginPath()
    ctx.moveTo(x,0)
    ctx.lineTo(0,h)
    ctx.lineTo(w,h)
    ctx.fill()
  },[origin])
  if(y<=entry.y)return null
  return <canvas ref={ref} aria-hidden="true" className="fan" width="350" height="250"
    style={{left:left/10+'%',width:width/10+'%',top:entry.y/10+'%',height:(y-entry.y)/10+'%'}}/>
}
