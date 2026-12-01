export interface CommandItem {
  id: string;
  label: string;
  group: string;
  hint?: string;
  shortcut?: string;
  keywords?: string[];
  run: () => void;
}

/**
 * Ranking for the command palette: exact match wins, then prefix, then
 * substring, then a subsequence score that rewards consecutive characters.
 */
export function fuzzyScore(query: string, text: string): number {
  const needle = query.trim().toLowerCase();
  const haystack = text.toLowerCase();
  if (!needle) return 0;
  if (haystack === needle) return 1200;
  if (haystack.startsWith(needle)) return 1000 - haystack.length;

  const direct = haystack.indexOf(needle);
  if (direct !== -1) return 800 - direct;

  let cursor = 0;
  let score = 0;
  let streak = 0;
  for (const character of needle) {
    const found = haystack.indexOf(character, cursor);
    if (found === -1) return -1;
    score += 12;
    if (found === cursor) {
      streak += 1;
      score += streak * 5;
    } else {
      streak = 0;
    }
    cursor = found + 1;
  }
  return score - haystack.length * 0.05;
}

export function rankCommands(commands: CommandItem[], query: string): CommandItem[] {
  if (!query.trim()) return commands;

  return commands
    .map((command) => {
      const candidates = [command.label, command.hint ?? '', command.group, ...(command.keywords ?? [])];
      const score = Math.max(...candidates.map((candidate) => fuzzyScore(query, candidate)));
      return { command, score };
    })
    .filter((entry) => entry.score > -1)
    .sort((a, b) => b.score - a.score || a.command.label.localeCompare(b.command.label))
    .map((entry) => entry.command);
}

export function groupCommands(commands: CommandItem[]): Array<{ group: string; items: CommandItem[] }> {
  const groups: Array<{ group: string; items: CommandItem[] }> = [];
  for (const command of commands) {
    const existing = groups.find((entry) => entry.group === command.group);
    if (existing) existing.items.push(command);
    else groups.push({ group: command.group, items: [command] });
  }
  return groups;
}
