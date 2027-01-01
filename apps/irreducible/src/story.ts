import { formatNumber, getNetwork, getState } from './data'
import type { NetworkKey, StateRecord, StateTuple, UnitLabel } from './types'

export const FRIENDLY_NAME: Record<NetworkKey, string> = {
  feedforward: 'One-Way Line',
  recurrent: 'Feedback Loop',
  fig1a: 'Mini-Brain',
}

export function teamPhrase(units: readonly UnitLabel[]): string {
  if (units.length === 1) return `${units[0]} is on its own`
  if (units.length === 2) return `${units[0]} and ${units[1]}`
  return 'A, B, and C'
}

export function togetherness(row: StateRecord): number {
  if (row.complexes.length === 0) return 0
  return Math.max(...row.complexes.map((complex) => complex.phi))
}

export function captionFor(network: NetworkKey, state: StateTuple, previous?: StateTuple): string {
  const row = getState(getNetwork(network), state)

  if (network === 'feedforward') {
    return 'Messages only go one way. Nobody talks back, so there is no team bubble.'
  }

  if (network === 'recurrent') {
    return 'A, B, and C pass messages in a circle. They form one team!'
  }

  const flippedA =
    previous && previous[0] === 0 && state[0] === 1 && previous[1] === 1 && previous[2] === 1 && state[1] === 1 && state[2] === 1

  if (flippedA) {
    return 'Flipping A broke their teamwork — now all three are on their own!'
  }

  if (row.complexes.length === 3) {
    return 'Nobody is holding a team together. Each friend is on their own.'
  }

  const pair = row.complexes.find((complex) => complex.unit_labels.length === 2)
  const solo = row.complexes.find((complex) => complex.unit_labels.length === 1)
  if (pair && solo) {
    return `${pair.unit_labels[0]} and ${pair.unit_labels[1]} are talking back and forth — they form one team! ${solo.unit_labels[0]} has its own little bubble.`
  }

  return 'Watch the bubbles to see who is working as a team.'
}

export function scoreLabel(network: NetworkKey, state: StateTuple): string {
  const row = getState(getNetwork(network), state)
  if (row.complexes.length === 0) return 'Togetherness 0'
  if (row.complexes.length === 1) return `Togetherness ${formatNumber(row.complexes[0].phi)}`
  return row.complexes
    .map((complex) => {
      const name = complex.unit_labels.length === 1
        ? `${complex.unit_labels[0]}'s bubble`
        : `${complex.unit_labels.join(' and ')}'s bubble`
      return `${name} ${formatNumber(complex.phi)}`
    })
    .join(' · ')
}
