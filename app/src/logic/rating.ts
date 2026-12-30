/* Bewertung der Kinder: 8 Bereiche (4 Technik + 4 Grundlagen), Verlauf und Anwesenheit */
import type { Goal, Kid, Plan, RatingArea, Ratings, State, Variant } from '../state/types';
import { byId, GOAL_KEYS, isDrillArea, type Exercise, type GoalArea } from '../content';
import { CALLS } from '../content/calls';
import { usedIds } from './generator';
import { planKidIds } from './plan';
import { RATING_KEYS } from '../state/normalize';

export interface AreaInfo { key: RatingArea; label: string; short: string; tech: boolean; scale: Record<1 | 3 | 5, string> }

export const RATING_AREAS: AreaInfo[] = [
  { key: 'schuss', label: 'Schusstechnik', short: 'Schuss', tech: true, scale: {
    1: 'Tritt mit der Spitze, trifft das Tor selten, schaut beim Schuss nicht hin.',
    3: 'Schießt aus dem Stand mit der Innenseite gezielt aufs Minitor, Standbein meist neben dem Ball.',
    5: 'Schießt aus dem Dribbling mit beiden Füßen, flach oder mit Spann, wählt die freie Ecke.' } },
  { key: 'annahme', label: 'Ballannahme', short: 'Annahme', tech: true, scale: {
    1: 'Ball prallt vom Fuß weg oder rollt durch, stoppt meist mit den Händen.',
    3: 'Stoppt einen flach zugespielten Ball mit Sohle oder Innenseite, braucht dafür 2–3 Kontakte.',
    5: 'Nimmt den Ball mit dem ersten Kontakt in den Lauf mit, auch mit dem schwächeren Fuß.' } },
  { key: 'ueberblick', label: 'Überblick', short: 'Überblick', tech: true, scale: {
    1: 'Schaut nur auf den Ball, läuft in andere Kinder, sieht freie Tore nicht.',
    3: 'Schaut beim Dribbeln ab und zu hoch, reagiert auf Zeichen des Trainers.',
    5: 'Schaut vor der Ballannahme hoch, sieht freie Tore und Mitspieler, sucht die freie Seite.' } },
  { key: 'dribbling', label: 'Lauf mit dem Ball', short: 'Dribbling', tech: true, scale: {
    1: 'Schießt den Ball weit vor und läuft hinterher, verliert ihn bei jedem Richtungswechsel.',
    3: 'Führt den Ball mit kleinen Kontakten, ändert auf Zuruf die Richtung.',
    5: 'Dribbelt mit Tempo eng am Fuß, geht 1:1 an Gegnern vorbei, schirmt den Ball ab.' } },
  { key: 'ballgefuehl', label: 'Ballgefühl', short: 'Ballgefühl', tech: false, scale: {
    1: 'Läuft dem Ball hinterher, tritt ihn weit weg und verliert ihn beim Dribbeln ständig.',
    3: 'Dribbelt mit kleinen Kontakten im freien Raum, stoppt auf Kommando und schießt gezielt aufs Minitor.',
    5: 'Führt den Ball eng mit beiden Füßen und Sohle, umdribbelt mit Richtungswechsel und schaut hoch.' } },
  { key: 'koordination', label: 'Koordination', short: 'Koordination', tech: false, scale: {
    1: 'Unsicher beim Hüpfen und Balancieren, bewegt sich steif, stolpert bei Richtungswechseln.',
    3: 'Hüpft auf einem Bein, krabbelt und balanciert über eine Bank, schafft Aufgaben nach Vormachen.',
    5: 'Bewegt sich flüssig, kombiniert Laufen, Springen und Ball sicher, meistert neue Parcours sofort.' } },
  { key: 'laufen', label: 'Laufen', short: 'Laufen', tech: false, scale: {
    1: 'Läuft langsam oder bleibt bei Fang- und Laufspielen oft stehen, wenig Ausdauer.',
    3: 'Läuft bei Fangspielen engagiert mit, reagiert auf Startsignale, hält 3–5 Minuten durch.',
    5: 'Reagiert sofort auf Startsignale, sprintet und bremst schnell, bis zum Ende aktiv.' } },
  { key: 'sozial', label: 'Miteinander', short: 'Sozial', tech: false, scale: {
    1: 'Löst sich kaum von den Eltern oder hört selten zu, Mühe mit Regeln oder Teilen.',
    3: 'Hört bei kurzen Erklärungen meist zu, hält einfache Regeln ein, spielt mit Partner.',
    5: 'Folgt aufmerksam, hilft und tröstet andere, geht gut mit Niederlagen um.' } },
];
export const areaLabel = (k: RatingArea) => RATING_AREAS.find((a) => a.key === k)?.label ?? k;

