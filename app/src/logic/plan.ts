/* Hilfen rund um einen Trainingsplan: Kinder, Gruppen, Mitnehmliste, Aufbau-Checkliste (Port aus js/app.js) */
import { byId, matLabel, type Exercise, type MaterialKey } from '../content';
import type { Kid, Plan, State } from '../state/types';

export const isoDay = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const parseDay = (s: string) => new Date(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10), 12);
export const todayIso = (now = new Date()) => isoDay(now);
export const activeKids = (s: State) => s.kids.filter((k) => k.active);
export const isSolo = (p: Plan) => p.mode === 'solo' || (!p.mode && (p.stations?.length ?? 0) === 1);
export const firstName = (k: Kid) => k.name.split(' ')[0];
/** Vorname; bei gleichem Vornamen mit Anfangsbuchstabe des Nachnamens, notfalls voller Name */
export function kidLabel(k: Kid, all: Kid[]): string {
  const initial = (x: Kid) => (x.name.trim().split(/\s+/).slice(1).pop() || '')[0] || '';
  const same = all.filter((x) => x.id !== k.id && firstName(x) === firstName(k));
  if (!same.length || !initial(k)) return firstName(k);
  return same.some((x) => initial(x) === initial(k)) ? k.name : `${firstName(k)} ${initial(k)}.`;
}

/** Anwesende (wenn erfasst) sonst alle aktiven Kinder – nur vorhandene */
export function planKidIds(p: Plan, s: State): string[] {
  const ids = new Set(s.kids.map((k) => k.id));
  if (p.attendees) return p.attendees.filter((id) => ids.has(id));
  return activeKids(s).map((k) => k.id);
}
export function planCount(p: Plan, s: State): number {
  if (p.attendees) return planKidIds(p, s).length;
  return activeKids(s).length || p.count || 0;
}

const avgOr3 = (k: Kid) => { const v = Object.values(k.ratings || {}).filter((x): x is number => !!x); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : 3; };
export const GROUPS = [{ key: 'A', name: 'Rot', color: 'var(--p-red)' }, { key: 'B', name: 'Blau', color: 'var(--p-blue)' }, { key: 'C', name: 'Gelb', color: 'var(--p-yellow)' }];
/** Gruppen A/B/C nach Jahrgang und Leistung; Override bleibt, neue Kinder in die kleinste Gruppe */
export function planGroups(p: Plan, s: State): Kid[][] {
  const ids = planKidIds(p, s);
  const byKid = new Map(s.kids.map((k) => [k.id, k]));
  const kids = ids.map((id) => byKid.get(id)!).filter(Boolean);
  if (p.groupOverride) {
    const out = p.groupOverride.map((g) => g.filter((id) => ids.includes(id)).map((id) => byKid.get(id)!));
    const placed = new Set(out.flat().map((k) => k.id));
    kids.filter((k) => !placed.has(k.id)).forEach((k) => out.slice().sort((a, b) => a.length - b.length)[0].push(k));
    return out;
  }
  kids.sort((a, b) => (a.year || 0) - (b.year || 0) || avgOr3(b) - avgOr3(a));
  const out: Kid[][] = [[], [], []];
  kids.forEach((k, i) => out[Math.floor((i * 3) / kids.length)].push(k));
  return out;
}
/** Runde r (1–3): Gruppe g steht an Station (g + r - 1) % 3 */
export const stationOf = (g: number, round: number) => (g + round - 1) % 3;

