import { useLayoutEffect, useRef, useState } from 'react'

// O desenho e os cálculos precisam usar a mesma escala após girar a tela.
export function useSceneScale() {
  const scene = useRef<SVGSVGElement>(null)
  const [scale, setScale] = useState({ x: 1, y: 1 })
  useLayoutEffect(() => {
    const svg = scene.current
    if (!svg) return
    function measure() {
      if (!svg) return
      const { width, height } = svg.getBoundingClientRect()
      if (!width || !height) return
      const size = Math.min(width, height)
      setScale({ x: size / width, y: size / height })
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(svg)
    return () => observer.disconnect()
  }, [])
  return { scene, scale }
}
