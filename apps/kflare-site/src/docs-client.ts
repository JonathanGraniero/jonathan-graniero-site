import { wireCopyButtons } from './components/copy.ts';
import { wireMobileNav } from './components/menu.ts';
import { wireDocsSearch } from './docs/search-client.ts';
import './index.css';

// Docs pages are pre-rendered and never hydrated: this is all their JavaScript.
wireCopyButtons(document);
wireMobileNav(document);
wireDocsSearch(document);
