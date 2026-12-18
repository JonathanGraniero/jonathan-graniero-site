import { ANNOTATIONS, KFLARE } from '../content.ts';
import { headings, stripLeadingToc } from './headings.ts';
import { GUIDES } from './links.ts';
import { KINDS, guideSource, kindPath } from './reference.ts';
import type { SearchEntry } from './search-query.ts';

export { searchDocs, type SearchEntry } from './search-query.ts';

const GUIDE_META: Record<keyof typeof GUIDES, { title: string; summary: string }> = {
  deploy: {
    title: 'Deploying kflare',
    summary:
      'Install with Helm, Argo CD or Flux, connect a Cloudflare account, configure monitoring, upgrades and troubleshooting.',
  },
  architecture: {
    title: 'Architecture',
    summary:
      'How kflare finds, owns, corrects and deletes Cloudflare objects, and its known limitations.',
  },
};

const stripInlineCode = (s: string) => s.replace(/`([^`]*)`/g, '$1');

/** Builds the static search index written to /docs-search.json at pre-render time. */
export function buildSearchIndex(): SearchEntry[] {
  const entries: SearchEntry[] = [
    {
      href: '/docs/',
      title: 'Documentation overview',
      group: 'Docs',
      text: `Documentation for kflare v${KFLARE.version}: guides, all ${KINDS.length} resource kinds, and shared annotations.`,
    },
    ...ANNOTATIONS.map(({ name, values, text }) => ({
      href: '/docs/#annotations',
      title: name,
      group: 'Annotations',
      text: stripInlineCode(text),
      keywords: values.join(' '),
    })),
  ];

  for (const name of Object.keys(GUIDES) as (keyof typeof GUIDES)[]) {
    const { path } = GUIDES[name];
    const { title, summary } = GUIDE_META[name];
    entries.push({ href: path, title, group: 'Guide', text: summary });

    const source = stripLeadingToc(guideSource(name));
    for (const h of headings(source)) {
      if (h.depth < 2 || h.depth > 3) continue;
      entries.push({
        href: `${path}#${h.id}`,
        title: h.text,
        group: title,
        text: `${title} section`,
      });
    }
  }

  for (const doc of KINDS) {
    const fields = [...doc.spec, ...doc.status].map((f) => f.path);
    entries.push({
      href: kindPath(doc.kind),
      title: doc.kind,
      group: `${doc.area} · Resource`,
      text: stripInlineCode(doc.summary),
      keywords: [...doc.shortNames, doc.permission ?? '', ...fields].filter(Boolean).join(' '),
    });
  }

  return entries;
}
