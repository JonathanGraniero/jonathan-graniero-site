import { useEffect } from 'react';
import { KFLARE } from '../content.ts';
import { Icon } from './Icon.tsx';
import { Logo } from './Logo.tsx';
import { wireMobileNav } from './menu.ts';
import { Container, ExternalLink, SiteLink } from './ui.tsx';

const { links } = KFLARE;

// Rooted at /, so they work from the 404 page too.
const NAV = [
  { href: '/#resources', label: 'Resources' },
  { href: '/#features', label: 'Features' },
  { href: '/#get-started', label: 'Get started' },
  { href: '/#roadmap', label: 'Roadmap' },
];

export function SkipLink() {
  return (
    <a
      href="#main"
      className="sr-only rounded-md bg-panel px-3 py-2 focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50"
    >
      Skip to content
    </a>
  );
}

/** `current` marks the section the page is in. */
export function SiteHeader({ current }: { current?: 'docs' }) {
  useEffect(() => wireMobileNav(document), []);

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-bg/85 backdrop-blur">
      <Container className="flex h-15 items-center justify-between gap-4 sm:gap-6">
        <a href="/" className="flex items-center gap-2.5 text-lg font-semibold tracking-tight">
          <Logo className="size-7" />
          kflare
        </a>
        <nav aria-label="Main">
          <ul className="flex items-center gap-1 text-sm text-dim">
            {NAV.map(({ href, label }) => (
              <li key={href} className="hidden lg:block">
                <a href={href} className="rounded-md px-3 py-2 transition-colors hover:text-ink">
                  {label}
                </a>
              </li>
            ))}
            <li>
              <a
                href="/docs/"
                aria-current={current === 'docs' ? 'page' : undefined}
                className="rounded-md px-3 py-2 transition-colors hover:text-ink aria-[current=page]:font-medium aria-[current=page]:text-ink"
              >
                Docs
              </a>
            </li>
            <li>
              <ExternalLink
                href={links.repo}
                className="ml-1 rounded-lg border border-line bg-panel px-3 py-2 font-medium text-ink transition-colors hover:border-dim"
              >
                GitHub
              </ExternalLink>
            </li>
            <li className="lg:hidden">
              <details data-mobile-nav className="relative ml-1">
                <summary
                  aria-label="Menu"
                  className="flex cursor-pointer list-none items-center justify-center rounded-lg border border-line bg-panel p-2 text-ink transition-colors hover:border-dim [&::-webkit-details-marker]:hidden"
                >
                  <Icon name="menu" className="size-4" />
                </summary>
                <ul className="absolute right-0 mt-2 w-44 rounded-xl border border-line bg-panel p-1.5 shadow-lg">
                  {NAV.map(({ href, label }) => (
                    <li key={href}>
                      <a
                        href={href}
                        className="block rounded-md px-3 py-2 text-dim transition-colors hover:bg-accent-soft hover:text-ink"
                      >
                        {label}
                      </a>
                    </li>
                  ))}
                </ul>
              </details>
            </li>
          </ul>
        </nav>
      </Container>
    </header>
  );
}

const FOOTER = [
  {
    heading: 'Project',
    items: [
      ['Source on GitHub', links.repo],
      ['Releases', links.releases],
      ['Helm chart on Artifact Hub', links.artifactHub],
      ['Roadmap', links.roadmap],
    ],
  },
  {
    heading: 'Documentation',
    items: [
      ['Overview', '/docs/'],
      ['Quickstart', '/#get-started'],
      ['Deploying kflare', '/docs/deploy/'],
      ['Architecture', '/docs/architecture/'],
      ['Changelog', links.changelog],
    ],
  },
  {
    heading: 'Community',
    items: [
      ['Discussions', links.discussions],
      ['Issues', links.issues],
      ['Contributing', links.contributing],
      ['Security policy', links.security],
      ['Code of Conduct', links.conduct],
      ['Governance', links.governance],
      ['Contact', '/#contact'],
      [KFLARE.email, `mailto:${KFLARE.email}`],
    ],
  },
] as const;

export function SiteFooter() {
  return (
    <footer className="border-t border-line bg-panel">
      <Container className="py-14">
        <div className="grid gap-10 md:grid-cols-[1.4fr_repeat(3,1fr)]">
          <div>
            <a href="/" className="flex items-center gap-2.5 text-lg font-semibold tracking-tight">
              <Logo className="size-7" />
              kflare
            </a>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-dim">
              A Kubernetes operator that manages Cloudflare through custom resources.
            </p>
          </div>
          {FOOTER.map(({ heading, items }) => (
            <div key={heading}>
              <h2 className="text-sm font-semibold">{heading}</h2>
              <ul className="mt-3 space-y-2 text-sm text-dim">
                {items.map(([label, href]) => (
                  <li key={label}>
                    <SiteLink href={href} className="transition-colors hover:text-ink">
                      {label}
                    </SiteLink>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-12 space-y-2 border-t border-line pt-6 text-xs leading-relaxed text-faint">
          <p>
            © {KFLARE.copyright}. kflare is open source under the{' '}
            <ExternalLink href={links.license} className="underline-offset-2 hover:underline">
              MIT License
            </ExternalLink>
            .
          </p>
          <p>
            kflare is an independent project, not affiliated with or endorsed by Cloudflare, Inc.
            Cloudflare is a trademark of Cloudflare, Inc. Kubernetes is a registered trademark of
            the Linux Foundation.
          </p>
        </div>
      </Container>
    </footer>
  );
}
