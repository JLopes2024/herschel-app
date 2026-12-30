import { useEffect, useRef } from 'react'

export default function Dust() {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    const grains = Array.from({length:42}, () => [Math.random(), Math.random(), Math.random()])
    let id = 0, last = 0
    function draw(time: number) {
      if (!ctx) return
      if (time-last>45) {
        last=time
        ctx.clearRect(0,0,600,420)
        for (const [x,y,z] of grains) {
          const dy = (y*420 + time*(.003+.004*z))%420
          const dx = 300+(x-.5)*(160+dy*.6)+10*Math.sin(time*.0007+12*z)
          ctx.fillStyle = `rgba(255,246,211,${(.14+.56*z)*Math.sin(Math.PI*dy/420)})`
          ctx.beginPath()
          ctx.arc(dx,dy,.55+z,0,Math.PI*2)
          ctx.fill()
        }
      }
      id=requestAnimationFrame(draw)
    }
    function restart() {
      cancelAnimationFrame(id)
      ctx?.clearRect(0,0,600,420)
      if (!reduced.matches && !document.hidden) id=requestAnimationFrame(draw)
    }
    restart()
    reduced.addEventListener('change',restart)
    document.addEventListener('visibilitychange',restart)
    return () => {
      cancelAnimationFrame(id)
      reduced.removeEventListener('change',restart)
      document.removeEventListener('visibilitychange',restart)
    }
  },[])
  return <canvas className="dust" ref={ref} width="600" height="420" aria-hidden="true"/>
}
