import { formatNumber, getNetwork, getState } from './data'
import type { Distinction, NetworkKey, StateTuple, UnitLabel } from './types'

function unitsIn(label: string): UnitLabel[] {
  return [...label.toUpperCase()].filter((char): char is UnitLabel => char === 'A' || char === 'B' || char === 'C')
}

function words(units: UnitLabel[]): string {
  if (units.length === 0) return 'nobody'
  if (units.length === 1) return units[0]
  if (units.length === 2) return `${units[0]} and ${units[1]}`
  return 'A, B, and C'
}

export function distinctionsFor(network: NetworkKey, state: StateTuple): Distinction[] {
  const row = getState(getNetwork(network), state)
  if (row.complexes.length === 0) return row.whole.distinctions
  return row.complexes.flatMap((complex) => complex.distinctions)
}

export function spotlightFor(network: NetworkKey, state: StateTuple, unit: UnitLabel) {
  const distinctions = distinctionsFor(network, state)
  const match =
    distinctions.find((item) => item.mechanism.toUpperCase() === unit) ??
    distinctions.find((item) => item.mechanism.toUpperCase().includes(unit))
  if (!match) {
    return {
      unit,
      cause: [] as UnitLabel[],
      effect: [] as UnitLabel[],
      text: `${unit} does not get its own cause-and-effect story in this state.`,
    }
  }
  const cause = unitsIn(match.cause)
  const effect = unitsIn(match.effect)
  return {
    unit,
    cause,
    effect,
    text: `${unit} asks two questions. Who made me like this? ${words(cause)}. Who do I change next? ${words(effect)}.`,
  }
}

export function pairSpotlight(network: NetworkKey, state: StateTuple) {
  const a = spotlightFor(network, state, 'A')
  const b = spotlightFor(network, state, 'B')
  return {
    unit: 'A' as UnitLabel,
    cause: [...new Set([...a.cause, ...b.cause])],
    effect: [...new Set([...a.effect, ...b.effect])],
    text: `A and B, together: ${a.text} ${b.text}`,
  }
}

function pairPhi(state: StateTuple): number {
  const row = getState(getNetwork('fig1a'), state)
  const candidate = row.candidates.find((item) => item.unit_labels.join('') === 'AB')
  if (!candidate) {
    throw new Error(`Missing A+B candidate for ${state.join('')}`)
  }
  return candidate.phi
}

export function whyPairBroke(state: StateTuple): string {
  const start = pairPhi([0, 1, 1])
  const flipped = pairPhi([1, 1, 1])
  const nextB = getState(getNetwork('fig1a'), [1, 1, 1]).next_on_probability[1]
  if (state[0] === 1 && state[1] === 1 && state[2] === 1) {
    return `A just flipped on. Before that, A looked to B and B looked to A, and the pair's togetherness was ${formatNumber(start)}. Now the same pair has togetherness ${formatNumber(flipped)}, so cutting between them loses nothing and the shared bubble is gone. B still has a ${formatNumber(nextB)} chance of being on next. The signals did not freeze. They stopped holding A and B together as a pair.`
  }
  return `A is off, and B and C are on. A looks to B, and B looks to A. Their shared togetherness is ${formatNumber(start)}, so cutting between them would lose something real. Flip A and that pair score falls to ${formatNumber(flipped)}.`
}
