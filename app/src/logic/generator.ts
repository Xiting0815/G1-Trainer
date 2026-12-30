/* Trainingsgenerator (Port von js/generator.js) mit Technik-Schwerpunkt und kurzer Aufbauzeit in der Halle. */
import { ACTIVE, byId, TECH_KEYS, type Exercise, type MaterialKey, type Phase, type TechArea, type Venue } from '../content';
import { uid, RATING_KEYS } from '../state/normalize';
import type { Block, Kid, Plan, RatingArea, State } from '../state/types';
import { seasonFocus } from './season';
import { addEinzel } from './einzel';

type TplBlock = Omit<Block, 'exerciseId' | 'phase' | 'key' | 'round'> & Partial<Block>;
interface Tpl { label: string; minutes: number; blocks: TplBlock[] }
const r = (key: string, label: string, minutes: number): TplBlock => ({ type: 'ritual', key, label, minutes });
const drink = (): TplBlock => ({ type: 'pause', key: 'trinken', label: 'Trinkpause', minutes: 3 });

export const TEMPLATES: Record<Venue, Tpl> = {
  halle: { label: 'Halle', minutes: 60, blocks: [
    r('aufbau', 'Freies Training & Aufbau', 7), r('begruessung', 'Begrüßung & Ruf', 3),
    { type: 'station', round: 1, label: 'Stationen – Runde 1', minutes: 12 }, { type: 'station', round: 2, label: 'Stationen – Runde 2', minutes: 12 },
    drink(), { type: 'station', round: 3, label: 'Stationen – Runde 3', minutes: 12 }, { type: 'final', label: 'Abschlussspiel', minutes: 8 },
    r('verabschiedung', 'Abschlusskreis & Ruf', 3)] },
  draussen: { label: 'Draußen', minutes: 90, blocks: [
    r('aufbau', 'Freies Training & Aufbau', 7), r('begruessung', 'Begrüßung & Ruf', 3),
    { type: 'station', round: 1, label: 'Stationen – Runde 1', minutes: 18 }, drink(), { type: 'station', round: 2, label: 'Stationen – Runde 2', minutes: 18 },
    drink(), { type: 'station', round: 3, label: 'Stationen – Runde 3', minutes: 18 }, { type: 'final', label: 'Abschlussspiel', minutes: 15 },
    r('verabschiedung', 'Abschlusskreis & Ruf', 5)] },
};
export const SOLO_TEMPLATES: Record<Venue, Tpl> = {
  halle: { label: 'Halle', minutes: 60, blocks: [
    r('aufbau', 'Freies Training & Aufbau', 7), r('begruessung', 'Begrüßung & Ruf', 3), { type: 'single', label: 'Station (alle zusammen)', minutes: 15 },
    drink(), { type: 'funino-learn', label: 'Funino lernen', minutes: 10 }, { type: 'funino-play', label: 'Funino 3:3 spielen', minutes: 19 },
    r('verabschiedung', 'Abschlusskreis & Ruf', 3)] },
  draussen: { label: 'Draußen', minutes: 90, blocks: [
    r('aufbau', 'Freies Training & Aufbau', 7), r('begruessung', 'Begrüßung & Ruf', 3), { type: 'single', label: 'Station (alle zusammen)', minutes: 20 },
    drink(), { type: 'funino-learn', label: 'Funino lernen', minutes: 15 }, drink(), { type: 'funino-play', label: 'Funino 3:3 spielen', minutes: 15 },
    drink(), { type: 'funino-play', label: 'Funino-Turnier', minutes: 16 }, r('verabschiedung', 'Abschlusskreis & Ruf', 5)] },
};
export const STATION_PHASES: Phase[] = ['hauptteil', 'hauptteil', 'abschluss'];
const LIGHT = new Set<MaterialKey>(['baelle', 'leibchen', 'huetchen']);

