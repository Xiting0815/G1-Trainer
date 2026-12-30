import { describe, it, expect } from 'vitest';
import { RATING_AREAS, setRatings, attendanceRate, suggestGoal, variantFor, observe, goalReachedHint, groupsByGoal, hintsData, planGoals } from '../../app/src/logic/rating';
import { CALLS } from '../../app/src/content/calls';
import { byId } from '../../app/src/content';
import { defaults } from '../../app/src/state/normalize';
import type { Kid, Plan, State } from '../../app/src/state/types';

const kid = (id: string, extra: Partial<Kid> = {}): Kid => ({ id, name: 'Mia Test', birthdate: '', year: 2020, ratings: null, note: '', active: true, eligible: true, history: [], notes: [], goal: null, goalObs: [], ...extra });
const st = (kids: Kid[], sessions: Partial<Plan>[] = []): State => ({ ...defaults(), kids, sessions: sessions as Plan[] });

describe('Bewertung', () => {
  it('RATING_AREAS hat 8 Bereiche in fester Reihenfolge', () => {
    expect(RATING_AREAS.map((a) => a.key)).toEqual(['schuss', 'annahme', 'ueberblick', 'dribbling', 'ballgefuehl', 'koordination', 'laufen', 'sozial']);
    RATING_AREAS.forEach((a) => { expect(a.scale[1].length).toBeGreaterThan(10); expect(a.scale[5].length).toBeGreaterThan(10); });
  });
  it('setRatings gleicher Tag überschreibt, neuer Tag hängt an', () => {
    const s = st([kid('k1')]);
    expect(setRatings(s, 'k1', { annahme: 2 }, '2026-12-01T10:00:00.000Z')).toBe(true);
    expect(setRatings(s, 'k1', { annahme: 3 }, '2026-12-01T18:00:00.000Z')).toBe(true);
    expect(s.kids[0].history).toHaveLength(1);
    expect(s.kids[0].history[0].ratings.annahme).toBe(3);
    setRatings(s, 'k1', { annahme: 3, schuss: 4 }, '2026-12-08T10:00:00.000Z');
    expect(s.kids[0].history).toHaveLength(2);
    expect(s.kids[0].ratings).toEqual({ annahme: 3, schuss: 4 });
    expect(s.kids[0].updatedAt).toBe('2026-12-08T10:00:00.000Z');
    expect(setRatings(s, 'k1', { annahme: 3, schuss: 4 }, '2026-12-09T10:00:00.000Z')).toBe(false);
    expect(setRatings(s, 'nix', { annahme: 3 }, '2026-12-09T10:00:00.000Z')).toBe(false);
  });
  it('Werte außerhalb 1..5 werden geklemmt', () => {
    const s = st([kid('k1')]);
    setRatings(s, 'k1', { annahme: 9, schuss: 0, dribbling: -3, laufen: 2.6 }, '2026-12-01T10:00:00.000Z');
    expect(s.kids[0].ratings).toEqual({ annahme: 5, schuss: 1, dribbling: 1, laufen: 3 });
  });
  it('attendanceRate ignoriert Trainings vor createdAt', () => {
    const s = st([kid('k1', { createdAt: '2026-11-10T09:00:00.000Z' }), kid('k2')], [
      { id: 'a', day: '2026-11-03', attendees: ['k2'] }, { id: 'b', day: '2026-11-10', attendees: ['k1', 'k2'] },
      { id: 'c', day: '2026-11-17', attendees: ['k2'] }, { id: 'd', day: '2026-11-24', attendees: ['k1'] }]);
    expect(attendanceRate(s, 'k1')).toBe(67);
    expect(attendanceRate(s, 'k2')).toBe(75);
    expect(attendanceRate(st([kid('k1')]), 'k1')).toBe(null);
  });
});

const ex = (id: string) => byId(id)!;
const plan = (extra: Partial<Plan> = {}) => ({ id: 'p1', day: '2026-12-22', venue: 'halle', attendees: null, variantOverride: {}, blocks: [], ...extra }) as unknown as Plan;

