import { useLayoutEffect, useRef } from 'react'
import { colors, type Light } from '../physics/spectrum'

type Projection = NonNullable<NonNullable<Light>['spectrum']>

// Cada seção do cone recebe o mesmo gradiente contínuo usado na folha.
export default function Fan({s}:{s:Projection}) {
  const ref=useRef<HTMLCanvasElement>(null)
  const {entry,left,y,width}=s
  useLayoutEffect(()=>{
    const ctx=ref.current?.getContext('2d')
    if (!ctx)return
    ctx.clearRect(0,0,700,500)
    const origin=(entry.x-left)/width * 700
    for(let row=0;row<500;row++){
      const t=.01+.99*row/500
      const a=origin*(1-t), b=a+t*700
      const gradient=ctx.createLinearGradient(a,0,b,0)
      for(const [u,color] of colors)gradient.addColorStop(u,color)
      ctx.fillStyle=gradient
      ctx.globalAlpha=.13+.16*(1-t)
      ctx.fillRect(a,row,b-a,1)
    }
  },[entry.x,left,width])
  if(y<=entry.y)return null
  return <canvas ref={ref} aria-hidden="true" className="fan" width="700" height="500"
    style={{left:left/10+'%',width:width/10+'%',top:entry.y/10+'%',height:(y-entry.y)/10+'%'}}/>
}
