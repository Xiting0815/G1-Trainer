/* Normalisierung aller geladenen/importierten Daten (Port von js/store.js, erweitert für v3).
 * Schutz gegen kaputte oder präparierte Dateien: Längen begrenzt, IDs bereinigt, nur bekannte Werte. */
import { GOAL_KEYS, isDrillArea, MAT_KEYS, TECH_KEYS } from '../content';
import { drillById, drillsFor } from '../content/drills';
import { defaultSeason, normSeason } from '../logic/season';
import type { Block, BlockType, Einzel, Goal, GoalArea, Stage, Kid, LiveTimer, Plan, RatingArea, Ratings, Settings, State, Variant } from './types';

export const BASE_AREAS = ['ballgefuehl', 'koordination', 'laufen', 'sozial'] as const;
export const RATING_KEYS: RatingArea[] = [...TECH_KEYS, ...BASE_AREAS];

export const str = (v: unknown, max = 500) => (v == null ? '' : String(v)).slice(0, max);
export function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
export const safeId = (v: unknown) => { const s = str(v, 64).replace(/[^A-Za-z0-9_-]/g, ''); return s || uid(); };
export const idOrNull = (v: unknown) => (v == null ? null : str(v, 64).replace(/[^A-Za-z0-9_-]/g, '') || null);
export const isDay = (v: unknown): v is string => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v.slice(0, 10));
export const isoOrNull = (v: unknown) => (typeof v === 'string' && !isNaN(Date.parse(v)) ? v.slice(0, 30) : null);
export const int = (v: unknown, min: number, max: number) => { const n = parseInt(String(v), 10); return isNaN(n) ? null : Math.min(max, Math.max(min, n)); };
export const num = (v: unknown, d: number) => (typeof v === 'number' && isFinite(v) ? v : d);
export const cleanLabel = (v: unknown, max = 80) => str(v, max).replace(/[<>"'`&]/g, '');
export const ids = (a: unknown) => (Array.isArray(a) ? [...new Set(a.map(idOrNull).filter((x): x is string => !!x))] : null);
export const obj = (v: unknown): Record<string, any> => (v && typeof v === 'object' && !Array.isArray(v) ? (v as any) : {});
const today = () => new Date().toISOString().slice(0, 10);

export function normRatings(r: unknown): Ratings | null {
  const o = obj(r);
  const out: Ratings = {};
  let any = false;
  RATING_KEYS.forEach((k) => { const n = int(o[k], 1, 5); if (n) { out[k] = n; any = true; } });
  return any ? out : null;
}

export function normGoal(g: unknown): Goal | null {
  const o = obj(g);
  if (!GOAL_KEYS.includes(o.area)) return null;
  const goal: Goal = { area: o.area as GoalArea, call: cleanLabel(o.call, 120), since: isoOrNull(o.since) || new Date().toISOString(), status: o.status === 'erreicht' ? 'erreicht' : 'offen' };
  const r = isoOrNull(o.reachedAt);
  if (r) goal.reachedAt = r;
  return goal;
}

export function normKid(k: unknown): Kid | null {
  const o = obj(k);
  if (!str(o.name).trim()) return null;
  const kid: Kid = {
    id: safeId(o.id),
    name: str(o.name, 80).trim(),
    birthdate: isDay(o.birthdate) ? o.birthdate.slice(0, 10) : '',
    year: int(o.year, 2000, 2100),
    ratings: normRatings(o.ratings),
    note: str(o.note, 2000),
    active: o.active !== false,
    eligible: o.eligible !== false,
    updatedAt: isoOrNull(o.updatedAt),
    createdAt: isoOrNull(o.createdAt) || undefined,
    passNr: str(o.passNr, 20).replace(/[^0-9-]/g, ''),
    history: Array.isArray(o.history) ? o.history.map((h: any) => h && { date: isoOrNull(h.date), ratings: normRatings(h.ratings) }).filter((h: any) => h && h.date && h.ratings).slice(-200) : [],
    notes: Array.isArray(o.notes) ? o.notes.map((n: any) => n && { date: isoOrNull(n.date), text: str(n.text, 500) }).filter((n: any) => n && n.date && n.text).slice(-200) : [],
    goal: normGoal(o.goal),
    goalObs: Array.isArray(o.goalObs) ? o.goalObs.map((x: any) => x && { date: isoOrNull(x.date), planId: idOrNull(x.planId), ok: !!x.ok }).filter((x: any) => x && x.date && x.planId).slice(-300) : [],
  };
  if (o.team === 'G1' || o.team === 'G2') kid.team = o.team;
  if (!kid.createdAt) delete kid.createdAt;
  if (!kid.passNr) delete kid.passNr;
  if (!kid.year && kid.birthdate) kid.year = +kid.birthdate.slice(0, 4);
  return kid;
}

const BLOCK_TYPES: BlockType[] = ['ritual', 'ex', 'station', 'pause', 'final', 'single', 'einzel', 'funino-learn', 'funino-play'];
export function normBlock(b: unknown): Block | null {
  const o = obj(b);
  if (!BLOCK_TYPES.includes(o.type)) return null;
  return {
    type: o.type,
    label: cleanLabel(o.label),
    minutes: int(o.minutes, 1, 120) || 5,
    phase: ['aufwaermen', 'hauptteil', 'abschluss'].includes(o.phase) ? o.phase : null,
    key: ['aufbau', 'begruessung', 'trinken', 'verabschiedung', 'freispiel'].includes(o.key) ? o.key : null,
    round: int(o.round, 1, 3),
    exerciseId: idOrNull(o.exerciseId),
  };
}

export function normEinzel(e: unknown): Einzel | null {
  const o = obj(e);
  if (!isDrillArea(o.area)) return null;
  const area = o.area, picks = {} as Einzel['picks'], stage: Einzel['stage'] = {};
  ([1, 2, 3] as Stage[]).forEach((n) => {
    picks[n] = [...new Set(ids(obj(o.picks)[n]) || [])].filter((id) => { const d = drillById(id); return !!d && d.area === area && d.stage === n; }).slice(0, 4);
    // Unvollständige Auswahl auffüllen, damit jede Stufe zwei Übungen hat
    drillsFor(area, n).forEach((d) => { if (picks[n].length < 2 && !picks[n].includes(d.id)) picks[n].push(d.id); });
  });
  Object.entries(obj(o.stage)).slice(0, 100).forEach(([k, v]) => { const id = idOrNull(k), n = int(v, 1, 3); if (id && n) stage[id] = n as Stage; });
  return { area, stage, picks };
}

const VARIANTS: Variant[] = ['leichter', 'normal', 'schwerer'];
/** Gruppen A/B/C: jedes Kind höchstens einmal */
function normGroups(g: unknown): string[][] | null {
  if (!Array.isArray(g) || g.length !== 3) return null;
  const seen = new Set<string>();
  return g.map((x) => (ids(x) || []).filter((id) => !seen.has(id) && !!seen.add(id)));
}

export function normPlan(p: unknown): Plan | null {
  const o = obj(p);
  const blocks = Array.isArray(o.blocks) ? o.blocks.map(normBlock).filter((b): b is Block => !!b) : [];
  if (!blocks.length) return null;
  const vo: Plan['variantOverride'] = {};
  Object.entries(obj(o.variantOverride)).slice(0, 100).forEach(([kid, m]) => {
    const k = idOrNull(kid); if (!k) return;
    const inner: Record<string, Variant> = {};
    Object.entries(obj(m)).slice(0, 50).forEach(([ex, v]) => { const e = idOrNull(ex); if (e && VARIANTS.includes(v as Variant)) inner[e] = v as Variant; });
    if (Object.keys(inner).length) vo[k] = inner;
  });
  const plan: Plan = {
    id: safeId(o.id),
    day: isDay(o.day) ? o.day.slice(0, 10) : (isoOrNull(o.date) ? o.date.slice(0, 10) : today()),
    date: isoOrNull(o.date),
    venue: o.venue === 'draussen' ? 'draussen' : 'halle',
    mode: o.mode === 'solo' ? 'solo' : o.mode === 'team' ? 'team' : undefined,
    minutes: int(o.minutes, 1, 300),
    attendees: ids(o.attendees),
    count: int(o.count, 0, 99),
    focus: RATING_KEYS.includes(o.focus) ? o.focus : null,
    autoFocus: o.autoFocus !== false,
    level: (int(o.level, 1, 3) || 2) as 1 | 2 | 3,
    material: Array.isArray(o.material) ? o.material.filter((m: any) => MAT_KEYS.includes(m)) : undefined,
    funinoStep: int(o.funinoStep, 1, 4),
    stations: Array.isArray(o.stations) ? o.stations.map(idOrNull) : undefined,
    funinoLearn: idOrNull(o.funinoLearn),
    funinoPlay: idOrNull(o.funinoPlay),
    blocks,
    setupDone: Object.fromEntries(Object.entries(obj(o.setupDone)).filter(([k]) => /^[a-z0-9]{1,4}$/.test(k)).map(([k, v]) => [k, !!v])),
    groupOverride: normGroups(o.groupOverride),
    variantOverride: vo,
    rating: int(o.rating, 0, 5) || 0,
    note: str(o.note, 2000),
  };
  if (o.withG2) plan.withG2 = true;
  if (o.legacy) plan.legacy = true;
  const einzel = normEinzel(o.einzel);
  if (einzel && blocks.some((b) => b.type === 'einzel')) plan.einzel = einzel;
  else plan.blocks = blocks.filter((b) => b.type !== 'einzel');
  (['mode', 'stations', 'material'] as const).forEach((k) => plan[k] === undefined && delete plan[k]);
  return plan;
}

export function normLiveTimer(lt: unknown): LiveTimer | null {
  const o = obj(lt);
  if (!str(o.planId)) return null;
  return {
    planId: str(o.planId, 64), idx: int(o.idx, 0, 50) || 0, running: !!o.running,
    endsAt: typeof o.endsAt === 'number' ? o.endsAt : null, remaining: num(o.remaining, 0),
    rem: Object.fromEntries(Object.entries(obj(o.rem)).filter(([k, v]) => /^\d+$/.test(k) && typeof v === 'number')) as Record<string, number>,
    startedAt: num(o.startedAt, Date.now()),
  };
}

export function normSettings(s0: unknown): Settings {
  const s = obj(s0);
  const d = defaults().settings;
  const st: Settings = {
    club: str(s.club, 80) || d.club,
    team: str(s.team, 80) || d.team,
    material: Array.isArray(s.material) ? s.material.filter((m: any) => MAT_KEYS.includes(m)) : d.material,
    sound: s.sound !== false,
    trainingDay: int(s.trainingDay, 0, 6) ?? 3,
    g1Year: int(s.g1Year, 2000, 2100) || undefined,
    chantStart: s.chantStart != null ? str(s.chantStart, 400) : undefined,
    chantEnd: s.chantEnd != null ? str(s.chantEnd, 400) : undefined,
    lastMode: s.lastMode === 'team' ? 'team' : s.lastMode === 'solo' ? 'solo' : undefined,
    lastExport: isoOrNull(s.lastExport),
    theme: s.theme === 'dark' || s.theme === 'light' ? s.theme : 'auto',
    ...(s.photosV1Done === true ? { photosV1Done: true } : {}),
    ...(s.holidaysFixed === 1 ? { holidaysFixed: 1 } : {}),
  };
  (Object.keys(st) as (keyof Settings)[]).forEach((k) => st[k] === undefined && delete st[k]);
  return st;
}

export function defaults(): State {
  return {
    version: 3,
    settings: { club: '1. FC Hochstadt', team: 'G-Jugend (Bambini)', material: MAT_KEYS.slice(), sound: true, trainingDay: 3, lastExport: null, theme: 'auto' },
    kids: [], sessions: [], planned: [], favorites: [], liveTimer: null,
    matchdays: [], liveMatch: null, season: defaultSeason(), attempts: [],
  };
}

/** Erweiterungspunkte für Spieltag, Saison, Challenges (Task 13–16) */
export const extraNormalizers: { [K in 'matchdays' | 'liveMatch' | 'season' | 'attempts']?: (v: unknown, s: State) => State[K] } = {};

export function normState(data: unknown): State {
  const src = obj(data);
  const st = defaults();
  st.settings = normSettings(src.settings);
  st.kids = (Array.isArray(src.kids) ? src.kids : []).map(normKid).filter((k): k is Kid => !!k);
  const seen = new Set<string>();
  st.kids.forEach((k) => { while (seen.has(k.id)) k.id = uid(); seen.add(k.id); });
  st.sessions = (Array.isArray(src.sessions) ? src.sessions : []).map(normPlan).filter((p): p is Plan => !!p)
    .map((x) => { x.attendees = x.attendees || []; x.date = x.date || x.day + 'T12:00:00'; return x; });
  st.planned = (Array.isArray(src.planned) ? src.planned : []).map(normPlan).filter((p): p is Plan => !!p);
  st.favorites = (Array.isArray(src.favorites) ? src.favorites : []).map(idOrNull).filter((x): x is string => !!x);
  st.liveTimer = normLiveTimer(src.liveTimer);
  st.season = normSeason(src.season);
  // 3er-Platzhalter ohne Datum = noch nicht bewertet
  st.kids.forEach((k) => {
    if (k.ratings && !k.updatedAt && !k.history.length && BASE_AREAS.every((a) => k.ratings![a] === 3) && Object.keys(k.ratings).length === 4) k.ratings = null;
  });
  (Object.keys(extraNormalizers) as (keyof typeof extraNormalizers)[]).forEach((k) => { (st as any)[k] = extraNormalizers[k]!(src[k], st); });
  return st;
}
