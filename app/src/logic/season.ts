/* Saisonplan: Phasen (Halle/draußen), 4-Wochen-Blöcke mit Technik-Schwerpunkt, Ferien */
import { TECH_KEYS } from '../content';
import { HOLIDAYS_2027 } from '../content/holidays';
import type { Matchday, Season, State, TechArea, Venue } from '../state/types';
import { isoDay, parseDay } from './plan';

export const BLOCK_ORDER: TechArea[] = ['dribbling', 'annahme', 'schuss', 'ueberblick'];
const DAY = 86400000;
export const addDays = (day: string, n: number) => { const d = parseDay(day); d.setDate(d.getDate() + n); return isoDay(d); };
export const mondayOf = (day: string) => { const d = parseDay(day); return addDays(day, -((d.getDay() + 6) % 7)); };
const daysBetween = (a: string, b: string) => Math.round((parseDay(b).getTime() - parseDay(a).getTime()) / DAY);
export const blockEnd = (b: { start: string; weeks: number }) => addDays(b.start, b.weeks * 7 - 1);

let n = 0;
const bid = () => 'b' + Date.now().toString(36) + (n++).toString(36);

export function defaultSeason(_today?: string): Season {
  const start = '2027-01-04';
  const blocks: Season['blocks'] = [];
  for (let d = start, i = 0; d <= '2027-12-31'; d = addDays(d, 28), i++) blocks.push({ id: 'b' + (i + 1), start: d, weeks: 4, tech: BLOCK_ORDER[i % 4] });
  return {
    start,
    phases: [
      { from: start, to: '2027-02-28', venue: 'halle' },
      { from: '2027-03-01', to: '2027-06-27', venue: 'draussen' },
      { from: '2027-08-07', to: '2027-10-31', venue: 'draussen' },
      { from: '2027-11-01', to: '2028-02-29', venue: 'halle' },
    ],
    blocks,
    holidays: HOLIDAYS_2027.map((h) => ({ ...h })),
  };
}

/** Schwerpunkt am Tag: bei Überlappung gewinnt der später beginnende Block */
export function seasonFocus(season: Season, day: string): TechArea | null {
  const b = season.blocks.filter((x) => x.start <= day && day <= blockEnd(x)).sort((a, c) => c.start.localeCompare(a.start))[0];
  return b ? b.tech : null;
}
export function venueFor(season: Season, day: string): Venue | null {
  return season.phases.find((p) => p.from <= day && day <= p.to)?.venue ?? null;
}
export function isHoliday(season: Season, day: string): { name: string } | null {
  const h = season.holidays.find((x) => x.from <= day && day <= x.to);
  return h ? { name: h.name } : null;
}

/** Folgeblöcke ab Index `from` lückenlos hintereinander legen */
export function rechain(season: Season, from: number): void {
  const bs = season.blocks.sort((a, b) => a.start.localeCompare(b.start));
  for (let i = from + 1; i < bs.length; i++) bs[i].start = addDays(bs[i - 1].start, bs[i - 1].weeks * 7);
}
export function addBlock(season: Season, tech?: TechArea): void {
  const last = season.blocks.slice().sort((a, b) => a.start.localeCompare(b.start)).at(-1);
  const start = last ? addDays(last.start, last.weeks * 7) : season.start;
  const t = tech || BLOCK_ORDER[(BLOCK_ORDER.indexOf(last?.tech as TechArea) + 1) % 4];
  season.blocks.push({ id: bid(), start, weeks: 4, tech: t });
}

/** Spieltag in den nächsten 1–7 Tagen nach `day` → Generalprobe vorschlagen */
export function rehearsalFor(s: State, day: string): Matchday | null {
  return s.matchdays.filter((m) => { const d = daysBetween(day, m.date); return d >= 1 && d <= 7; }).sort((a, b) => a.date.localeCompare(b.date))[0] || null;
}

export interface WeekRow { week: string; tech: TechArea | null; venue: Venue | null; holiday?: string; trainings: number; matchday?: string }
export function weeksOverview(s: State): WeekRow[] {
  const se = s.season;
  const ends = [...se.blocks.map(blockEnd), ...se.phases.map((p) => p.to)].filter((d) => d <= '2100-01-01');
  const last = ends.length ? ends.sort().at(-1)! : addDays(se.start, 52 * 7);
  const out: WeekRow[] = [];
  for (let w = mondayOf(se.start); w <= last && out.length < 80; w = addDays(w, 7)) {
    const sun = addDays(w, 6), mid = addDays(w, 2);
    const hol = se.holidays.find((h) => h.from <= sun && h.to >= w && daysBetween(h.from > w ? h.from : w, h.to < sun ? h.to : sun) >= 2);
    const md = s.matchdays.filter((m) => m.date >= w && m.date <= sun).sort((a, b) => a.date.localeCompare(b.date))[0];
    const row: WeekRow = { week: w, tech: seasonFocus(se, mid), venue: venueFor(se, mid), trainings: s.sessions.filter((p) => p.day >= w && p.day <= sun).length };
    if (hol) row.holiday = hol.name;
    if (md) row.matchday = md.id;
    out.push(row);
  }
  return out;
}

/* Normalisierung (von normalize.ts direkt aufgerufen, kein Zyklus) */
const isDayStr = (v: unknown): v is string => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v);
const o = (v: unknown): Record<string, any> => (v && typeof v === 'object' && !Array.isArray(v) ? (v as any) : {});
export function normSeason(v: unknown): Season {
  const src = o(v);
  if (!Object.keys(src).length) return defaultSeason();
  const def = defaultSeason();
  const ids = new Set<string>();
  const blocks = (Array.isArray(src.blocks) ? src.blocks : []).map(o)
    .filter((b) => isDayStr(b.start) && TECH_KEYS.includes(b.tech))
    .map((b) => {
      let id = typeof b.id === 'string' ? b.id.replace(/[^A-Za-z0-9_-]/g, '').slice(0, 40) : '';
      while (!id || ids.has(id)) id = bid();
      ids.add(id);
      const w = parseInt(String(b.weeks), 10);
      return { id, start: b.start, weeks: isNaN(w) ? 4 : Math.min(12, Math.max(1, w)), tech: b.tech as TechArea };
    }).slice(0, 60);
  const phases = (Array.isArray(src.phases) ? src.phases : []).map(o)
    .filter((p) => isDayStr(p.from) && isDayStr(p.to) && p.from <= p.to && (p.venue === 'halle' || p.venue === 'draussen'))
    .map((p) => ({ from: p.from, to: p.to, venue: p.venue as Venue })).slice(0, 20);
  const holidays = (Array.isArray(src.holidays) ? src.holidays : []).map(o)
    .filter((h) => isDayStr(h.from) && isDayStr(h.to) && h.from <= h.to)
    .map((h) => ({ from: h.from, to: h.to, name: String(h.name || 'Ferien').replace(/[<>"'`&]/g, '').slice(0, 60) })).slice(0, 30);
  return { start: isDayStr(src.start) ? src.start : def.start, phases: Array.isArray(src.phases) ? phases : def.phases, blocks: Array.isArray(src.blocks) ? blocks : def.blocks, holidays: Array.isArray(src.holidays) ? holidays : def.holidays };
}
