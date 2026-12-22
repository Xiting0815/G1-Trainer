import { signal } from '@preact/signals';

export type Tab = 'heute' | 'planen' | 'kinder' | 'spiele' | 'mehr';
export const TABS: { key: Tab; label: string }[] = [
  { key: 'heute', label: 'Heute' }, { key: 'planen', label: 'Planen' }, { key: 'kinder', label: 'Kinder' },
  { key: 'spiele', label: 'Spiele' }, { key: 'mehr', label: 'Mehr' },
];
export interface Route { tab: Tab; path: string[]; query: URLSearchParams }

export function parse(hash: string): Route {
  const h = hash.replace(/^#\/?/, '');
  const [p, q] = h.split('?');
  const parts = p.split('/').filter(Boolean).map((s) => decodeURIComponent(s));
  const tab = (TABS.some((t) => t.key === parts[0]) ? parts[0] : parts[0] === 'timer' ? 'planen' : 'heute') as Tab;
  return { tab, path: parts, query: new URLSearchParams(q || '') };
}

export const route = signal<Route>(parse(typeof location !== 'undefined' ? location.hash : ''));
export function navigate(hash: string) { if (location.hash !== hash) location.hash = hash; else route.value = parse(hash); }
if (typeof window !== 'undefined') addEventListener('hashchange', () => { route.value = parse(location.hash); window.scrollTo(0, 0); });
