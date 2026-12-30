/* Abläufe der Trainingsübungen für die 3D-Ansicht. Feld, Geräte und Schritttexte kommen aus der Skizze der Übung, hier stehen nur die Bewegungen (Kurzschrift: features/pitch/script.ts). */
import { byId } from '..';
import type { Play } from '../../features/pitch/play';
import { kid, pt } from '../../features/pitch/script';

export interface Draft extends Partial<Pick<Play, 'objects' | 'captions' | 'bibLabel' | 'skittles' | 'tipped'>> {
  /** Funino-Feld ohne Minitore */
  noGoals?: boolean;
  /** Kind für „Näher ran“, je Schritt eines */
  focus: string;
  /** 'id x,y[ radius]', getrennt durch Komma und Leerzeichen */
  balls?: string;
  kids: Record<string, string>;
}
export function toPlay(id: string, d: Draft): Play {
  const sketch = byId(id)?.sketch; if (!sketch) throw new Error('Übung ohne Skizze: ' + id);
  const { focus, balls, kids, noGoals, objects = sketch.objects, ...rest } = d, list = (balls ? balls.split(', ') : []).map((b) => { const [n, at, r] = b.split(' '); return { id: n, at: pt(at), r: r ? Number(r) : undefined }; }), names = list.map((b) => b.id);
  return { id, field: sketch.field, objects: sketch.field === 'funino' ? [...FUNINO.filter((o) => !noGoals || o.type !== 'goal'), ...objects] : objects, captions: sketch.steps.map((s) => s.caption), ...rest, focus: focus.split(' '), balls: list, kids: Object.entries(kids).map(([k, t]) => kid(k, t, names)) };
}
import { DRAUSSEN } from './draussen';
import { FUNINO_UEBUNGEN } from './funino';
import { HALLE } from './halle';
import { SPASS } from './spass';
import { TECHNIK } from './technik';
import { VERTEILEN } from './verteilen';
import { FUNINO, MUSTER } from './muster';
export const DRAFTS: Record<string, Draft> = { ...MUSTER, ...DRAUSSEN, ...SPASS, ...FUNINO_UEBUNGEN, ...HALLE, ...VERTEILEN, ...TECHNIK };
const made = new Map<string, Play>();
export const playFor = (id: string): Play | undefined => { if (!DRAFTS[id]) return undefined; let p = made.get(id); if (!p) made.set(id, (p = toPlay(id, DRAFTS[id]))); return p; };
