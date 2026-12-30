/* Sicherung, Export, Import (Port aus js/store.js) */
import { state, save, update, replaceState, BAK, KEY, uid } from './store';
import { normState, normKid, defaults } from './normalize';
import { migrateFromV1 } from './migrate';
import { allPhotos, importPhotos, clearPhotos } from './photos';
import { clearBoards, listBoardsRaw, replaceBoards } from './boards';
import { normBoard } from '../logic/board';
import type { State } from './types';

const KIDS_TYPE = 'g1-kinderliste';

export function backup(): boolean {
  try { localStorage.setItem(BAK, JSON.stringify({ backupAt: new Date().toISOString(), ...state.value })); return true; } catch { return false; }
}
export function requireBackup(): void {
  if (!backup()) throw new Error('Sicherung konnte nicht angelegt werden (Speicher voll?). Bitte zuerst unter „Mehr“ eine Sicherungsdatei teilen.');
}
export function hasBackup(): boolean { try { return !!localStorage.getItem(BAK); } catch { return false; } }
export function backupInfo(): string | null { try { return JSON.parse(localStorage.getItem(BAK) || 'null')?.backupAt || null; } catch { return null; } }
export function restoreBackup(): void {
  const raw = localStorage.getItem(BAK);
  if (!raw) throw new Error('Keine Sicherung vorhanden.');
  const cur = JSON.stringify(state.value);
  storeOrUndo(normState(JSON.parse(raw)));
  // Erst nach dem Speichern: der bisherige Stand wird zur neuen Sicherung
  try { localStorage.setItem(BAK, cur); } catch { /* */ }
}

export async function exportFull(): Promise<string> {
  const ids = new Set(state.value.kids.map((k) => k.id));
  const ph = Object.fromEntries(Object.entries(await allPhotos()).filter(([id]) => ids.has(id)));
  const boards = (await listBoardsRaw()).map(normBoard).filter(Boolean);
  return JSON.stringify({ type: 'g1-backup', exportedAt: new Date().toISOString(), ...state.value, version: 3, photos: ph, boards }, null, 1);
}

export function exportKids(): string {
  return JSON.stringify({
    type: KIDS_TYPE, version: 2, exportedAt: new Date().toISOString(),
    kids: state.value.kids.map((k) => ({
      name: k.name, birthdate: k.birthdate || '', year: k.year || null, team: 'G1', eligible: k.eligible !== false,
      ratings: k.ratings, note: k.note || '', active: k.active !== false, updatedAt: k.updatedAt || null, history: k.history || [], notes: k.notes || [],
    })),
  }, null, 1);
}

export function markExported() { update((s) => { s.settings.lastExport = new Date().toISOString(); }); }

// G1-Jahrgang der laufenden Saison (Saisonbeginn Juli): 2026/27 → 2020
const seasonG1Year = () => { const n = new Date(); return (n.getMonth() >= 6 ? n.getFullYear() : n.getFullYear() - 1) - 6; };
const BASE = ['ballgefuehl', 'koordination', 'laufen', 'sozial'] as const;

function mergeKids(s: State, data: any) {
  const norm = (n: string) => String(n || '').trim().toLowerCase().replace(/\s+/g, ' ');
  let added = 0, updated = 0, skipped = 0;
  const noElig: string[] = [];
  const g1 = s.settings.g1Year || seasonG1Year();
  (data.kids as any[]).forEach((raw) => {
    const src = normKid(raw);
    if (!src) return;
    if (src.team === 'G2' || (src.team !== 'G1' && src.year && src.year > g1)) { skipped++; return; }
    delete src.team;
    if (raw.eligible === undefined) noElig.push(src.name);
    if (src.ratings && !src.updatedAt && !src.history.length && BASE.every((k) => src.ratings![k] === 3) && Object.keys(src.ratings).length === 4) src.ratings = null;
    const ex = s.kids.find((k) => norm(k.name) === norm(src.name));
    if (!ex) { src.id = uid(); s.kids.push(src); added++; return; }
    if (src.birthdate) ex.birthdate = src.birthdate;
    if (src.year) ex.year = src.year;
    if (src.passNr) ex.passNr = src.passNr;
    if (raw.eligible !== undefined) ex.eligible = src.eligible;
    if (raw.active !== undefined) ex.active = src.active;
    const srcNewer = !!src.updatedAt && (!ex.updatedAt || src.updatedAt > ex.updatedAt);
    if (src.ratings && (srcNewer || !ex.ratings)) { ex.ratings = { ...(ex.ratings || {}), ...src.ratings }; ex.updatedAt = src.updatedAt || ex.updatedAt; }
    if (src.note && (srcNewer || !ex.note)) ex.note = src.note;
    const seen = new Set(ex.history.map((h) => h.date));
    src.history.forEach((h) => { if (!seen.has(h.date)) ex.history.push(h); });
    ex.history.sort((a, b) => a.date.localeCompare(b.date));
    const seenN = new Set(ex.notes.map((n) => n.date + n.text));
    src.notes.forEach((n) => { if (!seenN.has(n.date + n.text)) ex.notes.push(n); });
    ex.notes.sort((a, b) => a.date.localeCompare(b.date));
    updated++;
  });
  return { added, updated, skipped, noElig };
}

/** Neuen Stand speichern; klappt das nicht, bleibt der bisherige erhalten */
function storeOrUndo(s: State): void {
  const old = state.value;
  if (replaceState(s)) return;
  replaceState(old);
  throw new Error('Speichern hat nicht geklappt, der Speicher ist vermutlich voll. Der bisherige Stand bleibt erhalten.');
}

export type ImportResult = { kind: 'full' | 'kids'; added?: number; updated?: number; skipped?: number; noElig?: string[]; photosFailed?: number; boardsFailed?: boolean };

export async function importFile(text: string): Promise<ImportResult> {
  let data: any;
  try { data = JSON.parse(text); } catch { throw new Error('Datei ist kein G1-Trainer-Export (kein gültiges JSON).'); }
  if (data && data.type === KIDS_TYPE && Array.isArray(data.kids)) {
    requireBackup();
    const s: State = structuredClone(state.value);
    const r = mergeKids(s, data);
    storeOrUndo(s);
    return { kind: 'kids', ...r };
  }
  if (!data || !Array.isArray(data.kids) || (!Array.isArray(data.sessions) && data.type !== 'g1-backup')) throw new Error('Datei ist kein G1-Trainer-Export.');
  requireBackup();
  const s = data.version === 3 ? normState(data) : migrateFromV1(data);
  storeOrUndo(s);
  const photos = await importPhotos(data.photos);
  const boards = Array.isArray(data.boards) ? (data.boards as unknown[]).slice(0, 200).map(normBoard).filter((b): b is NonNullable<typeof b> => !!b) : null;
  return { kind: 'full', photosFailed: photos.failed, boardsFailed: !!boards && !(await replaceBoards(boards)) };
}

export async function resetAll(): Promise<void> {
  requireBackup();
  storeOrUndo(defaults());
  const photos = await clearPhotos(), boards = await clearBoards();
  if (!photos || !boards) throw new Error(`${!photos && !boards ? 'Fotos und Taktik-Vorlagen' : photos ? 'Taktik-Vorlagen' : 'Fotos'} ließen sich nicht löschen, der Rest ist gelöscht. Bitte die App neu starten und noch einmal löschen.`);
}
export { KEY, save };