export function avgRatings(kids: Kid[]): Record<RatingArea, number> {
  const out = {} as Record<RatingArea, number>;
  RATING_KEYS.forEach((k) => {
    const vals = kids.map((kid) => kid.ratings && kid.ratings[k]).filter((v): v is number => !!v);
    out[k] = vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : 3;
  });
  return out;
}
export function targetLevel(avg: Record<string, number>): 1 | 2 | 3 {
  const vals = Object.values(avg);
  const m = vals.reduce((a, b) => a + b, 0) / vals.length;
  return m < 2.4 ? 1 : m < 3.7 ? 2 : 3;
}
/** Schwächster bewerteter Bereich; Technik-Bereiche gehen bei Gleichstand vor. Ohne Bewertungen: null */
export function weakestArea(kids: Kid[]): RatingArea | null {
  let best: RatingArea | null = null, bv = 99;
  RATING_KEYS.forEach((k) => {
    const vals = kids.map((kid) => kid.ratings && kid.ratings[k]).filter((v): v is number => !!v);
    if (!vals.length) return;
    const m = vals.reduce((a, b) => a + b, 0) / vals.length;
    if (m < bv) { bv = m; best = k; }
  });
  return best;
}

interface Ctx {
  venue: Venue; count: number; level: 1 | 2 | 3; focus: RatingArea | null; autoFocus: boolean; material: Set<MaterialKey>;
  recent: Map<string, number>; favorites: Set<string>; light?: boolean; funinoStep: number; solo: boolean;
}
const isTech = (f: RatingArea | null): f is TechArea => !!f && (TECH_KEYS as string[]).includes(f);
function focusMatches(ex: Exercise, f: RatingArea | null) {
  if (!f) return false;
  if (isTech(f)) return ex.tech.includes(f);
  return ex.focus.includes(f) || (f === 'ballgefuehl' && ex.focus.includes('torschuss'));
}

function score(ex: Exercise, ctx: Ctx) {
  let s = 10;
  s -= Math.abs((ex.level || 1) - ctx.level) * 2;
  if (focusMatches(ex, ctx.focus)) s += isTech(ctx.focus) ? 5 : 3;
  if (ctx.favorites.has(ex.id)) s += 2;
  if (ctx.recent.has(ex.id)) s -= 6 / ctx.recent.get(ex.id)!;
  const [min, max] = ex.players || [1, 99];
  if (ctx.count && ctx.count < min) s -= 4;
  if (ctx.count && ctx.count > max) s -= 1.5;
  if (ex.venue.length === 1 && ex.venue[0] === ctx.venue) s += 1;
  if (ctx.light && ex.material.every((m) => LIGHT.has(m))) s += 4;
  if (ctx.venue === 'halle') s -= Math.max(0, ex.setupMin - 2) * 2;
  if (ctx.venue === 'halle' && ctx.solo) {
    const total = ex.setupMin + (ex.material.includes('minitore') ? 1 : 3); // Funino-Feld wird mitgenutzt oder kommt dazu
    if (total > 5) s -= 6; // Ziel Halle: Gesamtaufbau ≤ 5 min
    if (ex.material.includes('minitore')) s += 1;
  }
  return s + Math.random() * 3;
}

export const hasMaterial = (ex: Exercise, material: Set<string>) => ex.material.every((m) => material.has(m));
function candidates(phase: Phase, ctx: Ctx, exclude: Set<string>) {
  return ACTIVE.filter((ex) => ex.phase === phase && ex.venue.includes(ctx.venue) && !exclude.has(ex.id) && hasMaterial(ex, ctx.material));
}
const FALLBACK: Record<Phase, Phase[]> = { abschluss: ['hauptteil', 'aufwaermen'], hauptteil: ['aufwaermen', 'abschluss'], aufwaermen: ['hauptteil'] };

function pick(phase: Phase, ctx: Ctx, exclude: Set<string>): Exercise | null {
  let list = candidates(phase, ctx, exclude);
  if (!list.length) for (const alt of FALLBACK[phase]) { list = candidates(alt, ctx, exclude); if (list.length) break; }
  if (isTech(ctx.focus)) {
    // Technik-Schwerpunkt: passende Übungen aus allen Phasen (außer Funino-Formen) haben Vorrang, die eigene Phase zählt als Bonus
    const m = ACTIVE.filter((ex) => !ex.funino && ex.venue.includes(ctx.venue) && !exclude.has(ex.id) && hasMaterial(ex, ctx.material) && focusMatches(ex, ctx.focus));
    if (m.length) list = m;
  }
  const sorted = list.map((ex) => ({ ex, s: score(ex, ctx) + (ex.phase === phase ? 2 : 0) })).sort((a, b) => b.s - a.s);
  if (!sorted.length) return null;
  const top = sorted.slice(0, 3);
  return top[Math.floor(Math.random() * top.length)].ex;
}