const clamp = (v: unknown) => { const n = Math.round(Number(v)); return isFinite(n) ? Math.min(5, Math.max(1, n)) : null; };

/** Bewertung setzen; gleicher Tag überschreibt den letzten Verlaufseintrag. false = keine Änderung */
export function setRatings(s: State, kidId: string, ratings: Ratings, now: string): boolean {
  const kid = s.kids.find((k) => k.id === kidId);
  if (!kid) return false;
  const r: Ratings = {};
  RATING_KEYS.forEach((k) => { if (ratings[k] != null) { const v = clamp(ratings[k]); if (v) r[k] = v; } });
  if (!Object.keys(r).length || JSON.stringify(r) === JSON.stringify(kid.ratings)) return false;
  if (!kid.history.length && kid.ratings) kid.history.push({ date: kid.updatedAt || now, ratings: kid.ratings });
  const last = kid.history[kid.history.length - 1];
  if (last && last.date.slice(0, 10) === now.slice(0, 10)) last.ratings = r;
  else kid.history.push({ date: now, ratings: r });
  kid.ratings = r;
  kid.updatedAt = now;
  return true;
}

/** Erwartete Trainings ab Aufnahme des Kindes */
export function expectedSessions(s: State, kidId: string) {
  const k = s.kids.find((x) => x.id === kidId);
  const from = k?.createdAt?.slice(0, 10) ?? '';
  return s.sessions.filter((p) => p.day >= from).sort((a, b) => a.day.localeCompare(b.day));
}

/** Anwesenheit in Prozent (gerundet) seit Aufnahme, null ohne Training */
export function attendanceRate(s: State, kidId: string): number | null {
  const exp = expectedSessions(s, kidId);
  if (!exp.length) return null;
  return Math.round((exp.filter((p) => (p.attendees || []).includes(kidId)).length / exp.length) * 100);
}

/** Anwesenheit im Detail für das Profil */
export function attendanceInfo(s: State, kidId: string) {
  const exp = expectedSessions(s, kidId);
  const present = exp.filter((p) => (p.attendees || []).includes(kidId));
  let streak = 0;
  for (let i = exp.length - 1; i >= 0 && !(exp[i].attendees || []).includes(kidId); i--) streak++;
  return { expected: exp.length, present: present.length, rate: attendanceRate(s, kidId), last: present.length ? present[present.length - 1].day : null, missedInRow: streak };
}

/** Wert eines Bereichs vor ca. 4 Wochen (für den Trend) */
export function previousValue(hist: { date: string; ratings: Ratings }[], area: RatingArea, before: string): number | null {
  for (let i = hist.length - 1; i >= 0; i--) if (hist[i].date.slice(0, 10) < before.slice(0, 10) && hist[i].ratings[area] != null) return hist[i].ratings[area] as number;
  return null;
}

/* ---------- Förderziel, Varianten, Beobachtung ---------- */

const today = () => new Date().toISOString().slice(0, 10);

/** Schwächster bewerteter Ziel-Bereich (Gleichstand: Reihenfolge GOAL_AREAS, Technik zuerst); exclude = Bereich überspringen */
export function suggestGoal(kid: Kid, day = today(), exclude?: GoalArea): Goal | null {
  let best: GoalArea | null = null, bv = 99;
  for (const a of GOAL_KEYS) {
    const v = kid.ratings?.[a];
    if (v == null || a === exclude) continue;
    if (v < bv) { bv = v; best = a; }
  }
  return best ? { area: best, call: CALLS[best][0], since: day, status: 'offen' } : null;
}
export const openGoal = (k: Kid) => (k.goal && k.goal.status === 'offen' ? k.goal : null);

/** Trainingsplan: Kinder mit passendem Förderziel je Übung und im Einzeltraining, dazu die ohne passende Übung */
export function planGoals(plan: Plan, s: State): { byExercise: Map<string, Kid[]>; einzel: Kid[]; missing: Kid[] } {
  const ids = new Set(planKidIds(plan, s));
  const kids = s.kids.filter((k) => ids.has(k.id) && k.active && openGoal(k));
  const byExercise = new Map<string, Kid[]>();
  usedIds(plan).forEach((id) => { const ex = byId(id); if (ex) byExercise.set(id, kids.filter((k) => goalFits(openGoal(k)!.area, ex))); });
  const einzel = kids.filter((k) => openGoal(k)!.area === plan.einzel?.area);
  const covered = new Set([...byExercise.values(), einzel].flat());
  return { byExercise, einzel, missing: kids.filter((k) => !covered.has(k)) };
}

