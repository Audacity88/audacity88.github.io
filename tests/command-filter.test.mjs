import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { rankCommands } from '../src/lib/command-filter.ts';

const commands = [
  { name: 'experience', description: 'View work experience' },
  { name: 'work', description: 'View the work with me page' },
  { name: 'projects', description: 'Jump to projects section' },
  { name: 'contact', description: 'Jump to contact section' },
];

test('exact and prefix command names rank ahead of description matches', () => {
  const ranked = rankCommands(commands, 'work');
  assert.equal(ranked[0]?.name, 'work');
  assert.deepEqual(ranked.map((command) => command.name), ['work', 'experience']);
});

test('an exact command name ranks ahead of a longer prefix match', () => {
  const ranked = rankCommands(
    [
      { name: 'workshop', description: 'Open the workshop' },
      { name: 'work', description: 'View the work with me page' },
    ],
    'work',
  );
  assert.equal(ranked[0]?.name, 'work');
});

test('the command palette uses ranked filtering so :work opens work with me', () => {
  const palette = readFileSync(new URL('../src/components/CommandPalette.astro', import.meta.url), 'utf8');
  assert.match(palette, /rankCommands/);
  assert.match(palette, /name: 'work'/);
  assert.match(palette, /work-with-me\//);
});