const planIds = (p: { stations?: (string | null)[]; funinoLearn: string | null; funinoPlay: string | null; blocks: Block[] }) =>
  p.blocks.map((b) => b.exerciseId).concat(p.stations || [], [p.funinoLearn, p.funinoPlay]).filter((x): x is string => !!x);

function buildContext(o: { venue: Venue; attendees: string[] | null; focus: RatingArea | 'auto' | null; state: State; count?: number | null; material?: MaterialKey[]; day: string; solo: boolean }): Ctx {
  const att = o.attendees || [];
  const kids = o.state.kids.filter((k) => att.includes(k.id));
  const avg = avgRatings(kids);
  const recent = new Map<string, number>();
  o.state.sessions.slice().sort((a, b) => (b.date || '').localeCompare(a.date || '')).slice(0, 4)
    .forEach((sess, i) => planIds(sess).forEach((id) => { if (!recent.has(id)) recent.set(id, i + 1); }));
  const auto = !o.focus || o.focus === 'auto';
  const focus: RatingArea | null = auto ? (seasonFocus(o.state.season, o.day) || weakestArea(kids)) : (o.focus as RatingArea);
  return {
    venue: o.venue, count: att.length || o.count || 0, level: targetLevel(avg), focus, autoFocus: auto,
    material: new Set(o.material || o.state.settings.material), recent, favorites: new Set(o.state.favorites), funinoStep: 1, solo: o.solo,
  };
}

const isFunino = (id: string | null) => !!byId(id)?.funino;
/** Lernweg: alle 2 Trainings mit Funino eine Stufe weiter (1–4) */
export function funinoStep(state: State): number {
  const n = state.sessions.filter((s) => s.funinoLearn || s.funinoPlay || (s.stations || []).some(isFunino)).length;
  return Math.min(4, 1 + Math.floor(n / 2));
}

function pickFunino(type: 'lernen' | 'spiel', ctx: Ctx, used: Set<string>): Exercise | null {
  let list = ACTIVE.filter((ex) => ex.funino && ex.venue.includes(ctx.venue) && !used.has(ex.id) && hasMaterial(ex, ctx.material));
  const pref = list.filter((ex) => ex.funino!.type === type);
  if (pref.length) list = pref;
  if (!list.length) return pick('abschluss', ctx, used);
  const target = type === 'spiel' ? 4 : ctx.funinoStep || 1;
  const plain = { ...ctx, focus: isTech(ctx.focus) ? ctx.focus : null };
  const scored = list.map((ex) => ({ ex, s: score(ex, plain) - Math.abs(ex.funino!.step - target) * 4 - (ex.funino!.step > target ? 4 : 0) }))
    .sort((a, b) => b.s - a.s).slice(0, 2);
  return scored[Math.floor(Math.random() * scored.length)].ex;
}

function pickStation(i: number, ctx: Ctx, used: Set<string>, mode: 'solo' | 'team') {
  if (mode === 'solo') return pick('hauptteil', ctx, used);
  if (i === 2) return pickFunino('lernen', ctx, used);
  return pick(STATION_PHASES[i], { ...ctx, count: Math.ceil((ctx.count || 9) / 3) }, used);
}

export interface GenOpts { venue: Venue; attendees: string[] | null; focus: RatingArea | 'auto' | null; state: State; count?: number | null; material?: MaterialKey[]; mode: 'solo' | 'team'; funinoStep?: number | null; day?: string; rehearsal?: boolean }

