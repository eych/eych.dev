'use client'

import { useEffect, useRef, useState } from 'react'

type Mode = 'eych' | 'H'

const GLYPHS: Record<string, readonly string[]> = {
  e: ['....', '....', '.##.', '#..#', '####', '#...', '.###', '....', '....'],
  y: ['....', '....', '#..#', '#..#', '#..#', '#..#', '.###', '...#', '.##.'],
  c: ['....', '....', '.###', '#...', '#...', '#...', '.###', '....', '....'],
  h: ['#...', '#...', '###.', '#..#', '#..#', '#..#', '#..#', '....', '....'],
  H: ['##..##', '##..##', '##..##', '######', '##..##', '##..##', '##..##'],
}

const ROWS = 11
const GAP = 12
const PADDING_X = 12
const PADDING_Y = 12
const BRUSH_RADIUS = 56
const INTRO_SWEEP_MS = 400
const INTRO_GLINT_MS = 220
const INTRO_TOTAL_MS = INTRO_SWEEP_MS + INTRO_GLINT_MS

interface Ripple {
  x: number
  y: number
  startedAt: number
}

interface StrokeSegment {
  x1: number
  y1: number
  x2: number
  y2: number
}

interface Palette {
  ink: string
  idle: string
  accent: string
}

function distToSegment(px: number, py: number, x1: number, y1: number, x2: number, y2: number): number {
  const dx = x2 - x1
  const dy = y2 - y1
  const lenSq = dx * dx + dy * dy
  if (lenSq === 0) {
    return Math.hypot(px - x1, py - y1)
  }
  const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / lenSq))
  return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy))
}