describe('Förderziel und Varianten', () => {
  it('CALLS hat je 4 Zurufe', () => {
    expect(CALLS.annahme[0]).toBe('Sohle drauf!');
    expect(CALLS.schuss).toHaveLength(4); expect(CALLS.dribbling[3]).toBe('Körper zwischen Ball und Gegner!');
  });
  it('suggestGoal nimmt den schwächsten Bereich, bei Gleichstand Technik zuerst', () => {
    const g = suggestGoal(kid('k1', { ratings: { schuss: 3, annahme: 2, ueberblick: 2, dribbling: 4, laufen: 2 } }), '2026-12-22');
    expect(g).toMatchObject({ area: 'annahme', call: 'Sohle drauf!', status: 'offen', since: '2026-12-22' });
  });
  it('Laufen kann Förderziel sein, Miteinander nicht', () => {
    expect(suggestGoal(kid('k1', { ratings: { laufen: 1 } }), '2026-12-22')?.area).toBe('laufen');
    expect(suggestGoal(kid('k1', { ratings: { sozial: 1 } }), '2026-12-22')).toBe(null);
    expect(suggestGoal(kid('k1'), '2026-12-22')).toBe(null);
  });
  it('variantFor Bewertung 2 → leichter, 5 → schwerer, leer → normal, Override gewinnt', () => {
    const e = ex('t-pingpong-bank');
    expect(variantFor(kid('k1', { ratings: { annahme: 2 } }), e, plan())).toBe('leichter');
    expect(variantFor(kid('k1', { ratings: { annahme: 5 } }), e, plan())).toBe('schwerer');
    expect(variantFor(kid('k1'), e, plan())).toBe('normal');
    expect(variantFor(kid('k1', { ratings: { annahme: 2 } }), e, plan({ variantOverride: { k1: { 't-pingpong-bank': 'schwerer' } } }))).toBe('schwerer');
  });
  it('goalReachedHint erst bei 3 ok aus 3 Plänen', () => {
    const s = st([kid('k1', { goal: { area: 'annahme', call: 'Sohle drauf!', since: '2026-12-01', status: 'offen' } })]);
    observe(s, 'k1', 'p1', true, '2026-12-02T10:00:00Z'); observe(s, 'k1', 'p1', true, '2026-12-02T11:00:00Z');
    observe(s, 'k1', 'p2', true, '2026-12-09T10:00:00Z');
    expect(goalReachedHint(s.kids[0])).toBe(false);
    observe(s, 'k1', 'p3', false, '2026-12-16T10:00:00Z');
    expect(goalReachedHint(s.kids[0])).toBe(false);
    observe(s, 'k1', 'p3', true, '2026-12-16T10:05:00Z');
    expect(goalReachedHint(s.kids[0])).toBe(true);
    expect(s.kids[0].goalObs.filter((o) => o.planId === 'p3')).toHaveLength(1);
  });
  it('groupsByGoal: 9 Kinder, 3× Ziel Annahme → diese 3 in einer Gruppe, Größen 3/3/3', () => {
    const g = (area: any) => ({ area, call: 'x', since: '2026-12-01', status: 'offen' as const });
    const kids = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i'].map((id, i) => kid(id, { goal: i % 3 === 0 ? g('annahme') : i === 1 ? g('schuss') : null }));
    const res = groupsByGoal(kids.map((k) => k.id), st(kids));
    expect(res.map((x) => x.length)).toEqual([3, 3, 3]);
    expect(res.some((x) => ['a', 'd', 'g'].every((id) => x.includes(id)))).toBe(true);
    expect(res.flat().sort()).toEqual(['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i']);
  });
  it('inaktives Kind mit Ziel erscheint nicht in KidHints-Daten', () => {
    const goal = { area: 'annahme' as const, call: 'Sohle drauf!', since: '2026-12-01', status: 'offen' as const };
    const s = st([kid('k1', { ratings: { annahme: 1 }, goal }), kid('k2', { active: false, ratings: { annahme: 1 }, goal })]);
    const d = hintsData(plan(), ex('t-pingpong-bank'), s);
    expect(d.leichter.map((k) => k.id)).toEqual(['k1']);
    expect(d.goals.map((x) => x.kid.id)).toEqual(['k1']);
    expect(d.goals[0].variant).toBe('leichter');
  });
});

describe('planGoals: Förderziele im Trainingsplan', () => {
  const g = (area: any, status: any = 'offen') => ({ area, call: 'x', since: '2026-12-01', status });
  const p = (extra: Partial<Plan> = {}) => ({ ...plan(), attendees: null, stations: ['t-pingpong-bank'], funinoLearn: null, funinoPlay: null, blocks: [], ...extra }) as Plan;
  const tech = ex('t-pingpong-bank').tech;
  const fits = tech[0], other = (['schuss', 'annahme', 'ueberblick', 'dribbling'] as const).find((a) => !tech.includes(a))!;
  const names = (r: ReturnType<typeof planGoals>) => ({ hit: (r.byExercise.get('t-pingpong-bank') || []).map((k) => k.id), miss: r.missing.map((k) => k.id) });

  it('ordnet Kinder passenden Übungen zu und nennt die ohne passende Übung', () => {
    const s = st([kid('a', { goal: g(fits) }), kid('b', { goal: g(other) }), kid('c')]);
    expect(names(planGoals(p(), s))).toEqual({ hit: ['a'], miss: ['b'] });
  });
  it('zählt keine inaktiven Kinder und keine erreichten Ziele', () => {
    const s = st([kid('a', { goal: g(fits), active: false }), kid('b', { goal: g(other, 'erreicht') })]);
    expect(names(planGoals(p(), s))).toEqual({ hit: [], miss: [] });
  });
  it('nach dem Abhaken zählen nur noch die Anwesenden', () => {
    const s = st([kid('a', { goal: g(fits) }), kid('b', { goal: g(other) }), kid('c', { goal: g(fits) })]);
    expect(names(planGoals(p({ attendees: ['c'] }), s))).toEqual({ hit: ['c'], miss: [] });
  });
  it('berücksichtigt auch Funino lernen und das Abschlussspiel', () => {
    const s = st([kid('a', { goal: g(fits) })]);
    expect(names(planGoals(p({ stations: [], funinoLearn: 't-pingpong-bank' }), s))).toEqual({ hit: ['a'], miss: [] });
    expect(names(planGoals(p({ stations: [], funinoPlay: 't-pingpong-bank' }), s))).toEqual({ hit: ['a'], miss: [] });
  });
  it('Einzeltraining: Kinder mit diesem Ziel gelten als versorgt, andere nicht', () => {
    const s = st([kid('a', { goal: g('ballgefuehl') }), kid('b', { goal: g('koordination') }), kid('c', { goal: g(fits) })]);
    const pl = p({ einzel: { area: 'ballgefuehl', stage: {}, picks: { 1: [], 2: [], 3: [] } }, stations: [] });
    const r = planGoals(pl, s);
    expect(r.einzel.map((k) => k.id)).toEqual(['a']);
    expect(r.missing.map((k) => k.id)).toEqual(['b', 'c']);
  });
});
