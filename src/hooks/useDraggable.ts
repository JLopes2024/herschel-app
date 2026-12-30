import { useEffect, useRef, type KeyboardEvent, type PointerEvent } from 'react'

export type Point = { x: number; y: number }
type Bounds = { left: number; right: number; top: number; bottom: number }
type Drag = Point & { id: number }

function localPoint(event: PointerEvent<SVGGElement>) {
  const matrix = event.currentTarget.ownerSVGElement?.getScreenCTM()
  if (!matrix) return
  return new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse())
}

export function useDraggable(position: Point, bounds: Bounds, onMove: (p: Point) => void) {
  const drag = useRef<Drag | null>(null)

  const pending = useRef<{x:number;y:number;frame:number} | null>(null)
  useEffect(() => () => {
    if (pending.current) cancelAnimationFrame(pending.current.frame)
  }, [])

  function flush() {
    const point = pending.current
    if (!point) return
    pending.current = null
    move(point.x, point.y)
  }

  function move(x: number, y: number) {
    onMove({
      x: Math.max(bounds.left, Math.min(x, bounds.right)),
      y: Math.max(bounds.top, Math.min(y, bounds.bottom)),
    })
  }

  function end(event: PointerEvent<SVGGElement>) {
    if (drag.current?.id !== event.pointerId) return
    drag.current = null
    if (pending.current) {
      cancelAnimationFrame(pending.current.frame)
      flush()
    }
  }

  return {
    onPointerDown(event: PointerEvent<SVGGElement>) {
      if (drag.current || event.button !== 0) return
      const p = localPoint(event)
      if (!p) return
      event.currentTarget.setPointerCapture(event.pointerId)
      event.currentTarget.focus({ preventScroll: true })
      drag.current = { id: event.pointerId, x: p.x - position.x, y: p.y - position.y }
    },
    onPointerMove(event: PointerEvent<SVGGElement>) {
      const offset = drag.current
      if (offset?.id !== event.pointerId) return
      const p = localPoint(event)
      if (!p) return
      const frame = pending.current?.frame ?? requestAnimationFrame(flush)
      pending.current = { frame, x: p.x - offset.x, y: p.y - offset.y }
    },
    onPointerUp: end,
    onPointerCancel: end,
    onLostPointerCapture: end,
    onKeyDown(event: KeyboardEvent<SVGGElement>) {
      const arrows: Record<string, Point> = {
        ArrowUp: { x: 0, y: -1 }, ArrowDown: { x: 0, y: 1 },
        ArrowLeft: { x: -1, y: 0 }, ArrowRight: { x: 1, y: 0 },
      }
      const direction = arrows[event.key]
      if (!direction) return
      event.preventDefault()
      const step = event.shiftKey ? 25 : 5
      move(position.x + step * direction.x, position.y + step * direction.y)
    },
  }
}
