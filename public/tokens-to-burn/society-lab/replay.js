const scenario = document.getElementById('scenario');
const timeline = document.getElementById('timeline');
const play = document.getElementById('play');
const jump = document.getElementById('next-death');
scenarios.forEach(({seed,split},index) => scenario.add(new Option(`${index+1}. Seed ${seed}, ${split} supplies`,index)));
for (const mode of modes) {
  const replay = document.getElementById('replay-' + mode);
  for (let index = 0; index < 32; index++) replay.append(document.createElement('i'));
}

let timer = null;
let deathTicks = [];
function drawReplay() {
  const run = scenarios[scenario.value];
  const tick = timeline.valueAsNumber;
  document.getElementById('tick').textContent = tick;
  for (const mode of modes) {
    const lost = run[mode].filter(([time]) => time <= tick);
    const spots = document.getElementById('replay-' + mode).children;
    Array.from(spots).forEach((spot,index) => spot.classList.toggle('lost', lost.some(([,agent]) => agent === index)));
    document.getElementById('alive-' + mode).textContent = `${32 - lost.length} alive`;
  }
  const latest = deathTicks.filter(time => time <= tick).pop();
  const events = modes.flatMap(mode => run[mode].filter(([time]) => time === latest).map(([,agent]) => `A${String(agent).padStart(2,'0')} died with chat ${mode}`));
  document.getElementById('event').textContent = latest ? `Tick ${latest}: ${events.join('; ')}.` : 'All 32 villagers are alive in both runs.';
  jump.textContent = !latest || latest === deathTicks.at(-1) ? 'First death' : 'Next death';
  play.textContent = timer !== null ? 'Pause' : tick === 240 ? 'Replay' : 'Play';
}
function pauseReplay() {
  clearInterval(timer);
  timer = null;
  drawReplay();
}
function selectRun() {
  const run = scenarios[scenario.value];
  deathTicks = [...new Set([...run.on,...run.off].map(([time]) => time))].sort((left,right) => left-right);
  const totals = document.getElementById('totals');
  totals.replaceChildren();
  ['Trades','Gifts','Raid attempts','Deaths'].forEach((label,index) => {
    const row = totals.insertRow();
    const heading = document.createElement('th');
    heading.scope = 'row';
    heading.textContent = label;
    row.append(heading);
    for (const count of run.totals[index] ?? [run.on.length,run.off.length]) row.insertCell().textContent = count;
  });
  pauseReplay();
}
scenario.onchange = selectRun;
timeline.oninput = pauseReplay;
jump.onclick = () => {
  timeline.value = deathTicks.find(time => time > timeline.valueAsNumber) ?? deathTicks[0];
  pauseReplay();
};
play.onclick = () => {
  if (timer !== null) return pauseReplay();
  if (timeline.valueAsNumber === 240) timeline.value = 0;
  timer = setInterval(() => {
    timeline.stepUp();
    if (timeline.valueAsNumber === 240) pauseReplay();
    else drawReplay();
  }, 60);
  drawReplay();
};
window.addEventListener('pagehide', pauseReplay);
selectRun();
