import { searchDocs, type SearchEntry } from './search-query.ts';

export type IndexLoader = () => Promise<readonly SearchEntry[]>;

const defaultLoader: IndexLoader = async () => {
  const response = await fetch('/docs-search.json');
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return (await response.json()) as SearchEntry[];
};

function isEditable(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  if (target.isContentEditable) return true;
  return target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT';
}

function isVisible(el: HTMLElement): boolean {
  return el.getClientRects().length > 0;
}

/**
 * Wires every `[data-docs-search]` widget on static pre-rendered docs pages.
 * Lazy-loads `/docs-search.json` on first focus or input, renders results
 * safely via DOM APIs (never innerHTML), and handles `/` and arrow keys.
 */
export function wireDocsSearch(doc: Document, loadIndex: IndexLoader = defaultLoader): () => void {
  const containers = [...doc.querySelectorAll<HTMLElement>('[data-docs-search]')];
  if (containers.length === 0) return () => {};

  let cached: Promise<readonly SearchEntry[]> | null = null;
  const getIndex = () => {
    if (!cached) {
      cached = loadIndex().catch(() => {
        cached = null;
        return [];
      });
    }
    return cached;
  };

  const cleanups: (() => void)[] = [];

  for (const container of containers) {
    const input = container.querySelector<HTMLInputElement>('[data-docs-search-input]');
    const panel = container.querySelector<HTMLElement>('[data-docs-search-results]');
    if (!input || !panel) continue;

    let activeIndex = -1;
    let renderId = 0;

    const hide = () => {
      panel.hidden = true;
      panel.replaceChildren();
      activeIndex = -1;
    };

    const setActive = (next: number) => {
      const items = [...panel.querySelectorAll<HTMLAnchorElement>('a')];
      if (items.length === 0) {
        activeIndex = -1;
        return;
      }
      activeIndex = ((next % items.length) + items.length) % items.length;
      items.forEach((item, i) => {
        if (i === activeIndex) {
          item.setAttribute('data-active', 'true');
          item.classList.add('bg-accent-soft', 'text-ink');
        } else {
          item.removeAttribute('data-active');
          item.classList.remove('bg-accent-soft', 'text-ink');
        }
      });
    };

    const renderResults = (matches: SearchEntry[], query: string) => {
      panel.replaceChildren();
      activeIndex = -1;
      if (!query.trim()) {
        panel.hidden = true;
        return;
      }
      panel.hidden = false;
      if (matches.length === 0) {
        const empty = doc.createElement('p');
        empty.className = 'px-2.5 py-2 text-xs text-faint';
        empty.textContent = 'No matching docs.';
        panel.append(empty);
        return;
      }

      const list = doc.createElement('ul');
      list.className = 'space-y-0.5';
      for (const entry of matches) {
        const li = doc.createElement('li');
        const link = doc.createElement('a');
        link.href = entry.href;
        link.className =
          'block rounded-md px-2.5 py-1.5 transition-colors hover:bg-accent-soft hover:text-ink';

        const titleRow = doc.createElement('span');
        titleRow.className = 'flex items-baseline justify-between gap-2';

        const title = doc.createElement('span');
        title.className = 'truncate text-xs font-medium text-ink';
        title.textContent = entry.title;

        const group = doc.createElement('span');
        group.className = 'shrink-0 text-[11px] text-faint';
        group.textContent = entry.group;

        titleRow.append(title, group);

        const snippet = doc.createElement('span');
        snippet.className = 'mt-0.5 block truncate text-[11px] text-dim';
        snippet.textContent = entry.text;

        link.append(titleRow, snippet);
        li.append(link);
        list.append(li);
      }
      panel.append(list);
    };

    const update = async () => {
      const id = ++renderId;
      const query = input.value;
      if (!query.trim()) {
        hide();
        return;
      }
      const entries = await getIndex();
      if (id !== renderId) return;
      renderResults(searchDocs(entries, query), query);
    };

    const onFocus = () => {
      void getIndex();
      if (input.value.trim()) void update();
    };
    const onInput = () => {
      void update();
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        if (!panel.hidden || input.value) {
          event.stopPropagation();
          input.value = '';
          hide();
        } else {
          input.blur();
        }
        return;
      }
      const items = [...panel.querySelectorAll<HTMLAnchorElement>('a')];
      if (items.length === 0) return;
      if (event.key === 'ArrowDown') {
        event.preventDefault();
        setActive(activeIndex < 0 ? 0 : activeIndex + 1);
      } else if (event.key === 'ArrowUp') {
        event.preventDefault();
        setActive(activeIndex < 0 ? items.length - 1 : activeIndex - 1);
      } else if (event.key === 'Enter') {
        const chosen = items[activeIndex >= 0 ? activeIndex : 0];
        if (chosen) {
          event.preventDefault();
          chosen.click();
        }
      }
    };
    const onPanelClick = (event: Event) => {
      const target = event.target instanceof Element ? event.target.closest('a') : null;
      if (!target) return;
      hide();
      const details = container.closest('details');
      if (details) details.open = false;
    };

    input.addEventListener('focus', onFocus);
    input.addEventListener('input', onInput);
    input.addEventListener('keydown', onKeyDown);
    panel.addEventListener('click', onPanelClick);
    cleanups.push(() => {
      input.removeEventListener('focus', onFocus);
      input.removeEventListener('input', onInput);
      input.removeEventListener('keydown', onKeyDown);
      panel.removeEventListener('click', onPanelClick);
    });
  }

  const onDocClick = (event: Event) => {
    const target = event.target instanceof Element ? event.target : null;
    for (const container of containers) {
      if (target && container.contains(target)) continue;
      const panel = container.querySelector<HTMLElement>('[data-docs-search-results]');
      if (panel) {
        panel.hidden = true;
        panel.replaceChildren();
      }
    }
  };

  const onDocKeyDown = (event: KeyboardEvent) => {
    if (
      event.key !== '/' ||
      event.metaKey ||
      event.ctrlKey ||
      event.altKey ||
      isEditable(event.target)
    ) {
      return;
    }
    const target = containers
      .map((c) => c.querySelector<HTMLInputElement>('[data-docs-search-input]'))
      .find((el): el is HTMLInputElement => Boolean(el && isVisible(el)));
    if (!target) return;
    event.preventDefault();
    target.focus();
  };

  doc.addEventListener('click', onDocClick);
  doc.addEventListener('keydown', onDocKeyDown);
  cleanups.push(() => {
    doc.removeEventListener('click', onDocClick);
    doc.removeEventListener('keydown', onDocKeyDown);
  });

  return () => {
    for (const fn of cleanups) fn();
  };
}
