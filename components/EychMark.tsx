'use client'

import { useEffect, useRef, useState } from 'react'

type Mode = 'eych' | 'H'

const GLYPHS: Record<string, readonly string[]> = {
  e: ['.....', '..###', '.#..#', '.####', '.#...', '..###', '.....'],
  y: ['.....', '.#..#', '.#..#', '..###', '....#', '..##.', '.....'],
  c: ['.....', '..###', '.#...', '.#...', '.#...', '..###', '.....'],
  h: ['.#...', '.#...', '.###.', '.#..#', '.#..#', '.#..#', '.....'],
  H: ['##..##', '##..##', '##..##', '######', '##..##', '##..##', '##..##'],
}

const ROWS = 9
const GAP = 14
const PADDING_X = 12
const PADDING_Y = 12

interface Ripple {
  x: number
  y: number
  startedAt: number
}

interface Palette {
  ink: string
  idle: string
  accent: string
}

function buildPattern(mode: Mode, cols: number): Uint8Array {
  const grid = new Uint8Array(cols * ROWS)
  const chars = mode === 'eych' ? ['e', 'y', 'c', 'h'] : ['H']
  const letterSpacing = 1
  const totalWidth = chars.reduce((sum, ch, idx) => {
    const glyphWidth = GLYPHS[ch]?.[0]?.length ?? 0
    return sum + glyphWidth + (idx > 0 ? letterSpacing : 0)
  }, 0)

  const startCol = Math.max(0, Math.floor((cols - totalWidth) / 2))
  const startRow = 1

  let cursorCol = startCol
  for (const ch of chars) {
    const bitmap = GLYPHS[ch]
    if (!bitmap) continue
    for (let r = 0; r < bitmap.length; r++) {
      const rowStr = bitmap[r]
      if (!rowStr) continue
      for (let c = 0; c < rowStr.length; c++) {
        if (rowStr[c] === '#') {
          const gridCol = cursorCol + c
          const gridRow = startRow + r
          if (gridCol >= 0 && gridCol < cols && gridRow >= 0 && gridRow < ROWS) {
            grid[gridRow * cols + gridCol] = 1
          }
        }
      }
    }
    cursorCol += (bitmap[0]?.length ?? 0) + letterSpacing
  }

  return grid
}

function readPalette(): Palette {
  const styles = getComputedStyle(document.documentElement)
  return {
    ink: styles.getPropertyValue('--ink').trim() || '#171614',
    idle: styles.getPropertyValue('--dot-idle').trim() || 'rgba(23, 22, 20, 0.12)',
    accent: styles.getPropertyValue('--accent').trim() || '#b45309',
  }
}

