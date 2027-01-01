import { useEffect, useId, useRef, useState } from 'react'
import { LAYOUTS, edgeKey, edgePath, pingRoute, pingStops } from './stageLayout'
import type { Edge, NetworkKey, StateTuple, UnitLabel } from './types'

const BUBBLE_COLORS = ['#ffb703', '#2a9d8f', '#e76f51']

interface StageProps {
  networkKey: NetworkKey
  edges: Edge[]
  state: StateTuple
  complexes: UnitLabel[][]
  interactive?: boolean
  cutEdges?: string[]
  reducedMotion?: boolean
  bubbleMood?: 'idle' | 'stretch' | 'pop' | 'merge'
  glow?: UnitLabel | null
  pingId?: number
  spotlight?: { unit: UnitLabel; cause: UnitLabel[]; effect: UnitLabel[] } | null
  onToggle?: (index: number) => void
  onAsk?: (unit: UnitLabel) => void
  onSnip?: (key: string) => void
  onPingNote?: (note: string) => void
  compact?: boolean
}

function unitIndex(label: UnitLabel): number {
  return label.charCodeAt(0) - 65
}

function bubbleBox(points: { x: number; y: number }[]) {
  const xs = points.map((point) => point.x)
  const ys = points.map((point) => point.y)
  const pad = points.length === 1 ? 58 : 70
  const minX = Math.min(...xs) - pad
  const minY = Math.min(...ys) - pad
  return {
    x: minX,
    y: minY,
    w: Math.max(...xs) - Math.min(...xs) + pad * 2,
    h: Math.max(...ys) - Math.min(...ys) + pad * 2,
  }
}

function bendFor(networkKey: NetworkKey, edges: Edge[], edge: Edge): number {
  const self = edge.source === edge.target
  if (self) return 0
  const reciprocal = edges.some(
    (other) => other.source === edge.target && other.target === edge.source && other.source !== other.target,
  )
  return reciprocal ? (edge.source < edge.target ? 26 : -26) : networkKey === 'recurrent' ? 16 : 0
}