function buildPattern(mode: Mode, cols: number): Uint8Array {
  const grid = new Uint8Array(cols * ROWS)
  const chars = mode === 'eych' ? ['e', 'y', 'c', 'h'] : ['H']
  const letterSpacing = 2
  const totalWidth = chars.reduce((sum, ch, idx) => {
    const glyphWidth = GLYPHS[ch]?.[0]?.length ?? 0
    return sum + glyphWidth + (idx > 0 ? letterSpacing : 0)
  }, 0)
  const glyphHeight = GLYPHS[chars[0] ?? '']?.length ?? 0

  const startCol = Math.max(0, Math.floor((cols - totalWidth) / 2))
  const startRow = Math.max(0, Math.floor((ROWS - glyphHeight) / 2))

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

function getActiveColRange(grid: Uint8Array, cols: number): { minCol: number; maxCol: number } {
  let minCol = cols - 1
  let maxCol = 0
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < cols; c++) {
      if (grid[r * cols + c] === 1) {
        if (c < minCol) minCol = c
        if (c > maxCol) maxCol = c
      }
    }
  }
  return minCol <= maxCol ? { minCol, maxCol } : { minCol: 0, maxCol: Math.max(0, cols - 1) }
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
    prevX: number
    prevY: number
    moved: boolean
  }>({
    down: false,
    startX: 0,
    startY: 0,
    prevX: 0,
    prevY: 0,
    moved: false,
  })
  const suppressClickRef = useRef(false)
  const pendingSegmentsRef = useRef<StrokeSegment[]>([])
  const ripplesRef = useRef<Ripple[]>([])
  const introDoneRef = useRef(false)
  const requestDrawRef = useRef<() => void>(() => undefined)

  useEffect(() => {
    if (mode !== modeRef.current) {
      introDoneRef.current = true
    }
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

    introDoneRef.current = reducedMotionQuery.matches
    let introStartedAt: number | null = null

    let palette = readPalette()
    let cols = 40
    let width = 560
    const height = PADDING_Y * 2 + (ROWS - 1) * GAP
    let weights = new Float32Array(cols * ROWS)
    let paint = new Float32Array(cols * ROWS)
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
        paint = new Float32Array(cols * ROWS)
      }
      target = buildPattern(modeRef.current, cols)
      if (reducedMotionQuery.matches || introDoneRef.current) {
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
      if (reduced) {
        introDoneRef.current = true
      }

      let introElapsed = -1
      let introMinCol = 0
      let introSpan = 1
      if (!introDoneRef.current) {
        introStartedAt ??= now
        introElapsed = now - introStartedAt
        if (introElapsed >= INTRO_TOTAL_MS) {
          introDoneRef.current = true
          introElapsed = -1
        } else {
          const range = getActiveColRange(target, cols)
          introMinCol = range.minCol
          introSpan = Math.max(1, range.maxCol - range.minCol)
        }
      }
      const introActive = introElapsed >= 0

      const pointer = pointerRef.current
      const isDragging = dragRef.current.down
      const segments = pendingSegmentsRef.current
      pendingSegmentsRef.current = []

      const ripples = ripplesRef.current.filter((ripple) => now - ripple.startedAt < 850)
      ripplesRef.current = ripples

      let needsNextFrame = pointer.active || isDragging || ripples.length > 0 || introActive

      const gridWidth = (cols - 1) * GAP
      const offsetX = (width - gridWidth) / 2

      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < cols; c++) {
          const idx = r * cols + c
          const rawGoal = target[idx] ?? 0
          let goal = rawGoal
          let introBoost = 0

          if (introActive && rawGoal === 1) {
            const colProgress = Math.max(0, Math.min(1, (c - introMinCol) / introSpan))
            const rowProgress = r / (ROWS - 1)
            const dotDelay = (colProgress * 0.94 + rowProgress * 0.06) * INTRO_SWEEP_MS
            const dotAge = introElapsed - dotDelay
            if (dotAge < 0) {
              goal = 0
            } else if (dotAge < INTRO_GLINT_MS) {
              const p = dotAge / INTRO_GLINT_MS
              introBoost = (1 - p) ** 1.6 * 0.72
            }
          }

          const current = weights[idx] ?? 0
          const next = reduced ? goal : current + (goal - current) * (introActive ? 0.24 : 0.16)
          weights[idx] = next
          if (!reduced && Math.abs(goal - next) > 0.008) {
            needsNextFrame = true
          }

          const baseX = offsetX + c * GAP
          const baseY = PADDING_Y + r * GAP

          // Highlight dots around the moving finger and erase old spots quickly behind it
          let painted = paint[idx] ?? 0
          if (!reduced && segments.length > 0) {
            for (const seg of segments) {
              const dist = distToSegment(baseX, baseY, seg.x1, seg.y1, seg.x2, seg.y2)
              if (dist < BRUSH_RADIUS) {
                const strength = 1 - (dist / BRUSH_RADIUS) * 0.65
                if (strength > painted) {
                  painted = strength
                }
              }
            }
          }

          if (painted > 0) {
            painted = reduced ? 0 : painted * 0.78
            if (painted < 0.02) {
              painted = 0
            } else {
              needsNextFrame = true
            }
          }
          paint[idx] = painted

          let x = baseX
          let y = baseY

          let hoverBoost = 0
          if (!reduced && pointer.active) {
            const dx = x - pointer.x
            const dy = y - pointer.y
            const dist = Math.hypot(dx, dy)
            const radius = isDragging ? 92 : 72
            if (dist < radius && dist > 0.01) {
              const linear = 1 - dist / radius
              const force = isDragging ? linear ** 1.35 : linear ** 2
              x += (dx / dist) * force * (isDragging ? 5.5 : 4.5)
              y += (dy / dist) * force * (isDragging ? 5.5 : 4.5)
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

          const accentBoost = Math.max(painted, hoverBoost, rippleBoost, introBoost)
          const radius =
            1.25 + next * 1.35 + Math.max(hoverBoost * 0.75, painted * 1.0) + rippleBoost * 0.8 + introBoost * 0.55

          ctx.beginPath()
          ctx.arc(x, y, radius, 0, Math.PI * 2)

          if (accentBoost > 0.28) {
            ctx.fillStyle = palette.accent
            ctx.globalAlpha = Math.min(1, 0.35 + accentBoost * 0.65)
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
    ripplesRef.current = [...ripplesRef.current.slice(-5), { x, y, startedAt: now }]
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
      prevX: x,
      prevY: y,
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
      const wasMoved = drag.moved
      const totalDist = Math.hypot(x - drag.startX, y - drag.startY)
      if (totalDist > 8) {
        drag.moved = true
      }

      if (drag.moved) {
        pendingSegmentsRef.current.push({
          x1: wasMoved ? drag.prevX : drag.startX,
          y1: wasMoved ? drag.prevY : drag.startY,
          x2: x,
          y2: y,
        })
      }
      drag.prevX = x
      drag.prevY = y
    }

    requestDrawRef.current()
  }

  function handlePointerUp(event: React.PointerEvent<HTMLButtonElement>) {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }

    const rect = event.currentTarget.getBoundingClientRect()
    const x = event.clientX - rect.left
    const y = event.clientY - rect.top

    if (dragRef.current.moved) {
      suppressClickRef.current = true
      pushRipple(x, y, performance.now())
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
    <div className="w-full">
      <button
        type="button"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerCancel}
        onPointerLeave={handlePointerLeave}
        onClick={handleClick}
        aria-label={`Interactive dot-matrix mark showing ${mode}. Tap to toggle between eych and H, or drag to paint dots.`}
        className="peer block w-full cursor-pointer touch-none overflow-hidden rounded-lg border border-hairline bg-surface-subtle/50 select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
      >
        <canvas ref={canvasRef} className="block h-[144px] w-full" aria-hidden="true" />
      </button>
      <p className="mt-2 text-center font-mono text-[11px] tracking-tight text-muted/75 transition-colors peer-hover:text-muted">
        {mode === 'eych' ? 'eych · /eɪtʃ/' : 'H · /eɪtʃ/'}
      </p>
    </div>
  )
}
