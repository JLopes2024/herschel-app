import { experiment } from '../config/experiment.ts'
import type { Point } from '../hooks/useDraggable'

const o = experiment.optics
// Prisma de 60° em desvio mínimo. Índice aproximado pela equação de Cauchy.
// Mistura de escala angular e linear para manter as cores legíveis no celular.
function deviation(nm: number) {
  const n = 1.5046 + .0042 / (nm / 1000) ** 2
  return 2 * Math.asin(n * .5) - Math.PI / 3
}

const wavelengths = [400, 425, 460, 520, 580, 615, 700]
const pigments = ['#7325ed','#4127dd','#007cfd','#13cc6c','#ffe600','#ff8211','#fb2308']
export const colors = wavelengths.map((nm, i) => {
  const angular = (deviation(400) - deviation(nm)) / (deviation(400) - deviation(700))
  const u = .48 * angular + .52 * (nm - 400) / 300
  return [u, pigments[i]] as const
})

export function perspective(y: number) {
  return .94 + .12 * (y - 365) / 593
}

export function radiusAt(y: number) {
  return o.sourceRadius + (o.endRadius - o.sourceRadius) * (y - o.sourceY) / (1000 - o.sourceY)
}

// Recorta o contorno convexo do vidro pelas duas bordas do feixe.
// A caixa transparente de toque não participa do cálculo.
function clip(points: Point[], side: number) {
  const distance = (p: Point) => radiusAt(p.y) - side * (p.x - o.beamX)
  const result: Point[] = []
  points.forEach((b, i) => {
    const a = points[(i + points.length - 1) % points.length]
    const da = distance(a), db = distance(b)
    if ((da >= 0) !== (db >= 0)) {
      const t = da / (da - db)
      result.push({ x: a.x + t * (b.x - a.x), y: a.y + t * (b.y - a.y) })
    }
    if (db >= 0) result.push(b)
  })
  return result
}

export function projectLight(open: boolean, p: Point, scale: Point) {
  if (!open) return null
  const k = perspective(p.y)
  const outline = [[-92,64],[-32,-44],[28,-75],[92,32],[32,64]]
    .map(([x,y]) => ({ x: p.x + x * scale.x * k, y: p.y + y * scale.y * k }))
  const hit = clip(clip(outline, 1), -1)
  if (!hit.length) return { end: 1000, spectrum: null }
  const entry = hit.reduce((a,b) => a.y < b.y ? a : b)
  // Modelo didático de dispersão em perspectiva, sem traçado 3D.
  const y = Math.min(o.maxY, o.projectionY + (p.y - 440) * .24)
  const spread = Math.max(0, Math.min(1, (y - p.y) / (o.projectionY - 440)))
  const width = o.minWidth + (o.maxWidth - o.minWidth) * spread
  const left = o.beamX + (p.x - o.beamX) * .36 - width / 2
  return { end: entry.y + 8, spectrum: {
    entry, left, width, y, halfHeight: o.halfHeight,
    infraredWidth: width * o.infraredFraction,
  } }
}

export type Light = ReturnType<typeof projectLight>
