/**
 * Closes open `[data-mobile-nav]` menus when a link inside them is clicked,
 * on Escape, or on an outside click. Used both by hydrated pages (SiteHeader)
 * and unhydrated docs pages (docs-client.ts).
 */
export function wireMobileNav(doc: Document): () => void {
  const closeAll = () => {
    for (const details of doc.querySelectorAll<HTMLDetailsElement>(
      'details[data-mobile-nav][open]',
    )) {
      details.open = false;
    }
  };

  const onClick = (event: Event) => {
    const target = event.target instanceof Element ? event.target : null;
    if (!target) return;
    if (target.closest('details[data-mobile-nav] a')) {
      closeAll();
      return;
    }
    if (!target.closest('details[data-mobile-nav]')) closeAll();
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Escape') closeAll();
  };

  doc.addEventListener('click', onClick);
  doc.addEventListener('keydown', onKeyDown);
  return () => {
    doc.removeEventListener('click', onClick);
    doc.removeEventListener('keydown', onKeyDown);
  };
}
