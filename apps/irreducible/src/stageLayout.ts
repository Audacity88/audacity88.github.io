import type { Edge, NetworkKey, UnitLabel } from './types'

export interface Point {
  x: number
  y: number
}

export const LAYOUTS: Record<NetworkKey, Record<UnitLabel, Point>> = {
  feedforward: { A: { x: 110, y: 156 }, B: { x: 260, y: 156 }, C: { x: 410, y: 156 } },
  recurrent: { A: { x: 260, y: 84 }, B: { x: 400, y: 236 }, C: { x: 120, y: 236 } },
  fig1a: { A: { x: 150, y: 126 }, B: { x: 370, y: 126 }, C: { x: 260, y: 256 } },
}

export function edgeKey(edge: Edge): string {
  return `${edge.source}-${edge.target}`
}

export function edgePath(from: Point, to: Point, self: boolean, bend: number): string {
  if (self) {
    return `M ${from.x - 16} ${from.y - 28} C ${from.x - 42} ${from.y - 68}, ${from.x + 42} ${from.y - 68}, ${from.x + 16} ${from.y - 28}`
  }
  const dx = to.x - from.x
  const dy = to.y - from.y
  const len = Math.hypot(dx, dy) || 1
  const nx = -dy / len
  const ny = dx / len
  const startX = from.x + (dx / len) * 36
  const startY = from.y + (dy / len) * 36
  const endX = to.x - (dx / len) * 40
  const endY = to.y - (dy / len) * 40
  const cx = (startX + endX) / 2 + nx * bend
  const cy = (startY + endY) / 2 + ny * bend
  return `M ${startX} ${startY} Q ${cx} ${cy} ${endX} ${endY}`
}

export function pingRoute(network: NetworkKey): string {
  const layout = LAYOUTS[network]
  if (network === 'feedforward') {
    return `M ${layout.A.x} ${layout.A.y} L ${layout.B.x} ${layout.B.y} L ${layout.C.x} ${layout.C.y} L 500 ${layout.C.y}`
  }
  if (network === 'recurrent') {
    return `M ${layout.A.x} ${layout.A.y} L ${layout.B.x} ${layout.B.y} L ${layout.C.x} ${layout.C.y} L ${layout.A.x} ${layout.A.y} L ${layout.B.x} ${layout.B.y} L ${layout.C.x} ${layout.C.y} L ${layout.A.x} ${layout.A.y}`
  }
  return `M ${layout.A.x} ${layout.A.y} L ${layout.B.x} ${layout.B.y} L ${layout.A.x} ${layout.A.y} L ${layout.C.x} ${layout.C.y}`
}

export function pingStops(network: NetworkKey): UnitLabel[] {
  if (network === 'feedforward') return ['A', 'B', 'C']
  if (network === 'recurrent') return ['A', 'B', 'C', 'A', 'B', 'C', 'A']
  return ['A', 'B', 'A', 'C']
}
