import { useLayoutEffect, useRef, useState } from 'react'
import { experiment } from '../config/experiment'
import { advanceTemperature } from '../physics/temperature'

export function useThermalSimulation(target: number) {
  const [reading, setReading] = useState(experiment.heat.ambient)
  const current = useRef(experiment.heat.ambient)
  useLayoutEffect(() => {
    let frame = 0
    let last = performance.now()
    function integrate(now: number) {
      current.current = advanceTemperature(current.current, target, Math.max(0, now - last) / 1000)
      last = Math.max(last, now)
    }
    function tick(now: number) {
      integrate(now)
      const stable = Math.abs(current.current - target) < .002
      if (stable) current.current = target
      setReading(Math.round(current.current * 10) / 10)
      if (!stable) frame = requestAnimationFrame(tick)
    }
    if (current.current !== target) frame = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(frame)
      integrate(performance.now())
    }
  }, [target])
  return reading
}
