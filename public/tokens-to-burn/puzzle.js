const rows = ['110100001', '101011101', '001011110', '010100010'];
const grid = [...rows.join('')];
const tileAt = position => grid[(Math.floor(position / 12) % 4) * 9 + (position % 12) % 9];
const offsets = [0, 1, 2, 3, 12, 13, 14, 15];
const board = document.querySelector('.board');
const piece = document.querySelector('.piece');
const pattern = [...'10010110'];
const windows = [];
for (let row = 0; row < 5; row++) {
  for (let column = 0; column < 12; column++) {
    const tile = document.createElement('span');
    tile.classList.toggle('copy', row >= 4 || column >= 9);
    board.append(tile);
    if (row < 4 && column < 9) windows.push(offsets.map(offset => row * 12 + column + offset));
  }
}

function showMatch() {
  const misses = positions => positions.filter((position, index) => tileAt(position) !== pattern[index]);
  const best = windows.reduce((prev, next) => misses(next).length < misses(prev).length ? next : prev);
  const wrong = misses(best);
  Array.from(board.children).forEach((tile, index) => {
    tile.classList.toggle('on', tileAt(index) === '1');
    tile.classList.toggle('found', best.includes(index));
    tile.classList.toggle('wrong', wrong.includes(index));
  });
  const mismatch = best.indexOf(wrong[0]);
  const output = document.querySelector('output');
  if (wrong.length > 1) output.textContent = `Closest match: ${wrong.length} squares off.`;
  else if (wrong.length === 1) output.textContent = `One off: ${mismatch < 4 ? 'top' : 'bottom'} row, tile ${1 + mismatch % 4}.`;
  else output.textContent = 'Exact match!';
}
pattern.forEach((value, index) => {
  const button = document.createElement('button');
  button.type = 'button';
  button.setAttribute('aria-label', `${index < 4 ? 'Top' : 'Bottom'} row, tile ${1 + index % 4}`);
  button.setAttribute('aria-pressed', value === '1');
  button.onclick = () => {
    pattern[index] = pattern[index] === '1' ? '0' : '1';
    button.setAttribute('aria-pressed', pattern[index] === '1');
    showMatch();
  };
  piece.append(button);
});
showMatch();