export function qtyNum(q: string | undefined, n: number): number {
  const m = String(q || '').match(/(\d+)/); const v = m ? +m[1] : 1;
  if (/kind/i.test(q || '')) return v * n;
  if (/paar/i.test(q || '')) return v * Math.ceil(n / 2);
  if (/team|gruppe|bahn/i.test(q || '')) return v * 2;
  return v;
}
type Qty = Exercise & { materialQty?: Record<string, string> };
export function packList(p: Plan, s: State): [MaterialKey, number][] {
  const n = Math.max(1, planCount(p, s));
  const tot: Partial<Record<MaterialKey, number>> = {};
  const addEx = (ex: Qty | undefined, k: number) => ex && ex.material.forEach((m) => { tot[m] = (tot[m] || 0) + qtyNum(ex.materialQty?.[m], k); });
  const maxEx = (list: (Qty | undefined)[], k: number) => {
    const t: Partial<Record<MaterialKey, number>> = {};
    list.forEach((ex) => ex && ex.material.forEach((m) => { t[m] = Math.max(t[m] || 0, qtyNum(ex.materialQty?.[m], k)); }));
    (Object.entries(t) as [MaterialKey, number][]).forEach(([m, v]) => { tot[m] = (tot[m] || 0) + v; });
  };
  const st = (p.stations || []).map((id) => byId(id) as Qty | undefined);
  if (isSolo(p)) { addEx(st[0], n); maxEx([byId(p.funinoLearn) as Qty, byId(p.funinoPlay) as Qty], n); }
  else st.forEach((ex) => addEx(ex, Math.ceil(n / 3)));
  if (!p.stations) p.blocks.forEach((b) => addEx(byId(b.exerciseId) as Qty, n));
  tot.baelle = Math.max(tot.baelle || 0, n + 2);
  if (tot.minitore) tot.minitore = Math.min(tot.minitore, 4);
  return Object.entries(tot) as [MaterialKey, number][];
}
export const matText = (ex: Exercise) => ex.material.map(matLabel).join(', ');

export interface SetupItem { key: string; title: string; sub: string; note: string }
export function setupItems(p: Plan): SetupItem[] {
  const items: SetupItem[] = [];
  const solo = isSolo(p);
  (p.stations || []).forEach((id, i) => {
    const ex = byId(id); if (!ex) return;
    items.push({ key: 's' + i, title: solo ? 'Station: ' + ex.name : `Station ${i + 1}: ${ex.name}${i === 2 ? ' (Funino-Feld)' : ''}`, sub: matText(ex) || 'kein Material', note: ex.setup });
  });
  if (solo) {
    const f = byId(p.funinoPlay) || byId(p.funinoLearn);
    if (f) items.push({ key: 'f', title: 'Funino-Feld: 4 Minitore + Schusszonen', sub: matText(f), note: f.setup });
  }
  items.push({ key: 'x', title: 'Ballkiste offen, Platz für Trinkflaschen', sub: '', note: '' });
  return items;
}

/** Nov–März Halle, sonst draußen */
export const defaultVenueFor = (day: string) => { const m = parseDay(day).getMonth(); return m >= 10 || m <= 2 ? 'halle' : 'draussen'; };
export function nextFreeDay(s: State, now = new Date()): string {
  const wd = s.settings.trainingDay ?? 3;
  const taken = new Set(s.planned.map((p) => p.day).concat(s.sessions.map((x) => x.day)));
  const d = new Date(now); d.setHours(12, 0, 0, 0);
  for (let i = 0; i < 200; i++) { if (d.getDay() === wd && !taken.has(isoDay(d))) return isoDay(d); d.setDate(d.getDate() + 1); }
  return isoDay(now);
}
export function relDay(day: string, now = new Date()): string {
  const diff = Math.round((parseDay(day).getTime() - parseDay(isoDay(now)).getTime()) / 86400000);
  if (diff === 0) return 'heute';
  if (diff === 1) return 'morgen';
  if (diff > 1) return `in ${diff} Tagen`;
  return diff === -1 ? 'gestern' : `vor ${-diff} Tagen`;
}
export const fmtDay = (day: string, opts: Intl.DateTimeFormatOptions = { weekday: 'short', day: '2-digit', month: '2-digit' }) => parseDay(day).toLocaleDateString('de-DE', opts);
export const planMinutes = (p: Plan) => p.blocks.reduce((a, b) => a + b.minutes, 0);
export const planById = (s: State, id: string) => s.planned.find((p) => p.id === id) || s.sessions.find((p) => p.id === id);

/** Läuft im Timer schon ein anderes Training? */
export function timerConflict(s: State, planId: string): Plan | null {
  const lt = s.liveTimer;
  if (!lt || lt.planId === planId) return null;
  return s.planned.find((p) => p.id === lt.planId) || null;
}
