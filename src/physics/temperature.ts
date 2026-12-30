import { experiment } from '../config/experiment.ts'
import type { Point } from '../hooks/useDraggable'
import { colors, radiusAt, type Light } from './spectrum.ts'

const { heat, optics } = experiment
const clamp = (t: number) => Math.max(0, Math.min(1, t))
const mix = (a: number, b: number, t: number) => a + (b - a) * clamp(t)

// Mesmas posições usadas no gradiente SVG.
function spectrumTemperature(u: number, fraction: number) {
  const values = heat.visible
  if (u < 0) return mix(heat.ambient, values[0], 1 + u / .012)
  for (let i = 1; i < colors.length; i++) {
    const start = colors[i - 1][0]
    const end = colors[i][0]
    if (u <= end) return mix(values[i - 1], values[i], (u - start) / (end - start))
  }
  const d = (u - 1) / fraction
  if (d < .38) return mix(values[values.length - 1], heat.peak, d / .38)
  if (d <= .72) return heat.peak
  return mix(heat.peak, heat.ambient, (d - .72) / .9)
}

// O ponto de referência é o centro do bulbo preto.
export function targetTemperature(light: Light, bulb: Point) {
  if (!light) return heat.ambient
  const { x, y } = bulb
  const s = light.spectrum
  if (s && Math.abs(y - s.y) <= s.halfHeight) {
    const u = (x - s.left) / s.width
    const intensity = clamp((s.halfHeight - Math.abs(y - s.y)) / 10)
    return mix(heat.ambient, spectrumTemperature(u, s.infraredWidth / s.width), intensity)
  }
  if (y >= optics.sourceY && y <= light.end && Math.abs(x - optics.beamX) <= radiusAt(y)) {
    return heat.direct
  }
  return heat.ambient
}

export function advanceTemperature(current: number, target: number, seconds: number) {
  const tau = target > current ? heat.warming : heat.cooling
  return target + (current - target) * Math.exp(-seconds / tau)
}
