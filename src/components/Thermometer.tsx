import { perspective } from '../physics/spectrum'
import { experiment } from '../config/experiment'
import { useDraggable, type Point } from '../hooks/useDraggable'
import '../styles/thermometer.css'

type Props = { position: Point; scale: Point; onMove: (p: Point) => void; reading: number }

export default function Thermometer({ position, scale, onMove, reading }: Props) {
  const events = useDraggable(position, experiment.thermometer.bounds, onMove)
  const { x, y } = position
  const k = perspective(y)
  const level = Math.max(25,Math.min(296,55 + (reading - 8) * 32))
  return (
    <g className="thermometer" transform={`translate(${x} ${y})`} tabIndex={0}
      role="group" aria-roledescription="instrumento"
      aria-label={`Termômetro. Bulbo a ${Math.round(x/10)}% da esquerda e ${Math.round(y/10)}% do topo`}
      {...events}>
      <defs>
        <linearGradient id="brass">
          <stop stopColor="#55371e"/><stop offset=".23" stopColor="#e1b565"/>
          <stop offset=".38" stopColor="#ffebad"/><stop offset=".81" stopColor="#92561f"/>
          <stop offset="1" stopColor="#4d3016"/>
        </linearGradient>
        <linearGradient id="silver">
          <stop stopColor="#23252a"/><stop offset=".55" stopColor="#f4fbff"/>
          <stop offset="1" stopColor="#37393d"/>
        </linearGradient>
        <radialGradient id="bulb" cx=".31" cy=".23" r=".75">
          <stop stopColor="#646567"/><stop offset=".42" stopColor="#171516"/>
          <stop offset="1" stopColor="#050404"/>
        </radialGradient>
      </defs>
      <rect className="grip" x="-72" y={-329*scale.y*k} width="144" height={390*scale.y*k} fill="transparent" />
      <g transform={`scale(${scale.x*k} ${scale.y*k})`} pointerEvents="none" aria-hidden="true">
        <rect x="-30" y="-320" width="60" height="292" rx="15" fill="url(#brass)" stroke="#472b18" strokeWidth="2"/>
        <rect x="-24" y="-304" width="48" height="260" rx="5" fill="#eee0bd"/>
        {Array.from({ length: 36 }, (_, i) => (
          <path key={i} d={`M-23 ${-55-i*6.4} h${i%5===0 ? 14 : 8}`} stroke="#4d311c" strokeWidth="2"/>
        ))}
        {[8,10,12,14].map(n=><text key={n} x="10" y={-51-(n-8)*32} fontSize="12" fill="#39251b">{n}</text>)}
        {[-312,-37].map(yy=><g key={yy}><circle cy={yy} r="5" fill="url(#brass)" stroke="#503b18"/><path d={`M-3 ${yy+2} l6 -4`} stroke="#27190c" strokeWidth="1.7"/></g>)}
        <rect x="-9" y="-299" width="18" height="289" rx="8" fill="#b3cad1" stroke="#655847" strokeWidth="2"/>
        <rect x="-5" y={-level} width="10" height={level} fill="url(#silver)" rx="4"/>
        <ellipse cy={-level+2} rx="5" ry="2.8" fill="#e9f5fc" stroke="#454442"/>
        <path d="M-6 -292 V-23" stroke="#fff" opacity=".8" strokeWidth="2"/>
        <rect x="-14" y="-34" width="28" height="17" rx="3" fill="url(#brass)"/>
        <circle r="23" fill="url(#bulb)" stroke="#bfa275" strokeWidth="2"/>
        <ellipse cx="-7" cy="-10" rx="5" ry="3" fill="#fff" opacity=".66"/>
      </g>
    </g>
  )
}
