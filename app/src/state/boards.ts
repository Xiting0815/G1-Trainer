/* Taktik-Vorlagen in IndexedDB (Format und Prüfung: logic/board.ts, Task 17) */
import { createStore, get, set, del, values, clear, type UseStore } from 'idb-keyval';

let store: UseStore | null = null;
function st(): UseStore | null {
  if (store) return store;
  try { if (typeof indexedDB === 'undefined' || !indexedDB) return null; store = createStore('g1trainer-v2-boards', 'boards'); return store; } catch { return null; }
}
export function resetBoardStore() { store = null; }
export type Validator<T> = (raw: unknown) => T | null;

export async function listBoardsRaw(): Promise<unknown[]> { const s = st(); if (!s) return []; try { return await values(s); } catch { return []; } }
export async function getBoardRaw(id: string): Promise<unknown> { const s = st(); if (!s) return null; try { return (await get(id, s)) ?? null; } catch { return null; } }
export async function saveBoardRaw(id: string, b: unknown): Promise<boolean> { const s = st(); if (!s) return false; try { await set(id, b, s); return true; } catch { return false; } }
export async function deleteBoard(id: string): Promise<void> { const s = st(); if (s) { try { await del(id, s); } catch { /* */ } } }
export async function clearBoards(): Promise<void> { const s = st(); if (s) { try { await clear(s); } catch { /* */ } } }
