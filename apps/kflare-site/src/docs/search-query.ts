export interface SearchEntry {
  href: string;
  title: string;
  group: string;
  text: string;
  keywords?: string;
}

/** Ranks entries matching every whitespace-separated token in query. */
export function searchDocs(
  entries: readonly SearchEntry[],
  query: string,
  limit = 10,
): SearchEntry[] {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return [];
  const tokens = normalized.split(/\s+/);

  const scored: { entry: SearchEntry; score: number; index: number }[] = [];
  for (let index = 0; index < entries.length; index++) {
    const entry = entries[index]!;
    const title = entry.title.toLowerCase();
    const group = entry.group.toLowerCase();
    const text = entry.text.toLowerCase();
    const keywords = (entry.keywords ?? '').toLowerCase();
    const haystack = `${title} ${group} ${text} ${keywords}`;

    if (!tokens.every((t) => haystack.includes(t))) continue;

    let score = 0;
    if (title === normalized) score += 100;
    else if (title.startsWith(normalized)) score += 60;
    else if (title.includes(normalized)) score += 35;

    for (const t of tokens) {
      if (title.includes(t)) score += 20;
      if (keywords.includes(t)) score += 12;
      if (group.includes(t)) score += 8;
      if (text.includes(t)) score += 4;
    }

    scored.push({ entry, score, index });
  }

  scored.sort((a, b) => b.score - a.score || a.index - b.index);
  return scored.slice(0, limit).map((s) => s.entry);
}
