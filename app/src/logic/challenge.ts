/* Challenges: Bestwerte, Stufen, Paule-Gesamt, Normalisierung */
import { challengeById, CHALLENGES, PAULE_IDS, type Challenge, type Level } from '../content/challenges';
import { extraNormalizers, int, isDay, obj, safeId } from '../state/normalize';
import type { Attempt, State } from '../state/types';

export function best(attempts: Attempt[], kidId: string, challengeId: string): number | null {
  const v = attempts.filter((a) => a.kidId === kidId && a.challengeId === challengeId).map((a) => a.value);
  return v.length ? Math.max(...v) : null;
}
export function levelFor(ch: Challenge, value: number | null): Level {
  if (value == null || !ch.thresholds) return null;
  const [b, s, g] = ch.thresholds;
  return value >= g ? 'gold' : value >= s ? 'silber' : value >= b ? 'bronze' : null;
}
/** Paule gesamt: 1–10 Bronze, 11–20 Silber, 21–30 Gold, 0 = keine */
export function pauleLevel(points: number): Level { return points >= 21 ? 'gold' : points >= 11 ? 'silber' : points >= 1 ? 'bronze' : null; }
export function pauleTotal(attempts: Attempt[], kidId: string): { points: number; level: Level; parts: Record<string, number | null> } {
  const parts: Record<string, number | null> = {};
  PAULE_IDS.forEach((id) => (parts[id] = best(attempts, kidId, id)));
  const points = Object.values(parts).reduce<number>((a, v) => a + (v || 0), 0);
  return { points, level: pauleLevel(points), parts };
}
export const visibleAttempts = (s: State) => { const ids = new Set(s.kids.map((k) => k.id)); return s.attempts.filter((a) => ids.has(a.kidId)); };

export function addAttempt(s: State, kidId: string, challengeId: string, value: number, date: string): Attempt | null {
  const ch = challengeById(challengeId); if (!ch) return null;
  const a: Attempt = { id: 'a' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), kidId, challengeId, date, value: Math.max(0, Math.min(ch.max, Math.round(value))) };
  s.attempts.push(a);
  return a;
}

export interface Badge { id: string; name: string; best: number | null; level: Level; max: number; history: Attempt[] }
/** Abzeichen eines Kindes: Paule gesamt und jede eigene Challenge mit Versuch */
export function kidBadges(s: State, kidId: string): Badge[] {
  const mine = s.attempts.filter((a) => a.kidId === kidId).sort((a, b) => a.date.localeCompare(b.date));
  const out: Badge[] = [];
  const p = pauleTotal(mine, kidId);
  if (Object.values(p.parts).some((v) => v != null)) out.push({ id: 'paule', name: 'Paule-Abzeichen', best: p.points, level: p.level, max: 30, history: mine.filter((a) => PAULE_IDS.includes(a.challengeId)) });
  CHALLENGES.filter((c) => c.kind === 'eigene').forEach((c) => {
    const h = mine.filter((a) => a.challengeId === c.id);
    if (h.length) { const b = best(h, kidId, c.id); out.push({ id: c.id, name: c.name, best: b, level: levelFor(c, b), max: c.max, history: h }); }
  });
  return out;
}

extraNormalizers.attempts = (v) => {
  const seen = new Set<string>();
  return (Array.isArray(v) ? v : []).map((x) => {
    const o = obj(x), ch = challengeById(o.challengeId);
    if (!ch || !isDay(o.date) || typeof o.kidId !== 'string' || !o.kidId) return null;
    const value = int(o.value, 0, ch.max); if (value == null) return null;
    let id = safeId(o.id); while (seen.has(id)) id = safeId(null); seen.add(id);
    return { id, kidId: safeId(o.kidId), challengeId: ch.id, date: o.date.slice(0, 10), value } as Attempt;
  }).filter((a): a is Attempt => !!a).slice(-3000);
};
