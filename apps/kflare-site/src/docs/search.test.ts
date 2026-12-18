import { describe, expect, it } from 'vitest';
import { KIND_COUNT } from '../content.ts';
import { renderDocs } from '../entry-server.tsx';
import { buildSearchIndex, searchDocs } from './search.ts';

describe('buildSearchIndex', () => {
  const index = buildSearchIndex();
  const docs = new Map(
    renderDocs().map(({ path, html }) => [
      path,
      new DOMParser().parseFromString(`<!doctype html><body>${html}</body>`, 'text/html'),
    ]),
  );

  it('includes every resource kind, guide and annotation', () => {
    const resourceEntries = index.filter((e) => e.group.endsWith('· Resource'));
    expect(resourceEntries).toHaveLength(KIND_COUNT);
    expect(index.some((e) => e.href === '/docs/deploy/')).toBe(true);
    expect(index.some((e) => e.href === '/docs/architecture/')).toBe(true);
    expect(index.some((e) => e.title === 'kflare.dev/paused')).toBe(true);
  });

  it('points every entry at a pre-rendered page and heading anchor that exists', () => {
    for (const entry of index) {
      const [path = '', hash] = entry.href.split('#');
      const doc = docs.get(path);
      expect(doc, entry.href).toBeDefined();
      if (hash) expect(doc!.getElementById(hash), entry.href).not.toBeNull();
    }
  });
});

describe('searchDocs', () => {
  const index = buildSearchIndex();

  it('returns nothing for blank queries', () => {
    expect(searchDocs(index, '   ')).toEqual([]);
  });

  it('ranks exact kind matches first and matches spec fields', () => {
    const kindHits = searchDocs(index, 'DNSRecord');
    expect(kindHits[0]?.title).toBe('DNSRecord');
    expect(kindHits[0]?.href).toBe('/docs/reference/dnsrecord/');

    const fieldHits = searchDocs(index, 'tunnelRef');
    expect(fieldHits.some((e) => e.title === 'DNSRecord')).toBe(true);
  });

  it('finds guide sections across multiple words', () => {
    const hits = searchDocs(index, 'argo cd health');
    expect(hits.length).toBeGreaterThan(0);
    expect(hits[0]?.href).toContain('/docs/deploy/#');
  });
});
