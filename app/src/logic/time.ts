/* Timer-Zeitrechnung über die Wanduhr (endsAt). remaining und rem in Sekunden wie in der alten App. */
import type { LiveTimer, Plan } from '../state/types';

export function remainingMs(lt: LiveTimer, now: number): number {
  return lt.running && lt.endsAt != null ? lt.endsAt - now : lt.remaining * 1000;
}
export function pause(lt: LiveTimer, now: number): LiveTimer {
  if (!lt.running) return lt;
  return { ...lt, running: false, endsAt: null, remaining: remainingMs(lt, now) / 1000 };
}
export function resume(lt: LiveTimer, now: number): LiveTimer {
  if (lt.running) return lt;
  return { ...lt, running: true, endsAt: now + lt.remaining * 1000 };
}
export function addMinutes(lt: LiveTimer, delta: number, now: number): LiveTimer {
  if (lt.running && lt.endsAt != null) return { ...lt, endsAt: lt.endsAt + delta * 60000, remaining: (lt.endsAt + delta * 60000 - now) / 1000 };
  return { ...lt, remaining: lt.remaining + delta * 60 };
}
/** Wechselt zu Block `to` (Standard: nächster) und merkt die Restzeit des alten Blocks */
export function advance(lt: LiveTimer, plan: Plan, now: number, to = lt.idx + 1): LiveTimer {
  if (to < 0 || to >= plan.blocks.length || to === lt.idx) return lt;
  const rem = { ...lt.rem, [String(lt.idx)]: remainingMs(lt, now) / 1000 };
  const r = rem[String(to)];
  const sec = r != null && r > 0 ? r : plan.blocks[to].minutes * 60;
  return { ...lt, idx: to, rem, remaining: sec, endsAt: lt.running ? now + sec * 1000 : null };
}
export function fmtClock(sec: number): string {
  const neg = sec < 0; const s = Math.abs(Math.round(sec));
  return (neg ? '+' : '') + Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
}
