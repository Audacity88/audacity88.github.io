export type RankedCommand = {
  name: string;
  description: string;
};

function matchRank(command: RankedCommand, query: string): number {
  const name = command.name.toLowerCase();
  const description = command.description.toLowerCase();
  if (name === query) return 0;
  if (name.startsWith(query)) return 1;
  if (name.includes(query)) return 2;
  if (description.includes(query)) return 3;
  return Number.POSITIVE_INFINITY;
}

/** Rank exact and prefix command-name matches ahead of description matches. */
export function rankCommands<T extends RankedCommand>(commands: T[], query: string): T[] {
  const q = query.toLowerCase().trim();
  if (!q) return commands;
  return commands
    .map((command, index) => ({ command, index, rank: matchRank(command, q) }))
    .filter((entry) => Number.isFinite(entry.rank))
    .sort((a, b) => a.rank - b.rank || a.index - b.index)
    .map((entry) => entry.command);
}
