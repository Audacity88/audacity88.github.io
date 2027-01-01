import raw from './data/site_data.json'
import type { NetworkKey, NetworkRecord, SiteData, StateRecord, StateTuple } from './types'

export const siteData = raw as SiteData

export const NETWORK_ORDER: NetworkKey[] = ['feedforward', 'recurrent', 'fig1a']

export function getNetwork(key: NetworkKey): NetworkRecord {
  const network = siteData.networks.find((item) => item.key === key)
  if (!network) {
    throw new Error(`Missing network ${key}`)
  }
  return network
}

export function stateKey(state: StateTuple): string {
  return state.join('')
}

export function getState(network: NetworkRecord, state: StateTuple): StateRecord {
  const row = network.states.find((item) => stateKey(item.state) === stateKey(state))
  if (!row) {
    throw new Error(`Missing state ${stateKey(state)} on ${network.key}`)
  }
  return row
}

export function letterState(state: StateTuple): string {
  return state.map((bit, index) => {
    const label = siteData.networks[0].unit_labels[index]
    return bit === 1 ? label : label.toLowerCase()
  }).join('')
}

export function formatState(state: StateTuple): string {
  return `(${state.join(', ')})`
}

export function formatUnits(units: readonly string[]): string {
  return `{${units.join(', ')}}`
}

export function formatNumber(value: number): string {
  if (Object.is(value, -0) || value === 0) return '0'
  const fixed = value.toFixed(siteData.metadata.rounding_decimals)
  return fixed.replace(/0+$/, '').replace(/\.$/, '')
}

export function sameUnits(a: readonly string[], b: readonly string[]): boolean {
  return a.length === b.length && a.every((unit, index) => unit === b[index])
}
