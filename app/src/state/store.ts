/* Zentraler Zustand: localStorage g1trainer.v2. Die Daten der alten App (g1trainer.v1*) werden nur gelesen. */
import { signal } from '@preact/signals';
import { normState, defaults, uid as mkUid } from './normalize';
import { migrateFromV1 } from './migrate';
import { importPhotos, photosAvailable, probePhotos } from './photos';
import type { State } from './types';
import { extendSeason, fixKnownHolidays } from '../logic/season';
import { todayIso } from '../logic/plan';
import '../logic/match'; // registriert die Spieltag-Normalisierung
import '../logic/challenge'; // registriert die Challenge-Normalisierung

export const KEY = 'g1trainer.v2';
export const BAK = KEY + '.bak';
export const V1 = 'g1trainer.v1';
export const V1_PHOTOS = 'g1trainer.v1.photos';

export const state = signal<State>(defaults());
export const loadProblem = signal<string | null>(null);
export const saveError = signal<string | null>(null);
export const migrated = signal(false);
export const uid = mkUid;

function read(k: string): string | null { try { return localStorage.getItem(k); } catch { return null; } }
function write(k: string, v: string): boolean { try { localStorage.setItem(k, v); return true; } catch { return false; } }

export async function init(): Promise<void> {
  loadProblem.value = null; saveError.value = null; migrated.value = false;
  await probePhotos();
  let available = true;
  try { localStorage.getItem(KEY); } catch { available = false; loadProblem.value = 'Speicher nicht verfügbar (privater Modus?). Änderungen gehen beim Schließen verloren.'; }
  const raw = available ? read(KEY) : null;
  if (raw) {
    try { state.value = normState(JSON.parse(raw)); keepSeasonGoing(); await catchUpPhotos(); return; } catch {
      write(KEY + '.corrupt.' + Date.now(), raw);
      loadProblem.value = 'Gespeicherte Daten waren beschädigt und wurden gesichert. Bitte unter „Mehr“ eine Sicherungsdatei importieren.';
      state.value = defaults();
      return;
    }
  }
  const old = available ? read(V1) : null;
  if (!old) { state.value = defaults(); return; }
  let s: State;
  try { s = migrateFromV1(JSON.parse(old)); } catch {
    loadProblem.value = 'Die Daten der alten App waren nicht lesbar. Bitte eine Sicherungsdatei importieren.';
    state.value = defaults();
    return;
  }
  state.value = s;
  // Zuerst die eigentlichen Daten schreiben; die Zusatz-Sicherung ist entbehrlich, die alte App bleibt ohnehin unverändert
  if (!write(KEY, JSON.stringify(s))) {
    loadProblem.value = 'Speicher voll: Die Daten der alten App werden angezeigt, konnten aber noch nicht übernommen werden.';
    return;
  }
  write(BAK, JSON.stringify({ backupAt: new Date().toISOString(), ...s }));
  migrated.value = true;
  keepSeasonGoing();
  await catchUpPhotos();
}

/** Saisonplan beim Start ein halbes Jahr vorausschreiben (Blöcke, Halle/draußen, bekannte Ferien) */
function keepSeasonGoing() {
  const s = structuredClone(state.value);
  const fixed = fixKnownHolidays(s);
  if (extendSeason(s.season, todayIso()) || fixed) { state.value = s; save(); }
}

/** Fotos der alten App übernehmen – auch noch später, falls IndexedDB bei der Übernahme nicht verfügbar war */
async function catchUpPhotos(): Promise<void> {
  if (state.value.settings.photosV1Done || !photosAvailable.value) return;
  const raw = read(V1_PHOTOS);
  if (raw) { try { await importPhotos(JSON.parse(raw), false); } catch { return; } }
  state.value = { ...state.value, settings: { ...state.value.settings, photosV1Done: true } };
  save();
}

export function save(): boolean {
  if (write(KEY, JSON.stringify(state.value))) { saveError.value = null; return true; }
  saveError.value = 'Speichern fehlgeschlagen – der Speicher ist vermutlich voll. Bitte unter „Mehr“ eine Sicherung teilen.';
  return false;
}

/** Ändert den Zustand über eine Kopie und speichert. */
export function update(fn: (s: State) => void): boolean {
  const copy: State = structuredClone(state.value);
  fn(copy);
  state.value = copy;
  return save();
}

export function replaceState(s: State): boolean { state.value = s; return save(); }
