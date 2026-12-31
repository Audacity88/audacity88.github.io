const editor = document.getElementById('grid-editor');
const example = document.getElementById('example');
const another = document.getElementById('another');
const original = rows.join('');
let missed = [];
let current = 0;
function showExample() {
  const count = missed.length;
  document.getElementById('coverage').textContent = count
    ? `${256-count} of 256 patterns covered. Miss ${current+1} of ${count} needs at least two changes:`
    : 'All 256 patterns match within one square.';
  example.hidden = !count;
  another.hidden = count < 2;
  if (!count) return;
  const bits = missed[current].toString(2).padStart(8,'0');
  example.setAttribute('aria-label', `Missed drawing, one means selected. Top row ${bits.slice(0,4)}, bottom row ${bits.slice(4)}.`);
  example.replaceChildren(...[...bits].map(bit => {
    const tile = document.createElement('span');
    tile.classList.toggle('on', bit === '1');
    return tile;
  }));
}
function checkGrid() {
  showMatch();
  Array.from(editor.children).forEach((tile,index) => {
    tile.setAttribute('aria-pressed', grid[index] === '1');
    tile.classList.toggle('changed', grid[index] !== original[index]);
  });
  const covered = new Set();
  for (const positions of windows) {
    const bits = positions.map(tileAt);
    const exact = parseInt(bits.join(''),2);
    covered.add(exact);
    for (let bit = 0; bit < 8; bit++) covered.add(exact ^ (1 << bit));
  }
  missed = Array.from({length:256},(_,index) => index).filter(number => !covered.has(number));
  current = 0;
  showExample();
}
grid.forEach((value,index) => {
  const tile = document.createElement('button');
  tile.setAttribute('aria-label', `Row ${1+Math.floor(index/9)}, column ${1+index%9}`);
  tile.onclick = () => {
    grid[index] = grid[index] === '1' ? '0' : '1';
    checkGrid();
  };
  editor.append(tile);
});
another.onclick = () => {
  current = (current + 1) % missed.length;
  showExample();
};
document.getElementById('reset-grid').onclick = () => {
  grid.splice(0,grid.length,...original);
  checkGrid();
};
checkGrid();
