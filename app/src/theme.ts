export type ThemePref = 'auto' | 'dark' | 'light';
const mq = typeof matchMedia !== 'undefined' ? matchMedia('(prefers-color-scheme: light)') : null;
let current: ThemePref = 'auto';
export function applyTheme(pref: ThemePref) {
  current = pref;
  const t = pref === 'auto' ? (mq && mq.matches ? 'light' : 'dark') : pref;
  document.documentElement.dataset.theme = t;
  const m = document.querySelector('meta[name=theme-color]');
  if (m) m.setAttribute('content', t === 'light' ? '#FFFFFF' : '#15171A');
}
mq && mq.addEventListener('change', () => current === 'auto' && applyTheme('auto'));
