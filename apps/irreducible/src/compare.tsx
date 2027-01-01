export function AiBrainCompare({ reducedMotion }: { reducedMotion: boolean }) {
  const layers = [0, 1, 2, 3]
  const brainNodes = [
    { x: 168, y: 78 },
    { x: 292, y: 62 },
    { x: 368, y: 128 },
    { x: 318, y: 206 },
    { x: 196, y: 214 },
    { x: 148, y: 142 },
  ]
  const brainLoops = [
    'M 168 78 C 220 28, 280 30, 292 62',
    'M 292 62 C 350 70, 390 96, 368 128',
    'M 368 128 C 390 176, 350 214, 318 206',
    'M 318 206 C 270 236, 220 236, 196 214',
    'M 196 214 C 140 196, 118 160, 148 142',
    'M 148 142 C 130 100, 140 78, 168 78',
    'M 168 78 C 230 120, 300 150, 318 206',
    'M 292 62 C 250 120, 190 160, 196 214',
    'M 148 142 C 220 150, 300 140, 368 128',
  ]

  return (
    <div className="pair">
      <article className="card">
        <h3>Feedforward AI</h3>
        <svg className="stage-svg" viewBox="0 0 520 280" role="img" aria-label="Feedforward AI waves firing left to right">
          {layers.slice(0, -1).map((layer) =>
            [0, 1, 2].flatMap((from) =>
              [0, 1, 2].map((to) => (
                <line
                  key={`${layer}-${from}-${to}`}
                  x1={88 + layer * 110}
                  y1={60 + from * 80}
                  x2={52 + (layer + 1) * 110}
                  y2={60 + to * 80}
                  className="ai-wire"
                />
              )),
            ),
          )}
          {layers.map((layer) =>
            [0, 1, 2].map((row) => (
              <circle
                key={`${layer}-${row}`}
                className={`ai-node wave-${layer}`}
                cx={70 + layer * 110}
                cy={60 + row * 80}
                r="18"
              />
            )),
          )}
          {!reducedMotion &&
            [0, 1, 2].map((row) => (
              <circle key={`exit-${row}`} r="5" className="pulse">
                <animateMotion
                  dur="1.8s"
                  begin={`${row * 0.12}s`}
                  repeatCount="indefinite"
                  path={`M 70 ${60 + row * 80} L 180 ${60 + row * 80} L 290 ${60 + row * 80} L 400 ${60 + row * 80} L 500 ${60 + row * 80}`}
                />
              </circle>
            ))}
        </svg>
        <p className="caption">Waves fire left to right and leave. No arrow ever comes back, so no team bubble forms.</p>
      </article>

      <article className="card">
        <h3>Recurrent brain</h3>
        <svg className="stage-svg" viewBox="0 0 520 280" role="img" aria-label="Recurrent brain with echoing loops">
          <ellipse className="team-bubble brain-halo" cx="258" cy="140" rx="168" ry="108" fill="#ffb703" />
          {brainLoops.map((path) => (
            <path key={path} className="brain-wire" d={path} />
          ))}
          {!reducedMotion &&
            brainLoops.slice(0, 4).map((path, index) => (
              <circle key={path} r={index % 2 === 0 ? 5 : 4} className="pulse">
                <animateMotion dur={`${2.1 + index * 0.25}s`} repeatCount="indefinite" path={path} />
              </circle>
            ))}
          {brainNodes.map((node) => (
            <circle key={`${node.x}-${node.y}`} className="friend-core is-brain" cx={node.x} cy={node.y} r="18" />
          ))}
        </svg>
        <p className="caption">Pulses bounce, echo, and stay inside. A glowing team bubble holds the mess together.</p>
      </article>
    </div>
  )
}
