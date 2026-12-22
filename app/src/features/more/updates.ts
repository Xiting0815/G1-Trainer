/* Updates: Der Service Worker installiert neue Versionen im Hintergrund; aktiv werden sie erst nach „Aktivieren“. */
import { signal } from '@preact/signals';
import { APP_VERSION } from '../../version';

export type Waiting = { version: number; items: string[] };
export const waiting = signal<Waiting | null>(null);
export const dismissed = signal(false);
let reg: ServiceWorkerRegistration | null = null;
let worker: ServiceWorker | null = null;
let applying = false;

async function notes(): Promise<Waiting> {
  try {
    const res = await fetch('changelog.json', { cache: 'no-store' });
    const list = await res.json();
    const newer = (Array.isArray(list) ? list : []).filter((v: any) => v && +v.version > APP_VERSION && Array.isArray(v.items))
      .sort((a: any, b: any) => b.version - a.version);
    return { version: newer.length ? +newer[0].version : 0, items: newer.flatMap((v: any) => v.items.map(String)).slice(0, 6) };
  } catch { return { version: 0, items: [] }; }
}
async function onWaiting(w: ServiceWorker) {
  worker = w;
  dismissed.value = false;
  waiting.value = await notes();
}

export async function initUpdates(): Promise<void> {
  if (!('serviceWorker' in navigator) || location.protocol === 'file:') return;
  try { reg = await navigator.serviceWorker.register('sw.js'); } catch { return; }
  if (!reg) return;
  if (reg.waiting && navigator.serviceWorker.controller) onWaiting(reg.waiting);
  reg.addEventListener('updatefound', () => {
    const w = reg!.installing;
    if (w) w.addEventListener('statechange', () => { if (w.state === 'installed' && navigator.serviceWorker.controller) onWaiting(w); });
  });
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (applying) location.reload(); });
  setInterval(() => reg!.update().catch(() => {}), 60 * 60 * 1000);
}

export function applyUpdate(): void {
  if (!worker) return;
  applying = true;
  worker.postMessage({ type: 'SKIP_WAITING' });
  setTimeout(() => location.reload(), 4000); // Rückfall, falls controllerchange ausbleibt
}

/** 'none' = aktuell, 'waiting' = neue Version bereit, 'error' = kein Netz bzw. kein Service Worker */
export async function checkUpdate(): Promise<'none' | 'waiting' | 'error'> {
  if (!reg) return 'error';
  try {
    await reg.update();
    const inst = reg.installing;
    if (inst) await new Promise<void>((r) => { const t = setTimeout(r, 15000); inst.addEventListener('statechange', () => { if (inst.state !== 'installing') { clearTimeout(t); r(); } }); });
    if (reg.waiting) { await onWaiting(reg.waiting); return 'waiting'; }
    return 'none';
  } catch { return 'error'; }
}