export function Stage({
  networkKey,
  edges,
  state,
  complexes,
  interactive = false,
  cutEdges = [],
  reducedMotion = false,
  bubbleMood = 'idle',
  glow = null,
  pingId = 0,
  spotlight = null,
  onToggle,
  onAsk,
  onSnip,
  onPingNote,
  compact = false,
}: StageProps) {
  const layout = LAYOUTS[networkKey]
  const labels: UnitLabel[] = ['A', 'B', 'C']
  const markerId = useId().replace(/:/g, '')
  const gooId = useId().replace(/:/g, '')
  const cut = new Set(cutEdges)
  const [cutting, setCutting] = useState<string | null>(null)
  const [healing, setHealing] = useState<string | null>(null)
  const [pinging, setPinging] = useState(false)
  const [pingGlow, setPingGlow] = useState<UnitLabel | null>(null)
  const [shrug, setShrug] = useState(false)
  const [popping, setPopping] = useState(false)
  const previousCuts = useRef(cutEdges)
  const pingNoteRef = useRef(onPingNote)
  const cutEdgesRef = useRef(cutEdges)
  const [heldComplexes, setHeldComplexes] = useState(complexes)
  const broken = cut.size > 0
  const showComplexes = !broken || popping
  const visibleComplexes = showComplexes ? (popping ? heldComplexes : complexes) : []

  useEffect(() => {
    const before = previousCuts.current
    previousCuts.current = cutEdges
    if (cutEdges.length > before.length) {
      if (complexes.length > 0) {
        setPopping(true)
        const timer = window.setTimeout(() => setPopping(false), reducedMotion ? 80 : 720)
        return () => window.clearTimeout(timer)
      }
      setShrug(true)
      const timer = window.setTimeout(() => setShrug(false), reducedMotion ? 80 : 640)
      return () => window.clearTimeout(timer)
    }
    if (cutEdges.length < before.length) {
      const healed = before.find((key) => !cutEdges.includes(key)) ?? null
      setHealing(healed)
      const timer = window.setTimeout(() => setHealing(null), reducedMotion ? 80 : 520)
      return () => window.clearTimeout(timer)
    }
    return undefined
  }, [cutEdges, complexes.length, reducedMotion])

  useEffect(() => {
    pingNoteRef.current = onPingNote
  }, [onPingNote])

  useEffect(() => {
    cutEdgesRef.current = cutEdges
  }, [cutEdges])

  useEffect(() => {
    if (!popping) setHeldComplexes(complexes)
  }, [complexes, popping])

  useEffect(() => {
    if (pingId === 0) return
    let cancelled = false
    const stops = pingStops(networkKey)
    const step = reducedMotion ? 180 : networkKey === 'recurrent' ? 600 : 700
    let index = 0
    setPinging(true)
    setPingGlow(stops[0])
    pingNoteRef.current?.('t: A lights up.')

    let finishTimer = 0
    const timer = window.setInterval(() => {
      if (cancelled) return
      index += 1
      if (index >= stops.length) {
        window.clearInterval(timer)
        finishTimer = window.setTimeout(() => {
          if (cancelled) return
          setPinging(false)
          setPingGlow(null)
          if (networkKey === 'feedforward') {
            pingNoteRef.current?.('The light wave falls off the edge and is gone forever.')
          } else if (networkKey === 'recurrent') {
            pingNoteRef.current?.('The light wave wraps C back to A and keeps echoing. The group holds onto its own past.')
          } else {
            pingNoteRef.current?.('The ping runs around the Mini-Brain and comes back.')
          }
        }, reducedMotion ? 80 : 700)
        return
      }
      const next = stops[index]
      const previous = stops[index - 1]
      const blocked = cutEdgesRef.current.includes(`${previous}-${next}`)
      if (blocked) {
        window.clearInterval(timer)
        setPinging(false)
        setPingGlow(previous)
        pingNoteRef.current?.(`The light hits the snip between ${previous} and ${next} and cannot keep going.`)
        return
      }
      setPingGlow(next)
      if (index === 1) pingNoteRef.current?.('t+1: the message reaches B.')
      else if (index === 2) pingNoteRef.current?.('t+2: the message reaches C.')
      else pingNoteRef.current?.('The echo comes back around.')
    }, step)

    return () => {
      cancelled = true
      window.clearInterval(timer)
      window.clearTimeout(finishTimer)
    }
  }, [pingId, networkKey, reducedMotion])

  function snipWire(key: string) {
    if (!onSnip) return
    if (cut.has(key)) {
      onSnip(key)
      return
    }
    if (reducedMotion) {
      onSnip(key)
      return
    }
    setCutting(key)
    window.setTimeout(() => {
      onSnip(key)
      setCutting(null)
    }, 460)
  }

  const lit = pingGlow ?? glow

  return (
    <svg
      className={`stage-svg mood-${bubbleMood}${shrug ? ' is-shrug' : ''}${pinging ? ' is-pinging' : ''}${popping ? ' is-popping' : ''}`}
      viewBox="0 0 520 340"
      role="img"
      aria-label={`${networkKey} friends`}
    >
      <defs>
        <marker id={markerId} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="12" markerHeight="12" markerUnits="userSpaceOnUse" orient="auto">
          <path d="M 0 0 L 10 5 L 0 10 z" fill="currentColor" />
        </marker>
        <filter id={gooId}>
          <feGaussianBlur in="SourceGraphic" stdDeviation="3.5" result="blur" />
          <feColorMatrix in="blur" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 12 -4" />
        </filter>
      </defs>

      <g filter={reducedMotion ? undefined : `url(#${gooId})`}>
        {visibleComplexes.map((units, index) => {
          const box = bubbleBox(units.map((unit) => layout[unit]))
          const cx = box.x + box.w / 2
          const cy = box.y + box.h / 2
          return (
            <g key={units.join('')} className={units.length === 2 && bubbleMood === 'stretch' ? 'pair-stretch' : undefined}>
              <ellipse
                className="team-bubble"
                cx={cx}
                cy={cy}
                rx={box.w / 2}
                ry={box.h / 2}
                fill={BUBBLE_COLORS[index % BUBBLE_COLORS.length]}
              />
              <ellipse
                className="team-bubble bubble-lobe"
                cx={cx + 10}
                cy={cy - 8}
                rx={box.w / 2.6}
                ry={box.h / 2.8}
                fill={BUBBLE_COLORS[index % BUBBLE_COLORS.length]}
              />
            </g>
          )
        })}
      </g>

      {(popping || (broken && complexes.length > 0) || bubbleMood === 'pop') && (
        <g className="pop-bits" aria-hidden="true">
          {[0, 1, 2, 3, 4, 5].map((bit) => (
            <circle
              key={bit}
              className="drift"
              cx={210 + (bit % 3) * 46}
              cy={120 + Math.floor(bit / 3) * 36}
              r={7 + (bit % 3) * 3}
            />
          ))}
        </g>
      )}

      {edges.map((edge) => {
        const from = layout[edge.source]
        const to = layout[edge.target]
        const self = edge.source === edge.target
        const bend = bendFor(networkKey, edges, edge) * 1.35
        const path = edgePath(from, to, self, bend)
        const key = edgeKey(edge)
        const isCut = cut.has(key)
        const isCutting = cutting === key
        const isHealing = healing === key
        const inhibitory = (edge.weight ?? 0) < 0
        const midX = self ? from.x : (from.x + to.x) / 2
        const midY = self ? from.y - 52 : (from.y + to.y) / 2
        return (
          <g
            key={key}
            className={`wire${isCut ? ' is-cut' : ''}${isCutting ? ' is-cutting' : ''}${isHealing ? ' is-healing' : ''}`}
            data-edge={key}
            role={onSnip ? 'button' : undefined}
            tabIndex={onSnip ? 0 : undefined}
            aria-label={onSnip ? `${isCut ? 'Heal' : 'Snip'} wire from ${edge.source} to ${edge.target}` : undefined}
            onClick={() => snipWire(key)}
            onKeyDown={(event) => {
              if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault()
                snipWire(key)
              }
            }}
            style={{ cursor: onSnip ? 'pointer' : 'default' }}
          >
            <path d={path} fill="none" stroke="transparent" strokeWidth={22} />
            <path
              className={inhibitory ? 'wire-line is-inhibitory' : 'wire-line'}
              d={path}
              fill="none"
              stroke="currentColor"
              strokeWidth={compact ? 3 : 4}
              strokeDasharray={isCut ? '8 14' : inhibitory ? '7 8' : undefined}
              markerEnd={isCut ? undefined : `url(#${markerId})`}
              opacity={isCut ? 0.4 : 0.9}
            />
            {(isCut || isCutting) && (
              <g className={`scissors${isCutting ? ' is-slicing' : ''}`} transform={`translate(${midX} ${midY})`}>
                <g className="blade blade-a">
                  <path d="M -16 -12 L 14 10" />
                  <circle cx="-18" cy="-14" r="4.5" />
                </g>
                <g className="blade blade-b">
                  <path d="M -16 12 L 14 -10" />
                  <circle cx="-18" cy="14" r="4.5" />
                </g>
                <circle className="spark" cx="8" cy="-10" r="3" />
                <circle className="spark spark-b" cx="12" cy="8" r="2.4" />
                <circle className="spark spark-c" cx="-4" cy="12" r="2.2" />
              </g>
            )}
          </g>
        )
      })}

      {!reducedMotion && (
        <g className="pulses" pointerEvents="none" aria-hidden="true">
          {edges.map((edge) => {
            const key = edgeKey(edge)
            if (cut.has(key)) return null
            const path = edgePath(layout[edge.source], layout[edge.target], edge.source === edge.target, bendFor(networkKey, edges, edge) * 1.35)
            return (
              <circle key={key} r={compact ? 4 : 5.5} className="pulse">
                <animateMotion dur={networkKey === 'feedforward' ? '1.8s' : '2.2s'} repeatCount="indefinite" path={path} />
              </circle>
            )
          })}
        </g>
      )}

      {spotlight && (
        <g className="spotlight" aria-hidden="true">
          {spotlight.cause.map((unit) => (
            <circle key={`cause-ring-${unit}`} className="ripple cause" cx={layout[unit].x} cy={layout[unit].y} r="48" />
          ))}
          {spotlight.effect.map((unit) => (
            <circle key={`effect-ring-${unit}`} className="ripple effect" cx={layout[unit].x} cy={layout[unit].y} r="58" />
          ))}
          {!reducedMotion &&
            spotlight.cause.map((unit) => (
              <circle key={`cause-dot-${unit}`} r="6" className="ripple-dot cause">
                <animateMotion
                  dur="1.3s"
                  repeatCount="indefinite"
                  path={`M ${layout[unit].x} ${layout[unit].y} L ${layout[spotlight.unit].x} ${layout[spotlight.unit].y}`}
                />
              </circle>
            ))}
          {!reducedMotion &&
            spotlight.effect.map((unit) => (
              <circle key={`effect-dot-${unit}`} r="6" className="ripple-dot effect">
                <animateMotion
                  dur="1.3s"
                  repeatCount="indefinite"
                  path={`M ${layout[spotlight.unit].x} ${layout[spotlight.unit].y} L ${layout[unit].x} ${layout[unit].y}`}
                />
              </circle>
            ))}
        </g>
      )}

      {labels.map((label) => {
        const point = layout[label]
        const on = state[unitIndex(label)] === 1
        return (
          <g
            key={label}
            data-unit={label}
            className={`friend${on ? ' is-on' : ''}${lit === label ? ' is-lit' : ''}`}
            transform={`translate(${point.x} ${point.y})`}
            style={{ cursor: interactive || onAsk ? 'pointer' : 'default' }}
            onPointerEnter={() => onAsk?.(label)}
            onClick={() => {
              onAsk?.(label)
              if (interactive && onToggle) onToggle(unitIndex(label))
            }}
          >
            <circle className="friend-core" r={compact ? 28 : 34} />
            <text textAnchor="middle" dominantBaseline="central" className="friend-letter">
              {label}
            </text>
          </g>
        )
      })}

      {pinging && !reducedMotion && (
        <circle r="14" className="ping-orb" pointerEvents="none">
          <animateMotion
            dur={networkKey === 'recurrent' ? '3.6s' : '2.2s'}
            fill="freeze"
            path={pingRoute(networkKey)}
          />
        </circle>
      )}
    </svg>
  )
}
