import { useEffect, useState } from 'react'
import {
  NETWORK_ORDER,
  formatNumber,
  formatState,
  formatUnits,
  getNetwork,
  getState,
  letterState,
  siteData,
} from './data'
import { AiBrainCompare } from './compare'
import { PYPHI_SNIPPET } from './pyphiSnippet'
import { Stage } from './Stage'
import { pairSpotlight, spotlightFor, whyPairBroke } from './spotlight'
import { FRIENDLY_NAME, captionFor, scoreLabel } from './story'
import { applyTheme, readTheme, type Theme } from './theme'
import type { Bit, NetworkKey, StateTuple, UnitLabel } from './types'

const SCENE2_START: Record<NetworkKey, StateTuple> = {
  feedforward: [0, 0, 0],
  recurrent: [1, 1, 1],
  fig1a: [0, 1, 1],
}

function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false)
  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setReduced(media.matches)
    update()
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [])
  return reduced
}

function sameState(a: StateTuple, b: StateTuple): boolean {
  return a[0] === b[0] && a[1] === b[1] && a[2] === b[2]
}

export default function App() {
  const reducedMotion = useReducedMotion()
  const [theme, setTheme] = useState<Theme>(() => readTheme())

  useEffect(() => {
    applyTheme(theme, false)
    const meta = document.querySelector('meta[name="theme-color"]')
    if (meta) meta.setAttribute('content', theme === 'dark' ? '#10141c' : '#fff6e8')
  }, [theme])

  function chooseTheme(next: Theme) {
    setTheme(next)
    applyTheme(next, true)
  }
  const [lineCuts, setLineCuts] = useState<string[]>([])
  const [loopCuts, setLoopCuts] = useState<string[]>([])
  const [toyCuts, setToyCuts] = useState<string[]>([])
  const [toyNetwork, setToyNetwork] = useState<NetworkKey>('fig1a')
  const [toyState, setToyState] = useState<StateTuple>([0, 1, 1])
  const [previousState, setPreviousState] = useState<StateTuple | undefined>(undefined)
  const [bubbleMood, setBubbleMood] = useState<'idle' | 'stretch' | 'pop' | 'merge'>('idle')
  const [ask, setAsk] = useState<UnitLabel | 'AB' | null>(null)
  const [linePing, setLinePing] = useState(0)
  const [loopPing, setLoopPing] = useState(0)
  const [toyPing, setToyPing] = useState(0)
  const [lineBeat, setLineBeat] = useState(false)
  const [loopBeat, setLoopBeat] = useState(false)
  const [pingNote, setPingNote] = useState('Hit Ping A and watch a message travel.')
  const [copied, setCopied] = useState(false)

  const toy = getNetwork(toyNetwork)
  const toyRow = getState(toy, toyState)
  const caption = captionFor(toyNetwork, toyState, previousState)
  const line = getNetwork('feedforward')
  const loop = getNetwork('recurrent')
  const lineRow = getState(line, [1, 1, 1])
  const loopRow = getState(loop, [1, 1, 1])
  const magicReady = toyNetwork === 'fig1a' && sameState(toyState, [0, 1, 1])
  const spot = ask === 'AB' ? pairSpotlight(toyNetwork, toyState) : ask ? spotlightFor(toyNetwork, toyState, ask) : null

  useEffect(() => {
    if (!lineBeat) return
    const timer = window.setInterval(() => setLinePing((value) => value + 1), reducedMotion ? 1600 : 3200)
    return () => window.clearInterval(timer)
  }, [lineBeat, reducedMotion])

  useEffect(() => {
    if (!loopBeat) return
    const timer = window.setInterval(() => setLoopPing((value) => value + 1), reducedMotion ? 2200 : 4600)
    return () => window.clearInterval(timer)
  }, [loopBeat, reducedMotion])

  function chooseToy(network: NetworkKey) {
    setToyNetwork(network)
    setToyState(SCENE2_START[network])
    setPreviousState(undefined)
    setToyCuts([])
    setAsk(null)
    setBubbleMood('idle')
  }

  function applyToyState(next: StateTuple, mood: 'idle' | 'stretch' | 'pop' | 'merge') {
    const before = getState(toy, toyState).complexes.map((complex) => complex.unit_labels.join('')).join('|')
    const after = getState(toy, next).complexes.map((complex) => complex.unit_labels.join('')).join('|')
    setPreviousState(toyState)
    setToyState(next)
    setBubbleMood(mood === 'idle' ? (before === after ? 'idle' : after.split('|').length > before.split('|').length ? 'pop' : 'merge') : mood)
  }

  function flipToy(index: number) {
    const next = [...toyState] as StateTuple
    next[index] = (next[index] === 1 ? 0 : 1) as Bit
    if (toyNetwork === 'fig1a' && sameState(toyState, [0, 1, 1]) && sameState(next, [1, 1, 1])) {
      playMagic()
      return
    }
    applyToyState(next, 'idle')
  }

  function playMagic() {
    setToyNetwork('fig1a')
    setToyCuts([])
    setToyState([0, 1, 1])
    setPreviousState(undefined)
    setBubbleMood('stretch')
    window.setTimeout(() => {
      setPreviousState([0, 1, 1])
      setToyState([1, 1, 1])
      setBubbleMood('pop')
      window.setTimeout(() => setBubbleMood('idle'), reducedMotion ? 80 : 900)
    }, reducedMotion ? 80 : 780)
  }

  function replayMagic() {
    setToyNetwork('fig1a')
    setToyCuts([])
    setToyState([0, 1, 1])
    setPreviousState(undefined)
    setBubbleMood('merge')
    window.setTimeout(() => playMagic(), reducedMotion ? 120 : 900)
  }

  function toggleCut(list: string[], key: string, setter: (next: string[]) => void) {
    setter(list.includes(key) ? list.filter((item) => item !== key) : [...list, key])
  }

  async function copySnippet() {
    await navigator.clipboard.writeText(PYPHI_SNIPPET)
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1400)
  }

  return (
    <div className="shell">
      <div className="topbar">
        <a className="brand" href="#top">Irreducible</a>
        <div className="theme-toggle" role="group" aria-label="Color theme">
          <button type="button" aria-pressed={theme === 'light'} onClick={() => chooseTheme('light')}>
            Light
          </button>
          <button type="button" aria-pressed={theme === 'dark'} onClick={() => chooseTheme('dark')}>
            Dark
          </button>
        </div>
      </div>
    <div className="page" id="top">
      <header className="hero">
        <p className="eyebrow">A tiny story about teams</p>
        <h1>Are these three friends one team, or just standing in a line?</h1>
        <p className="lede">
          Ping a friend. Snip a wire. Watch the bubbles breathe, split, and pop. A team is a group that holds onto its own story.
        </p>
        <a className="jump" href="#toy">Play with the friends</a>
      </header>

      <section className="scene" id="scene-1">
        <p className="eyebrow">Scene 1</p>
        <h2>Dominoes vs. a circle of friends</h2>
        <p className="lede">Click any wire to snip it. Click it again to heal it. Then ping A and watch where the light goes.</p>
        <div className="pair">
          <article className="card">
            <h3>One-Way Line</h3>
            <Stage
              networkKey="feedforward"
              edges={line.edges}
              state={[1, 1, 1]}
              complexes={lineRow.complexes.map((complex) => complex.unit_labels)}
              cutEdges={lineCuts}
              reducedMotion={reducedMotion}
              pingId={linePing}
              onSnip={(key) => toggleCut(lineCuts, key, setLineCuts)}
              onPingNote={setPingNote}
            />
            <p className="score">Togetherness {formatNumber(lineRow.complexes[0]?.phi ?? 0)}</p>
            <p className="caption">
              {lineCuts.length > 0
                ? 'Snip! There was no team bubble to begin with, so the line just shrugs.'
                : 'Nobody talks back, so there is no team bubble.'}
            </p>
            <div className="magic">
              <button className="big-btn" type="button" onClick={() => setLinePing((value) => value + 1)}>Ping A!</button>
              <button className="big-btn" type="button" aria-pressed={lineBeat} onClick={() => setLineBeat((value) => !value)}>
                {lineBeat ? 'Stop the heartbeat' : 'Keep a heartbeat'}
              </button>
              {lineCuts.length > 0 && (
                <button className="big-btn" type="button" onClick={() => setLineCuts([])}>Heal the wires</button>
              )}
            </div>
          </article>

          <article className="card">
            <h3>Feedback Loop</h3>
            <Stage
              networkKey="recurrent"
              edges={loop.edges}
              state={[1, 1, 1]}
              complexes={loopRow.complexes.map((complex) => complex.unit_labels)}
              cutEdges={loopCuts}
              reducedMotion={reducedMotion}
              pingId={loopPing}
              bubbleMood={loopCuts.length > 0 ? 'pop' : 'idle'}
              onSnip={(key) => toggleCut(loopCuts, key, setLoopCuts)}
              onPingNote={setPingNote}
            />
            <p className="score">
              {loopCuts.length > 0 ? 'The circle is broken' : `Togetherness ${formatNumber(loopRow.complexes[0].phi)}`}
            </p>
            <p className="caption">
              {loopCuts.length > 0
                ? 'Snip! The team bubble shudders and pops into little drifting bubbles.'
                : 'The messages come back around. A, B, and C form one team!'}
            </p>
            <div className="magic">
              <button className="big-btn" type="button" onClick={() => setLoopPing((value) => value + 1)}>Ping A!</button>
              <button className="big-btn" type="button" aria-pressed={loopBeat} onClick={() => setLoopBeat((value) => !value)}>
                {loopBeat ? 'Stop the heartbeat' : 'Keep a heartbeat'}
              </button>
              {loopCuts.length > 0 && (
                <button className="big-btn" type="button" onClick={() => setLoopCuts([])}>Heal the wires</button>
              )}
            </div>
          </article>
        </div>
        <p className="caption live">{pingNote}</p>
      </section>

      <section className="scene" id="toy">
        <p className="eyebrow">Scene 2</p>
        <h2>Flip the switches and watch the bubbles</h2>
        <p className="lede">Tap a friend to turn them on or off. Hover or ask a friend who made them this way, and who they change next.</p>

        <div className="picker" role="tablist" aria-label="Pick a group of friends">
          {NETWORK_ORDER.map((key) => (
            <button key={key} className="big-btn" type="button" aria-pressed={toyNetwork === key} onClick={() => chooseToy(key)}>
              {FRIENDLY_NAME[key]}
            </button>
          ))}
        </div>

        {toyNetwork === 'fig1a' && (
          <div className="magic">
            <p>Watch the magic trick: start with A off, then flip A.</p>
            <button className="big-btn accent" type="button" onClick={magicReady ? playMagic : () => chooseToy('fig1a')}>
              {magicReady ? 'Flip A!' : 'Start the magic trick'}
            </button>
            <button className="big-btn" type="button" onClick={replayMagic}>Replay the pop</button>
          </div>
        )}

        <div className="toy-card">
          <Stage
            networkKey={toyNetwork}
            edges={toy.edges}
            state={toyState}
            complexes={toyRow.complexes.map((complex) => complex.unit_labels)}
            interactive
            cutEdges={toyCuts}
            reducedMotion={reducedMotion}
            bubbleMood={bubbleMood}
            pingId={toyPing}
            spotlight={spot}
            onToggle={flipToy}
            onAsk={(unit) => setAsk(unit)}
            onSnip={(key) => toggleCut(toyCuts, key, setToyCuts)}
            onPingNote={setPingNote}
          />
          <p className="score">{toyCuts.length > 0 ? 'A wire is cut. This is a what-if picture.' : scoreLabel(toyNetwork, toyState)}</p>
          <p className="caption live">
            {toyCuts.length > 0
              ? 'The real scores on this page are for the uncut friends. Heal the wire to see them again.'
              : caption}
          </p>
          <div className="magic">
            <button className="big-btn" type="button" onClick={() => setToyPing((value) => value + 1)}>Ping A!</button>
            {(['A', 'B', 'C'] as UnitLabel[]).map((unit) => (
              <button key={unit} className="big-btn" type="button" aria-pressed={ask === unit} onClick={() => setAsk(ask === unit ? null : unit)}>
                Why {unit}?
              </button>
            ))}
            <button className="big-btn" type="button" aria-pressed={ask === 'AB'} onClick={() => setAsk(ask === 'AB' ? null : 'AB')}>
              Why A+B?
            </button>
            {toyCuts.length > 0 && (
              <button className="big-btn" type="button" onClick={() => setToyCuts([])}>Heal the wires</button>
            )}
          </div>
          {spot && <p className="caption live">{spot.text}</p>}
          {toyNetwork === 'fig1a' && <p className="caption">{whyPairBroke(toyState)}</p>}
          <p className="hint">Tap A, B, or C to flip them. Tap a wire to snip it. Hover a friend to spotlight cause and effect.</p>
        </div>
      </section>

      <section className="scene" id="scene-3">
        <p className="eyebrow">Scene 3</p>
        <h2>Why people care: AI vs. brains</h2>
        <AiBrainCompare reducedMotion={reducedMotion} />
        <p className="lede punch">
          IIT isn't measuring how smart a machine is—it's measuring whether the machine feels like one unified 'inside' from its own point of view.
        </p>
        <p className="lede">
          The one-way line on this page really does have togetherness 0. The loop really does hold one team, with togetherness 0.456009. Bigger machines are much harder to measure exactly.
        </p>
      </section>

      <details className="nerd">
        <summary>Nerd mode / Real PyPhi math</summary>
        <div className="nerd-body">
          <p>
            The friendly names map to the real computations. One-Way Line is the feedforward chain, Feedback Loop is the recurrent ring, and Mini-Brain is IIT 4.0 Fig. 1A.
            Togetherness is φₛ, the system integrated information. Φ is the structure score. A team bubble is a complex.
          </p>
          <p>
            Current toy: {FRIENDLY_NAME[toyNetwork]}, state {formatState(toyState)} · {letterState(toyState)}.
            Whole-system φₛ {formatNumber(toyRow.whole.phi)}, Φ {formatNumber(toyRow.whole.big_phi)},
            complex? {toyRow.whole.is_complex ? 'yes' : 'no'}.
          </p>
          {toyNetwork === 'feedforward' && (
            <p>
              The whole {'{A, B, C}'} has φₛ = {formatNumber(toyRow.whole.phi)}, so it is not a complex, even though the candidate Φ is {formatNumber(toyRow.whole.big_phi)}.
            </p>
          )}
          <h3>Complexes in this state</h3>
          {toyRow.complexes.length === 0 ? (
            <p>No complex.</p>
          ) : (
            <ul>
              {toyRow.complexes.map((complex) => (
                <li key={complex.unit_labels.join('')}>
                  {formatUnits(complex.unit_labels)} · φₛ {formatNumber(complex.phi)} · Φ {formatNumber(complex.big_phi)} ·
                  distinctions {complex.distinctions_count} · relations {complex.relations_count}
                  <ul>
                    {complex.distinctions.map((distinction) => (
                      <li key={`${distinction.mechanism}-${distinction.cause}-${distinction.effect}`}>
                        {distinction.mechanism} → cause {distinction.cause}, effect {distinction.effect}, φ_d {formatNumber(distinction.phi)}
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
            </ul>
          )}
          <h3>All eight states</h3>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>State</th>
                  <th>Complexes</th>
                  <th>φₛ</th>
                  <th>Φ</th>
                  <th>Whole φₛ</th>
                  <th>Whole Φ</th>
                </tr>
              </thead>
              <tbody>
                {toy.states.map((row) => (
                  <tr key={row.state.join('')}>
                    <td>{formatState(row.state)} · {letterState(row.state)}</td>
                    <td>{row.complexes.length === 0 ? 'none' : row.complexes.map((complex) => formatUnits(complex.unit_labels)).join(' + ')}</td>
                    <td>{row.complexes.length === 0 ? '0' : row.complexes.map((complex) => formatNumber(complex.phi)).join(', ')}</td>
                    <td>{row.complexes.length === 0 ? '0' : row.complexes.map((complex) => formatNumber(complex.big_phi)).join(', ')}</td>
                    <td>{formatNumber(row.whole.phi)}</td>
                    <td>{formatNumber(row.whole.big_phi)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="code-head">
            <p>PyPhi {siteData.metadata.pyphi_version}</p>
            <button className="big-btn" type="button" onClick={() => void copySnippet()}>
              {copied ? 'Copied' : 'Copy snippet'}
            </button>
          </div>
          <pre>{PYPHI_SNIPPET}</pre>
        </div>
      </details>
    </div>
    </div>
  )
}
