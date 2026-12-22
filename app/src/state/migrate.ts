/* Übernahme der Daten aus der alten App (localStorage g1trainer.v1, Format version 2). */
import { normState, defaults } from './normalize';
import type { State } from './types';

export function migrateFromV1(v1: unknown): State {
  if (!v1 || typeof v1 !== 'object' || Array.isArray(v1)) return defaults();
  const src = { ...(v1 as Record<string, any>) };
  const planned = Array.isArray(src.planned) ? src.planned.slice() : [];
  if (src.draft) planned.push({ ...src.draft, attendees: null });
  src.planned = planned.map((p: any) => (p && typeof p === 'object' ? { ...p, legacy: true } : p));
  delete src.draft;
  const s = normState(src);
  s.version = 3;
  return s;
}
