import Fan from './Fan'
import { experiment } from '../config/experiment'
import { colors, radiusAt, type Light } from '../physics/spectrum'

export default function Optics({ light }: {light:Light}) {
  if (!light) return null
  const { beamX: x, sourceY: top, sourceRadius: r } = experiment.optics
  const { end, spectrum: s } = light
  const bottom = radiusAt(end)
  const ray = `M${x-r} ${top} H${x+r} L${x+bottom} ${end} H${x-bottom} Z`
  return (
    <>
    {s && <Fan s={s}/>}
    <svg className="optics" viewBox="0 0 1000 1000" preserveAspectRatio="none"
      role="img" aria-label={s ? 'Luz branca e faixa do violeta ao vermelho sobre o papel' : 'Feixe de luz branca'}>
      <defs>
        <linearGradient id="sunlight">
          <stop stopColor="#fff3bb" stopOpacity=".05"/>
          <stop offset=".48" stopColor="#fffdea" stopOpacity=".95"/>
          <stop offset=".58" stopColor="#fffef6" stopOpacity=".88"/>
          <stop offset="1" stopColor="#fff1cb" stopOpacity=".05"/>
        </linearGradient>
        <linearGradient id="visible">
          {colors.map(([offset,color]) => <stop key={offset} offset={offset} stopColor={color}/>)}
        </linearGradient>
        <linearGradient id="falloff" x2="0" y2="1">
          {[0,.19,.45,.62,.83,1].map((offset,i)=><stop key={i} offset={offset} stopColor="white" stopOpacity={[0,.82,1,1,.86,0][i]}/>)}
        </linearGradient>
        <filter id="haze" x="-100%" y="-50%" width="300%" height="200%"><feGaussianBlur stdDeviation="9"/></filter>
        <filter id="edges" x="-20%" y="-40%" width="140%" height="180%"><feGaussianBlur stdDeviation="3 5"/></filter>
        <mask id="soft" maskContentUnits="objectBoundingBox"><rect width="1" height="1" fill="url(#falloff)" /></mask>
      </defs>
      <path d={ray} fill="#fff9bc" opacity=".4" filter="url(#haze)"/>
      <path data-light="white" d={ray} fill="url(#sunlight)"/>
      {s && <>
        <svg x={s.left} y={s.y-s.halfHeight-8} width={s.width} height={2*s.halfHeight+16} overflow="hidden">
          <g data-light="spectrum" mask="url(#soft)">
            <rect width="100%" height="100%" fill="url(#visible)" filter="url(#edges)" opacity=".93"/>
          </g>
        </svg>
      </>}
    </svg>
    </>
  )
}
