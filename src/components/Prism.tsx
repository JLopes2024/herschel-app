import { perspective } from '../physics/spectrum'
import { experiment } from '../config/experiment'
import { useDraggable, type Point } from '../hooks/useDraggable'
import '../styles/prism.css'

type Props = { scale: Point; position: Point; onMove: (point: Point) => void }

export default function Prism({ scale, position, onMove }: Props) {
  const { x, y } = position
  const k = perspective(y)
  const events = useDraggable(position, experiment.prism.bounds, onMove)

  return (
    <g className="prism" transform={`translate(${x} ${y})`} tabIndex={0}
      role="group" aria-roledescription="instrumento"
      aria-label={`Prisma de vidro. Posição horizontal ${Math.round(x / 10)}%, vertical ${Math.round(y / 10)}%`}
      {...events}>
      <defs>
        <linearGradient id="glass-side" x2="1" y2=".5">
          <stop stopColor="#e5fcff" stopOpacity=".84" />
          <stop offset=".16" stopColor="#aabbb9" stopOpacity=".53" />
          <stop offset=".58" stopColor="#243336" stopOpacity=".54" />
          <stop offset=".86" stopColor="#e3ece4" stopOpacity=".48" />
          <stop offset="1" stopColor="white" stopOpacity=".95" />
        </linearGradient>
        <linearGradient id="glass-front" x1=".15" y1="0" x2=".48" y2="1">
          <stop stopColor="#efffff" stopOpacity=".88" />
          <stop offset=".48" stopColor="#c3e8f0" stopOpacity=".19" />
          <stop offset=".8" stopColor="#453528" stopOpacity=".38" />
          <stop offset=".95" stopColor="#bce6ee" stopOpacity=".83" />
          <stop offset="1" stopColor="#fff" stopOpacity=".36" />
        </linearGradient>
      </defs>
      <rect className="hit" x="-100" y="-100" width="200" height="200" fill="transparent" />
      <g transform={`scale(${scale.x*k} ${scale.y*k})`} aria-hidden="true" pointerEvents="none">
        <ellipse className="contact" cx={(x-500)*.045} cy="54" rx="88" ry="17" fill="#110904" />
        <path className="caustic" d="M-89 66 Q-22 75 33 68 L84 40 Q28 84 -63 78Z" fill="#fff7bc"/>
        <g strokeLinejoin="round" stroke="#f3f8ec" strokeWidth="1.45">
          <path d="M-92 64 L-32 -44 L28 -75 L-32 33Z" fill="#a4d0dd" fillOpacity=".36"/>
          <path d="M-32 33 L28 -75 L92 32Z" fill="url(#glass-front)" opacity=".65"/>
          <path d="M-92 64 L-32 33 L92 32 L32 64Z" fill="#b6d6da" fillOpacity=".38"/>
          <path d="M-32 -44 L28 -75 L92 32 L32 64Z" fill="url(#glass-side)"/>
          <path d="M-92 64 L-32 -44 L32 64Z" fill="url(#glass-front)"/>
          <path d="M-85 60 L-32 -36 L25 60Z" fill="none" strokeOpacity=".58"/>
          <path d="M-29 -43 L27 -71 L86 30 M-90 64 H30" stroke="white" strokeWidth="2.4" fill="none"/>
          <path d="M4 -59 L16 -65 L74 35 L62 41 Z" fill="#fffbe9" opacity=".27" stroke="none"/>
          <path d="M-68 26 L-45 -14 L-33 -19 L-54 20 Z" fill="#fffae4" opacity=".32" stroke="none"/>
          <path d="M-19 -44 L39 54 L47 50 L-12 -48Z" fill="white" opacity=".23"/>
        </g>
      </g>
    </g>
  )
}
