import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { SiteHeader } from './Layout.tsx';
import { wireMobileNav } from './menu.ts';

function staticHeader() {
  const doc = document.implementation.createHTMLDocument();
  doc.body.innerHTML = renderToString(<SiteHeader />);
  const cleanup = wireMobileNav(doc);
  return {
    doc,
    details: doc.querySelector<HTMLDetailsElement>('details[data-mobile-nav]')!,
    cleanup,
  };
}

describe('wireMobileNav', () => {
  it('closes the mobile menu when a nav link or outside area is clicked, or on Escape', () => {
    const { doc, details, cleanup } = staticHeader();
    details.open = true;

    details.querySelector<HTMLAnchorElement>('a[href="/#resources"]')!.click();
    expect(details.open).toBe(false);

    details.open = true;
    doc.body.click();
    expect(details.open).toBe(false);

    details.open = true;
    doc.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(details.open).toBe(false);

    cleanup();
  });
});
