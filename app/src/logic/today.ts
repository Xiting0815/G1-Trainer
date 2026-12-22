/* Was zeigt die Startseite? Reihenfolge: laufendes Training, nächstes Training, Spieltag, offene Punkte */
import type { Matchday, Plan, State, TechArea } from '../state/types';
import { isoDay, nextFreeDay, parseDay } from './plan';
import { rehearsalFor, seasonFocus } from './season';

export type Card =
  | { kind: 'running'; plan: Plan }
  | { kind: 'training'; plan: Plan | null; day: string; focus: TechArea | null; rehearsal: Matchday | null }
  | { kind: 'matchday'; matchday: Matchday }
  | { kind: 'todo'; key: 'unrated' | 'backup'; count?: number; days?: number | null };

const DAY = 86400000;
const daysBetween = (from: string, to: string) => Math.round((parseDay(to).getTime() - parseDay(from).getTime()) / DAY);

export function todayCards(s: State, now: Date): Card[] {
  const today = isoDay(now);
  const out: Card[] = [];
  const lt = s.liveTimer;
  const running = lt && s.planned.find((p) => p.id === lt.planId);
  if (running) out.push({ kind: 'running', plan: running });
  const next = s.planned.filter((p) => p.id !== running?.id && p.day >= today && daysBetween(today, p.day) <= 7).sort((a, b) => a.day.localeCompare(b.day))[0];
  const day = next ? next.day : nextFreeDay(s, now);
  out.push({ kind: 'training', plan: next || null, day, focus: seasonFocus(s.season, day), rehearsal: rehearsalFor(s, day) });
  const md = s.matchdays.filter((m) => m.date >= today && daysBetween(today, m.date) <= 14).sort((a, b) => a.date.localeCompare(b.date))[0];
  if (md) out.push({ kind: 'matchday', matchday: md });
  const unrated = s.kids.filter((k) => k.active && !k.ratings).length;
  if (unrated) out.push({ kind: 'todo', key: 'unrated', count: unrated });
  const last = s.settings.lastExport ? Date.parse(s.settings.lastExport) : null;
  const age = last != null ? Math.floor((now.getTime() - last) / DAY) : null;
  if ((age == null && s.kids.length) || (age != null && age > 30)) out.push({ kind: 'todo', key: 'backup', days: age });
  return out;
}