export function generate(o: GenOpts): Plan {
  const mode = o.mode === 'solo' ? 'solo' : 'team';
  const day = o.day || new Date().toISOString().slice(0, 10);
  const tpl = (mode === 'solo' ? SOLO_TEMPLATES : TEMPLATES)[o.venue];
  const ctx = buildContext({ ...o, day, solo: mode === 'solo' });
  ctx.funinoStep = o.funinoStep || funinoStep(o.state);
  const used = new Set<string>();
  const take = (ex: Exercise | null) => { if (ex) used.add(ex.id); return ex ? ex.id : null; };
  const stations = (mode === 'solo' ? [0] : [0, 1, 2]).map((i) => take(pickStation(i, ctx, used, mode)));
  const funinoLearn = mode === 'solo' ? take(pickFunino('lernen', ctx, used)) : null;
  const funinoPlay = take(pickFunino('spiel', ctx, used));
  const blocks: Block[] = tpl.blocks.map((b) => ({ exerciseId: null, phase: null, key: null, round: null, ...b, label: b.type === 'final' ? 'Abschlussspiel: Funino 3:3' : b.label }));
  if (o.rehearsal) blocks.filter((b) => b.type === 'funino-play').slice(-1).forEach((b) => { b.label = 'Spielfest-Generalprobe: 3 gegen 3, Wechsel alle 4 Min.'; });
  const plan: Plan = {
    id: uid(), day, date: null, venue: o.venue, mode, minutes: tpl.minutes, attendees: o.attendees ? o.attendees.slice() : null, count: o.count ?? null,
    focus: ctx.focus, autoFocus: ctx.autoFocus, level: ctx.level, material: [...ctx.material], funinoStep: ctx.funinoStep,
    stations, funinoLearn, funinoPlay, blocks, setupDone: {}, groupOverride: null, variantOverride: {}, rating: 0, note: '',
  };
  addEinzel(plan, o.state);
  return plan;
}

function planCtx(plan: Plan, state: State): Ctx {
  const ctx = buildContext({ venue: plan.venue, attendees: plan.attendees, focus: plan.autoFocus ? 'auto' : plan.focus, state, count: plan.count, material: plan.material, day: plan.day, solo: plan.mode === 'solo' });
  if (!plan.autoFocus || !ctx.focus) ctx.focus = plan.focus;
  ctx.funinoStep = plan.funinoStep || funinoStep(state);
  return ctx;
}
export function swap(plan: Plan, index: number, state: State) {
  const block = plan.blocks[index];
  if (!block || block.type !== 'ex') return null;
  const ex = pick((block.phase as Phase) || 'hauptteil', { ...planCtx(plan, state), light: true }, new Set(planIds(plan)));
  block.exerciseId = ex ? ex.id : null;
  return ex;
}
export function swapStation(plan: Plan, i: number, state: State) {
  if (!plan.stations) return null;
  const ex = pickStation(i, planCtx(plan, state), new Set(planIds(plan)), plan.mode === 'solo' ? 'solo' : 'team');
  if (ex) plan.stations[i] = ex.id;
  return ex;
}
export function swapFunino(plan: Plan, which: 'learn' | 'play', state: State) {
  const ex = pickFunino(which === 'learn' ? 'lernen' : 'spiel', planCtx(plan, state), new Set(planIds(plan)));
  if (ex) plan[which === 'learn' ? 'funinoLearn' : 'funinoPlay'] = ex.id;
  return ex;
}

/** Aufbauzeit in Minuten: allein = Station + Funino-Feld (1 min, wenn die Station die Minitore schon nutzt, sonst 3); zu zweit = Summe der 3 Stationen */
export function setupMinutes(plan: Pick<Plan, 'mode' | 'stations' | 'funinoLearn' | 'funinoPlay'>): number {
  const st = (plan.stations || []).map((id) => byId(id)).filter((e): e is Exercise => !!e);
  if (plan.mode === 'team') return st.reduce((a, e) => a + e.setupMin, 0);
  const s = st[0];
  const funino = plan.funinoLearn || plan.funinoPlay;
  if (!s) return funino ? 3 : 0;
  return s.setupMin + (funino ? (s.material.includes('minitore') ? 1 : 3) : 0);
}

export function usedIds(plan: Plan) { return new Set(planIds(plan)); }
