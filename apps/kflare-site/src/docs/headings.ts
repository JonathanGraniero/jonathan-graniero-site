import GithubSlugger from 'github-slugger';

export interface Heading {
  depth: number;
  text: string;
  id: string;
}

/**
 * The guide's headings with the ids rehype-slug gives them: both slug the
 * heading's text with github-slugger, in document order.
 */
export function headings(markdown: string): Heading[] {
  const slugger = new GithubSlugger();
  const out: Heading[] = [];
  let fence = '';
  for (const line of markdown.split('\n')) {
    const marker = /^\s*(`{3,}|~{3,})/.exec(line)?.[1];
    if (marker && (!fence || marker.startsWith(fence))) {
      fence = fence ? '' : marker;
      continue;
    }
    const heading = fence ? null : /^(#{1,6})\s+(.+?)\s*#*\s*$/.exec(line);
    if (!heading?.[1] || !heading[2]) continue;
    const text = heading[2]
      .replace(/`([^`]*)`/g, '$1')
      .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
      .replace(/\*/g, '');
    out.push({ depth: heading[1].length, text, id: slugger.slug(text) });
  }
  return out;
}

const TOC_ITEM = /^\s*[-*]\s+\[[^\]]+\]\(#[^)]+\)\s*$/;

/**
 * Drops a manual bulleted TOC block placed before the first h2 heading, since
 * GuidePage renders its own "On this page" navigation.
 */
export function stripLeadingToc(markdown: string): string {
  const lines = markdown.split('\n');
  let fence = '';
  let firstH2 = lines.length;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]!;
    const marker = /^\s*(`{3,}|~{3,})/.exec(line)?.[1];
    if (marker && (!fence || marker.startsWith(fence))) {
      fence = fence ? '' : marker;
      continue;
    }
    if (!fence && /^##\s+/.test(line)) {
      firstH2 = i;
      break;
    }
  }

  const out: string[] = [];
  for (let i = 0; i < firstH2;) {
    if (!TOC_ITEM.test(lines[i]!)) {
      out.push(lines[i]!);
      i++;
      continue;
    }
    let end = i;
    let items = 0;
    while (end < firstH2 && (lines[end]!.trim() === '' || TOC_ITEM.test(lines[end]!))) {
      if (TOC_ITEM.test(lines[end]!)) items++;
      end++;
    }
    // Keep single-item lists or lists interrupted by non-anchor prose.
    if (
      items >= 2 &&
      (end === firstH2 || lines[end]!.trim() === '' || /^##\s+/.test(lines[end]!))
    ) {
      // Collapse trailing blank lines left behind by the stripped TOC.
      while (out.length > 0 && out[out.length - 1]!.trim() === '') out.pop();
      i = end;
      while (i < firstH2 && lines[i]!.trim() === '') i++;
      if (out.length > 0) out.push('');
      continue;
    }
    while (i < end) {
      out.push(lines[i]!);
      i++;
    }
  }
  return [...out, ...lines.slice(firstH2)].join('\n');
}
