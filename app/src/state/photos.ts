/* Fotos der Kinder – nur auf diesem Gerät, in IndexedDB (größer als localStorage). */
import { signal } from '@preact/signals';
import { createStore, get, set, del, entries, clear, type UseStore } from 'idb-keyval';

export const PHOTO_RE = /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/;
export const photosAvailable = signal(true);
/** Zähler, damit Avatare nach Foto-Änderungen neu laden */
export const photoVersion = signal(0);

let store: UseStore | null = null;
const cache = new Map<string, string | null>();
function st(): UseStore | null {
  if (store) return store;
  try { if (typeof indexedDB === 'undefined' || !indexedDB) return null; store = createStore('g1trainer-v2-photos', 'photos'); return store; } catch { return null; }
}
export function resetPhotoCache() { store = null; cache.clear(); photosAvailable.value = true; }
const valid = (v: unknown): v is string => typeof v === 'string' && v.length < 400000 && PHOTO_RE.test(v);

export async function probePhotos(): Promise<boolean> {
  const s = st();
  let ok = false;
  if (s) {
    // Manche WebKit-Versionen öffnen IndexedDB nie: nach 1,5 s ohne Antwort startet die App ohne Fotos
    const probe = (async () => { await set('__probe', 1, s); const r = (await get('__probe', s)) === 1; await del('__probe', s); return r; })();
    try { ok = await Promise.race([probe, new Promise<boolean>((r) => setTimeout(() => r(false), 1500))]); } catch { ok = false; }
    if (!ok) store = null;
  }
  photosAvailable.value = ok;
  return ok;
}
export async function getPhoto(id: string): Promise<string | null> {
  if (cache.has(id)) return cache.get(id)!;
  const s = photosAvailable.value ? st() : null;
  let v: string | null = null;
  if (s) { try { const r = await get(id, s); v = valid(r) ? r : null; } catch { v = null; } }
  cache.set(id, v);
  return v;
}
export function cachedPhoto(id: string): string | null | undefined { return cache.get(id); }
export async function setPhoto(id: string, url: string | null): Promise<boolean> {
  const s = photosAvailable.value ? st() : null;
  if (!s) return false;
  try {
    if (url && valid(url)) await set(id, url, s); else await del(id, s);
    cache.set(id, url && valid(url) ? url : null);
    photoVersion.value++;
    return true;
  } catch { return false; }
}
export async function allPhotos(): Promise<Record<string, string>> {
  const s = photosAvailable.value ? st() : null;
  if (!s) return {};
  try { return Object.fromEntries((await entries(s)).filter(([k, v]) => typeof k === 'string' && valid(v)) as [string, string][]); } catch { return {}; }
}
/** Übernimmt Fotos aus einem Objekt {id: dataUrl}; überschreibt vorhandene nur wenn overwrite */
export async function importPhotos(obj: unknown, overwrite = true): Promise<{ saved: number; failed: number }> {
  const n = { saved: 0, failed: 0 };
  if (!obj || typeof obj !== 'object') return n;
  for (const [id, url] of Object.entries(obj as Record<string, unknown>)) {
    if (!/^[A-Za-z0-9_-]{1,64}$/.test(id) || !valid(url)) continue;
    if (!overwrite && (await getPhoto(id))) continue;
    if (await setPhoto(id, url)) n.saved++; else n.failed++;
  }
  return n;
}
/** Löscht alle Fotos; false, wenn das nicht geklappt hat */
export async function clearPhotos(): Promise<boolean> { const s = st(); let ok = true; cache.clear(); if (s) { try { await clear(s); } catch { ok = false; } } photoVersion.value++; return ok; }
