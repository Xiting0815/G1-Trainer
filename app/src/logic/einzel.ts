/* Einzeltraining im Plan: Bereich vorschlagen, Kinder nach Note in Stufen einteilen, Übungen auswählen */
import { DRILL_AREAS, type DrillArea } from '../content';
import { drillsFor } from '../content/drills';
import type { Block, Einzel, Kid, Plan, Stage, State } from '../state/types';
import { planKidIds } from './plan';
import { openGoal } from './rating';

export const EINZEL_MIN = 5;
export const STAGES: Stage[] = [1, 2, 3];

/** Note 1–2 = Stufe 1, 3 = Stufe 2, 4–5 = Stufe 3, ohne Note Stufe 1 */
export const stageOf = (kid: Kid, area: DrillArea): Stage => { const v = kid.ratings?.[area] ?? 0; return v >= 4 ? 3 : v === 3 ? 2 : 1; };
export const kidStage = (e: Einzel, kid: Kid): Stage => e.stage[kid.id] || stageOf(kid, e.area);

/** Bereiche, in denen das Kind am ehesten Förderung braucht: das Förderziel, sonst alle mit der schwächsten Note */
export function needAreas(kid: Kid): DrillArea[] {
  const g = openGoal(kid);
  const hit = DRILL_AREAS.find((a) => a.key === g?.area);
  if (hit) return [hit.key];
  const r = DRILL_AREAS.map((a) => ({ k: a.key, v: kid.ratings?.[a.key] })).filter((x): x is { k: DrillArea; v: number } => !!x.v);
  const low = Math.min(...r.map((x) => x.v));
  return r.filter((x) => x.v === low).map((x) => x.k);
}
/** Tag, an dem der Bereich zuletzt im Einzeltraining dran war, leer = noch nie */
const lastDay = (s: State, a: DrillArea) => s.sessions.reduce((d, p) => (p.einzel?.area === a && p.day > d ? p.day : d), '');

/** Bereich, den die meisten Kinder brauchen; bei Gleichstand der, der am längsten nicht dran war */
export function suggestArea(kidIds: string[], s: State): DrillArea {
  const n = new Map(DRILL_AREAS.map((a) => [a.key, 0]));
  s.kids.forEach((k) => { if (!kidIds.includes(k.id)) return; needAreas(k).forEach((a) => n.set(a, n.get(a)! + 1)); });
  return DRILL_AREAS.map((a) => a.key).sort((a, b) => n.get(b)! - n.get(a)! || lastDay(s, a).localeCompare(lastDay(s, b)))[0];
}

/** Zwei Übungen je Stufe, reihum: turn zählt weiter */
export function picksFor(area: DrillArea, turn: number): Einzel['picks'] {
  const out = {} as Einzel['picks'];
  STAGES.forEach((st) => { const l = drillsFor(area, st); out[st] = [0, 1].map((i) => l[(turn * 2 + i) % l.length].id); });
  return out;
}
export function newEinzel(kidIds: string[], s: State, area = suggestArea(kidIds, s)): Einzel {
  return { area, stage: {}, picks: picksFor(area, s.sessions.filter((p) => p.einzel?.area === area).length) };
}
/** Gibt es in diesem Bereich mehr als die zwei gezeigten Übungen je Stufe? */
export const canSwap = (area: DrillArea) => STAGES.some((st) => drillsFor(area, st).length > 2);
/** Andere Übungen derselben Stufen */
export function nextPicks(e: Einzel): void {
  STAGES.forEach((st) => { const l = drillsFor(e.area, st), i = l.findIndex((d) => d.id === e.picks[st][1]); e.picks[st] = [1, 2].map((k) => l[(i + k) % l.length].id); });
}

/** Zeit für das Einzeltraining kommt von Station(en) und Spiel, die Gesamtdauer bleibt gleich */
function shift(blocks: Block[], sign: 1 | -1) {
  const st = blocks.filter((b) => b.type === 'station'), single = blocks.find((b) => b.type === 'single');
  const play = blocks.filter((b) => b.type === 'final' || b.type === 'funino-play').slice(-1)[0];
  if (single) single.minutes += sign * 2; else st.forEach((b) => { b.minutes += sign; });
  if (play) play.minutes += sign * (single ? 3 : 2);
}
export const canEinzel = (p: Plan) => !p.legacy && !!p.stations && p.blocks.some((b) => b.type === 'single' || b.type === 'station') && p.blocks.some((b) => b.type === 'final' || b.type === 'funino-play');
export function addEinzel(p: Plan, s: State): boolean {
  if (p.einzel || !canEinzel(p)) return false;
  shift(p.blocks, -1);
  const i = p.blocks.findIndex((b) => b.key === 'begruessung');
  p.blocks.splice(i + 1, 0, { type: 'einzel', label: 'Einzeltraining', minutes: EINZEL_MIN, phase: null, key: null, round: null, exerciseId: null });
  p.einzel = newEinzel(planKidIds(p, s), s);
  return true;
}
export function removeEinzel(p: Plan): void {
  if (!p.einzel) return;
  p.blocks = p.blocks.filter((b) => b.type !== 'einzel');
  delete p.einzel;
  shift(p.blocks, 1);
}
/** Anwesende Kinder je Stufe */
export function einzelGroups(p: Plan, s: State): Record<Stage, Kid[]> {
  const out: Record<Stage, Kid[]> = { 1: [], 2: [], 3: [] };
  if (p.einzel) planKidIds(p, s).forEach((id) => { const k = s.kids.find((x) => x.id === id); if (k) out[kidStage(p.einzel!, k)].push(k); });
  return out;
}
