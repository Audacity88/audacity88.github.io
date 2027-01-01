export type UnitLabel = 'A' | 'B' | 'C'
export type Bit = 0 | 1
export type StateTuple = [Bit, Bit, Bit]
export type NetworkKey = 'feedforward' | 'recurrent' | 'fig1a'

export interface Edge {
  source: UnitLabel
  target: UnitLabel
  weight?: number
  copy_probability?: number
}

export interface Distinction {
  mechanism: string
  cause: string
  effect: string
  phi: number
}

export interface ExcludedCandidate {
  unit_labels: UnitLabel[]
  phi: number
}

export interface ComplexRecord {
  unit_labels: UnitLabel[]
  phi: number
  big_phi: number
  distinctions_count: number
  relations_count: number
  distinctions: Distinction[]
  excluded: ExcludedCandidate[]
}

export interface WholeCandidate {
  unit_labels: UnitLabel[]
  is_complex: boolean
  phi: number
  big_phi: number
  distinctions_count: number
  relations_count: number
  distinctions: Distinction[]
}

export interface CandidateScore {
  unit_labels: UnitLabel[]
  phi: number
}

export interface StateRecord {
  state: StateTuple
  next_on_probability: [number, number, number]
  complexes: ComplexRecord[]
  ties: number
  whole: WholeCandidate
  candidates: CandidateScore[]
}

export interface NetworkRecord {
  key: NetworkKey
  title: string
  unit_labels: UnitLabel[]
  connectivity: number[][]
  edges: Edge[]
  states: StateRecord[]
}

export interface SiteMetadata {
  pyphi_version: string
  pyphi_commit: string
  python_version: string
  formalism: string
  mip_search: string
  rounding_decimals: number
  notation: string
  reproduce: string
}

export interface SiteData {
  metadata: SiteMetadata
  networks: NetworkRecord[]
}

export interface Selection {
  network: NetworkKey
  state: StateTuple
}
