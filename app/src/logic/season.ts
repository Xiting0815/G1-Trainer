/* Saisonplan: Phasen (Halle/draußen), 4-Wochen-Blöcke mit Technik-Schwerpunkt, Ferien */
import { TECH_KEYS } from '../content';
import { HOLIDAYS } from '../content/holidays';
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
    holidays: HOLIDAYS.map((h) => ({ ...h })),
  };
}

const LIMIT = { blocks: 60, phases: 20, holidays: 30 };
const lastDayOfFeb = (y: number) => (y % 4 === 0 && (y % 100 !== 0 || y % 400 === 0) ? `${y}-02-29` : `${y}-02-28`);
/** Halle/draußen eines Jahres wie 2027: draußen ab März bis zu den Sommerferien und danach bis Oktober, Halle von November bis Februar */
function yearPhases(y: number, holidays: Season['holidays']): Season['phases'] {
  const summer = holidays.find((h) => h.from.startsWith(y + '-06') || h.from.startsWith(y + '-07'));
  return [
    { from: `${y}-03-01`, to: summer ? addDays(summer.from, -1) : `${y}-06-30`, venue: 'draussen' },
    { from: summer ? addDays(summer.to, 1) : `${y}-08-15`, to: `${y}-10-31`, venue: 'draussen' },
    { from: `${y}-11-01`, to: lastDayOfFeb(y + 1), venue: 'halle' },
  ];
}
/** Saison über das Planjahr hinaus fortschreiben (gut ein halbes Jahr voraus); alte Einträge fallen weg, wenn die Grenzen erreicht sind. true = geändert */
export function extendSeason(se: Season, today: string): boolean {
  const horizon = addDays(today, 200), before = JSON.stringify(se);
  // nur Ferien nach den letzten eingetragenen: selbst gelöschte kommen nicht wieder
  const lastHol = se.holidays.map((h) => h.to).sort().at(-1) || addDays(today, -1);
  HOLIDAYS.forEach((h) => { if (h.from > lastHol && h.from <= horizon) se.holidays.push({ ...h }); });
  se.holidays.sort((a, b) => a.from.localeCompare(b.from));
  const lastEnd = () => se.blocks.map(blockEnd).sort().at(-1) || addDays(today, -1);
  if (!se.blocks.length) se.blocks.push({ id: bid(), start: mondayOf(today), weeks: 4, tech: BLOCK_ORDER[0] });
  while (lastEnd() < horizon) addBlock(se);
  const lastTo = () => se.phases.map((p) => p.to).sort().at(-1) || addDays(today, -1);
  for (let y = +lastTo().slice(0, 4); lastTo() < horizon && y < 2200; y++) {
    yearPhases(y, se.holidays).forEach((p) => { if (p.from > lastTo() && p.from <= p.to) se.phases.push(p); });
  }
  const trim = <T>(list: T[], end: (x: T) => string, max: number) => { list.sort((a, b) => end(a).localeCompare(end(b))); while (list.length > max) list.shift(); };
  trim(se.blocks, blockEnd, LIMIT.blocks); se.blocks.sort((a, b) => a.start.localeCompare(b.start));
  trim(se.phases, (p) => p.to, LIMIT.phases); se.phases.sort((a, b) => a.from.localeCompare(b.from));
  trim(se.holidays, (h) => h.to, LIMIT.holidays);
  return JSON.stringify(se) !== before;
}

/** Gespeicherte Saisonpläne einmalig an die amtlichen Ferien anpassen: alte Fehleinträge berichtigen, Weihnachten 2026/27 ergänzen.
 *  Nur exakt die früher ausgelieferten Einträge werden geändert; eigene Ferien bleiben. true = geändert */
export function fixKnownHolidays(s: State): boolean {
  if (s.settings.holidaysFixed === 1) return false;
  const hs = s.season.holidays;
  const fix = (from: string, to: string, name: string, next: { to?: string; name?: string }) => hs.forEach((h) => { if (h.from === from && h.to === to && h.name === name) Object.assign(h, next); });
  fix('2027-10-04', '2027-10-16', 'Herbstferien (unbestätigt)', { name: 'Herbstferien' });
  fix('2027-12-23', '2028-01-08', 'Weihnachtsferien', { to: '2028-01-11' });
  fix('2028-04-03', '2028-04-14', 'Osterferien (unbestätigt)', { name: 'Osterferien' });
  const xmas = { from: '2026-12-23', to: '2027-01-12', name: 'Weihnachtsferien' };
  if (!hs.some((h) => h.from <= xmas.to && xmas.from <= h.to)) hs.push(xmas);
  hs.sort((a, b) => a.from.localeCompare(b.from));
  s.settings.holidaysFixed = 1;
  return true;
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