export const VARIANTS: Variant[] = ['leichter', 'normal', 'schwerer'];
export function variantFor(kid: Kid, ex: Exercise, plan: Plan): Variant {
  const o = plan.variantOverride?.[kid.id]?.[ex.id];
  if (o) return o;
  const v = kid.ratings?.[ex.tech[0]];
  return v == null ? 'normal' : v <= 2 ? 'leichter' : v >= 4 ? 'schwerer' : 'normal';
}
export const nextVariant = (v: Variant): Variant => VARIANTS[(VARIANTS.indexOf(v) + 1) % 3];

/** Beobachtung zum Förderziel; pro Kind und Training zählt die letzte */
export function observe(s: State, kidId: string, planId: string, ok: boolean, now: string): boolean {
  const k = s.kids.find((x) => x.id === kidId);
  if (!k) return false;
  k.goalObs = k.goalObs.filter((o) => o.planId !== planId);
  k.goalObs.push({ date: now, planId, ok });
  return true;
}
export function goalObsSince(kid: Kid) {
  const g = openGoal(kid);
  return g ? kid.goalObs.filter((o) => o.date.slice(0, 10) >= g.since) : [];
}
export function goalReachedHint(kid: Kid): boolean {
  return new Set(goalObsSince(kid).filter((o) => o.ok).map((o) => o.planId)).size >= 3;
}

/** 3 Gruppen: gleiche Ziel-Bereiche zusammen, Größen unterscheiden sich um ≤ 1 */
export function groupsByGoal(attendees: string[], s: State): string[][] {
  const kids = attendees.map((id) => s.kids.find((k) => k.id === id)).filter((k): k is Kid => !!k);
  const buckets = new Map<string, string[]>();
  kids.forEach((k) => { const a = openGoal(k)?.area ?? ''; buckets.set(a, [...(buckets.get(a) || []), k.id]); });
  const order = [...buckets.entries()].filter(([a]) => a).sort((x, y) => y[1].length - x[1].length).flatMap(([, ids]) => ids).concat(buckets.get('') || []);
  const n = order.length, sizes = [0, 1, 2].map((i) => Math.floor(n / 3) + (i < n % 3 ? 1 : 0));
  const out: string[][] = [[], [], []];
  let g = 0;
  order.forEach((id) => { while (out[g].length >= sizes[g]) g++; out[g].push(id); });
  return out;
}

/** Passt die Übung zum Förderziel? Technik über tech, Ballgefühl, Koordination und Laufen über focus */
export const goalFits = (area: GoalArea, ex: Exercise) => (ex.tech as string[]).includes(area) || (isDrillArea(area) && ex.focus.includes(area));

/** 3× klappt bei einem Ziel mit Einzeltraining: Note um 1 erhöhen, damit rückt das Kind in die nächste Stufe. Zählung beginnt neu */
export function canLevelUp(kid: Kid): boolean {
  const g = openGoal(kid);
  return !!g && isDrillArea(g.area) && goalReachedHint(kid) && (kid.ratings?.[g.area] ?? 1) < 5;
}
export function levelUp(s: State, kidId: string, now: string): boolean {
  const k = s.kids.find((x) => x.id === kidId);
  if (!k || !canLevelUp(k)) return false;
  const g = k.goal!;
  setRatings(s, kidId, { ...k.ratings, [g.area]: (k.ratings?.[g.area] ?? 1) + 1 }, now);
  k.goalObs = k.goalObs.filter((o) => o.date.slice(0, 10) < g.since.slice(0, 10));
  k.goal = { ...g, since: now.slice(0, 10) };
  return true;
}

export interface HintsData { leichter: Kid[]; schwerer: Kid[]; goals: { kid: Kid; call: string; variant: Variant }[] }
/** Wer macht welche Variante, wer hat ein passendes Förderziel */
export function hintsData(plan: Plan, ex: Exercise, s: State, kidIds?: string[]): HintsData {
  const ids = kidIds ?? planKidIds(plan, s);
  const kids = s.kids.filter((k) => k.active && ids.includes(k.id));
  const out: HintsData = { leichter: [], schwerer: [], goals: [] };
  kids.forEach((k) => {
    const v = variantFor(k, ex, plan);
    if (v === 'leichter') out.leichter.push(k);
    if (v === 'schwerer') out.schwerer.push(k);
    const g = openGoal(k);
    if (g && goalFits(g.area, ex)) out.goals.push({ kid: k, call: g.call, variant: v });
  });
  return out;
}
