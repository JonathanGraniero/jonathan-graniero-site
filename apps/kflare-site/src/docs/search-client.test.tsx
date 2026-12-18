import { renderToString } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { DocsLayout } from './DocsLayout.tsx';
import type { SearchEntry } from './search.ts';
import { wireDocsSearch } from './search-client.ts';

const ENTRIES: SearchEntry[] = [
  {
    href: '/docs/reference/dnsrecord/',
    title: 'DNSRecord',
    group: 'DNS · Resource',
    text: 'DNSRecord represents a DNS record within a Cloudflare-managed zone.',
    keywords: 'tunnelRef zoneRef',
  },
  {
    href: '/docs/deploy/#monitoring',
    title: 'Monitoring',
    group: 'Deploying kflare',
    text: 'Deploying kflare section',
  },
];

function staticDocs() {
  const doc = document.implementation.createHTMLDocument();
  doc.body.innerHTML = renderToString(
    <DocsLayout path="/docs/">
      <article>
        <h1>Docs</h1>
      </article>
    </DocsLayout>,
  );
  const load = vi.fn(async () => ENTRIES);
  const cleanup = wireDocsSearch(doc, load);
  const container = doc.querySelector('[data-docs-search]')!;
  const input = container.querySelector<HTMLInputElement>('[data-docs-search-input]')!;
  const panel = container.querySelector<HTMLElement>('[data-docs-search-results]')!;
  return { doc, container, input, panel, load, cleanup };
}

describe('wireDocsSearch', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('loads the index on input, renders matches safely, and handles Escape', async () => {
    const { input, panel, load, cleanup } = staticDocs();
    expect(panel.hidden).toBe(true);

    input.value = 'dns';
    input.dispatchEvent(new Event('input', { bubbles: true }));

    await vi.waitFor(() => expect(panel.hidden).toBe(false));
    expect(load).toHaveBeenCalledTimes(1);
    const link = panel.querySelector<HTMLAnchorElement>('a');
    expect(link?.getAttribute('href')).toBe('/docs/reference/dnsrecord/');
    expect(link?.textContent).toContain('DNSRecord');

    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(panel.hidden).toBe(true);
    expect(input.value).toBe('');

    cleanup();
  });

  it('shows a clean empty state and supports keyboard selection', async () => {
    const { input, panel, cleanup } = staticDocs();

    input.value = 'nonexistent-query-xyz';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    await vi.waitFor(() => expect(panel.textContent).toBe('No matching docs.'));

    input.value = 'monitoring';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    await vi.waitFor(() => expect(panel.querySelectorAll('a')).toHaveLength(1));

    const resultLink = panel.querySelector<HTMLAnchorElement>('a')!;
    const clicked = vi.fn((e: Event) => e.preventDefault());
    resultLink.addEventListener('click', clicked);

    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    expect(resultLink.getAttribute('data-active')).toBe('true');

    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    expect(clicked).toHaveBeenCalledTimes(1);
    expect(panel.hidden).toBe(true);

    cleanup();
  });
});