export function EychMark() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const [mode, setMode] = useState<Mode>('eych')
  const modeRef = useRef<Mode>('eych')

  const pointerRef = useRef<{ x: number; y: number; active: boolean }>({ x: -1000, y: -1000, active: false })
  const dragRef = useRef<{
    down: boolean
    startX: number
    startY: number
    lastRippleX: number
    lastRippleY: number
    lastRippleAt: number
    moved: boolean
  }>({
    down: false,
    startX: 0,
    startY: 0,
    lastRippleX: 0,
    lastRippleY: 0,
    lastRippleAt: 0,
    moved: false,
  })
  const suppressClickRef = useRef(false)
  const ripplesRef = useRef<Ripple[]>([])
  const requestDrawRef = useRef<() => void>(() => undefined)

  useEffect(() => {
    modeRef.current = mode
    requestDrawRef.current()
  }, [mode])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    const colorSchemeQuery = window.matchMedia('(prefers-color-scheme: dark)')

    let palette = readPalette()
    let cols = 40
    let width = 560
    const height = PADDING_Y * 2 + (ROWS - 1) * GAP
    let weights = new Float32Array(cols * ROWS)
    let target = buildPattern(modeRef.current, cols)
    let rafId = 0

    function resize() {
      if (!canvas) return
      const rect = canvas.getBoundingClientRect()
      width = Math.max(280, Math.round(rect.width))
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      ctx?.setTransform(dpr, 0, 0, dpr, 0, 0)

      const nextCols = Math.max(22, Math.floor((width - PADDING_X * 2) / GAP) + 1)
      if (nextCols !== cols) {
        cols = nextCols
        weights = new Float32Array(cols * ROWS)
      }
      target = buildPattern(modeRef.current, cols)
      if (reducedMotionQuery.matches) {
        for (let i = 0; i < target.length; i++) {
          weights[i] = target[i] ?? 0
        }
      }
      scheduleDraw()
    }

    function draw(now: number) {
      rafId = 0
      if (!ctx) return

      target = buildPattern(modeRef.current, cols)
      ctx.clearRect(0, 0, width, height)

      const reduced = reducedMotionQuery.matches
      const pointer = pointerRef.current
      const ripples = ripplesRef.current.filter((ripple) => now - ripple.startedAt < 850)
      ripplesRef.current = ripples

      let needsNextFrame = pointer.active || ripples.length > 0

      const gridWidth = (cols - 1) * GAP
      const offsetX = (width - gridWidth) / 2

      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < cols; c++) {
          const idx = r * cols + c
          const goal = target[idx] ?? 0
          const current = weights[idx] ?? 0
          const next = reduced ? goal : current + (goal - current) * 0.16
          weights[idx] = next
          if (!reduced && Math.abs(goal - next) > 0.008) {
            needsNextFrame = true
          }

          let x = offsetX + c * GAP
          let y = PADDING_Y + r * GAP

          let hoverBoost = 0
          if (!reduced && pointer.active) {
            const dx = x - pointer.x
            const dy = y - pointer.y
            const dist = Math.hypot(dx, dy)
            const radius = 72
            if (dist < radius && dist > 0.01) {
              const force = (1 - dist / radius) ** 2
              x += (dx / dist) * force * 4.5
              y += (dy / dist) * force * 4.5
              hoverBoost = force
            }
          }

          let rippleBoost = 0
          if (!reduced && ripples.length > 0) {
            for (const ripple of ripples) {
              const age = now - ripple.startedAt
              const waveRadius = age * 0.38
              const dist = Math.hypot(x - ripple.x, y - ripple.y)
              const delta = Math.abs(dist - waveRadius)
              if (delta < 24) {
                const fade = 1 - age / 850
                rippleBoost = Math.max(rippleBoost, (1 - delta / 24) * fade)
              }
            }
          }

          const radius = 1.45 + next * 1.45 + hoverBoost * 0.85 + rippleBoost * 0.9

          ctx.beginPath()
          ctx.arc(x, y, radius, 0, Math.PI * 2)

          if (hoverBoost > 0.32 || rippleBoost > 0.42) {
            ctx.fillStyle = palette.accent
            ctx.globalAlpha = Math.min(1, 0.45 + Math.max(hoverBoost, rippleBoost) * 0.55)
          } else if (next > 0.08) {
            ctx.fillStyle = palette.ink
            ctx.globalAlpha = 0.2 + next * 0.8
          } else {
            ctx.fillStyle = palette.idle
            ctx.globalAlpha = 1
          }

          ctx.fill()
        }
      }

      ctx.globalAlpha = 1

      if (needsNextFrame) {
        rafId = window.requestAnimationFrame(draw)
      }
    }

    function scheduleDraw() {
      if (!rafId) {
        rafId = window.requestAnimationFrame(draw)
      }
    }

    requestDrawRef.current = scheduleDraw

    const handleSchemeChange = () => {
      palette = readPalette()
      scheduleDraw()
    }

    const observer = new ResizeObserver(resize)
    observer.observe(canvas)
    colorSchemeQuery.addEventListener('change', handleSchemeChange)
    reducedMotionQuery.addEventListener('change', handleSchemeChange)
    resize()

    return () => {
      observer.disconnect()
      colorSchemeQuery.removeEventListener('change', handleSchemeChange)
      reducedMotionQuery.removeEventListener('change', handleSchemeChange)
      if (rafId) {
        window.cancelAnimationFrame(rafId)
      }
    }
  }, [])

  function pushRipple(x: number, y: number, now: number) {
    const next = [...ripplesRef.current.slice(-5), { x, y, startedAt: now }]
    ripplesRef.current = next
  }

  function handlePointerDown(event: React.PointerEvent<HTMLButtonElement>) {
    const rect = event.currentTarget.getBoundingClientRect()
    const x = event.clientX - rect.left
    const y = event.clientY - rect.top

    event.currentTarget.setPointerCapture(event.pointerId)
    pointerRef.current = { x, y, active: true }
    dragRef.current = {
      down: true,
      startX: x,
      startY: y,
      lastRippleX: x,
      lastRippleY: y,
      lastRippleAt: 0,
      moved: false,
    }
    suppressClickRef.current = false
    requestDrawRef.current()
  }

  function handlePointerMove(event: React.PointerEvent<HTMLButtonElement>) {
    const rect = event.currentTarget.getBoundingClientRect()
    const x = event.clientX - rect.left
    const y = event.clientY - rect.top
    pointerRef.current = { x, y, active: true }

    const drag = dragRef.current
    if (drag.down) {
      const now = performance.now()
      const totalDist = Math.hypot(x - drag.startX, y - drag.startY)
      const justStartedDrag = !drag.moved && totalDist > 10
      if (justStartedDrag) {
        drag.moved = true
      }

      const stepDist = Math.hypot(x - drag.lastRippleX, y - drag.lastRippleY)
      if (justStartedDrag || (drag.moved && stepDist >= 34 && now - drag.lastRippleAt >= 110)) {
        pushRipple(x, y, now)
        drag.lastRippleX = x
        drag.lastRippleY = y
        drag.lastRippleAt = now
      }
    }

    requestDrawRef.current()
  }

  function handlePointerUp(event: React.PointerEvent<HTMLButtonElement>) {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }

    if (dragRef.current.moved) {
      suppressClickRef.current = true
    }
    dragRef.current.down = false

    if (event.pointerType !== 'mouse') {
      pointerRef.current.active = false
    }
    requestDrawRef.current()
  }

  function handlePointerCancel(event: React.PointerEvent<HTMLButtonElement>) {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }
    dragRef.current.down = false
    pointerRef.current.active = false
    requestDrawRef.current()
  }

  function handlePointerLeave(event: React.PointerEvent<HTMLButtonElement>) {
    if (!dragRef.current.down && event.pointerType === 'mouse') {
      pointerRef.current.active = false
      requestDrawRef.current()
    }
  }

  function handleClick(event: React.MouseEvent<HTMLButtonElement>) {
    if (suppressClickRef.current) {
      suppressClickRef.current = false
      return
    }
    const rect = event.currentTarget.getBoundingClientRect()
    const x = event.clientX ? event.clientX - rect.left : rect.width / 2
    const y = event.clientY ? event.clientY - rect.top : rect.height / 2
    pushRipple(x, y, performance.now())
    setMode((prev) => (prev === 'eych' ? 'H' : 'eych'))
    requestDrawRef.current()
  }

  return (
    <button
      type="button"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerCancel}
      onPointerLeave={handlePointerLeave}
      onClick={handleClick}
      aria-label={`Interactive dot-matrix mark showing ${mode}. Tap to toggle between eych and H, or swipe across to ripple.`}
      className="group relative block w-full cursor-pointer touch-none overflow-hidden rounded-lg border border-hairline bg-surface-subtle/50 text-left select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
    >
      <canvas ref={canvasRef} className="block h-[136px] w-full" aria-hidden="true" />
      <span className="pointer-events-none absolute right-3 bottom-2 font-mono text-[11px] tracking-tight text-muted/75 transition-colors group-hover:text-muted">
        {mode === 'eych' ? 'eych · /eɪtʃ/' : 'H · /eɪtʃ/'}
      </span>
    </button>
  )
}
