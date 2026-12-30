import { kidLabel } from '../../app/src/logic/plan';
import { normPlan } from '../../app/src/state/normalize';
import { describe, it, expect } from 'vitest';
import { planGroups, packList, planCount, nextFreeDay, setupItems, defaultVenueFor, qtyNum, stationOf } from '../../app/src/logic/plan';
import { generate } from '../../app/src/logic/generator';
import { defaults } from '../../app/src/state/normalize';
import type { Kid, State } from '../../app/src/state/types';

const kid = (id: string, year = 2020, r?: number, active = true): Kid => ({ id, name: id, birthdate: '', year, ratings: r ? { laufen: r } : null, note: '', active, eligible: true, history: [], notes: [], goal: null, goalObs: [] });
const withKids = (n: number): State => { const s = defaults(); for (let i = 0; i < n; i++) s.kids.push(kid('k' + i, 2020, (i % 5) + 1)); s.kids.push(kid('weg', 2020, 3, false)); return s; };

describe('Plan-Helfer', () => {
  it('qtyNum versteht 1/Kind, Paar, Team', () => {
    expect(qtyNum('1/Kind', 9)).toBe(9);
    expect(qtyNum('1 pro Paar', 9)).toBe(5);
    expect(qtyNum('2/Team', 9)).toBe(4);
    expect(qtyNum('7', 9)).toBe(7);
  });
  it('planCount: Anwesenheit, sonst aktive Kinder, sonst count', () => {
    const s = withKids(7);
    const p = generate({ venue: 'halle', attendees: null, focus: 'auto', state: s, mode: 'solo' });
    expect(planCount(p, s)).toBe(7);
    p.attendees = ['k1', 'k2'];
    expect(planCount(p, s)).toBe(2);
    p.attendees = null; p.count = 4;
    expect(planCount(p, defaults())).toBe(4);
  });
  it('Gruppen: 7 Kinder → 3/2/2, inaktive und gelöschte nicht drin, groupOverride ergänzt Neue', () => {
    const s = withKids(7);
    const p = generate({ venue: 'halle', attendees: null, focus: 'auto', state: s, mode: 'team' });
    const g = planGroups(p, s);
    expect(g.map((x) => x.length)).toEqual([3, 2, 2]);
    expect(g.flat().some((k) => k.id === 'weg')).toBe(false);
    p.groupOverride = [['k0', 'geloescht'], ['k1'], []];
    const g2 = planGroups(p, s);
    expect(g2.flat().map((k) => k.id).sort()).toEqual(['k0', 'k1', 'k2', 'k3', 'k4', 'k5', 'k6']);
    expect(g2.flat().some((k) => k.id === 'geloescht')).toBe(false);
  });
  it('stationOf rotiert', () => { expect([1, 2, 3].map((r) => stationOf(0, r))).toEqual([0, 1, 2]); expect(stationOf(2, 2)).toBe(0); });
  it('Mitnehmliste: Bälle mindestens Kinder + 2, Minitore höchstens 4', () => {
    const s = withKids(10);
    const p = generate({ venue: 'halle', attendees: null, focus: 'auto', state: s, mode: 'solo' });
    const pack = Object.fromEntries(packList(p, s));
    expect(pack.baelle).toBeGreaterThanOrEqual(12);
    expect(pack.minitore ?? 0).toBeLessThanOrEqual(4);
  });
  it('setupItems: allein = Station + Funino-Feld + Ballkiste', () => {
    const s = withKids(5);
    const p = generate({ venue: 'halle', attendees: null, focus: 'auto', state: s, mode: 'solo' });
    expect(setupItems(p).map((i) => i.key)).toEqual(['s0', 'f', 'x']);
  });
  it('nextFreeDay: nächster Trainingstag, der nicht belegt ist', () => {
    const s = defaults(); s.settings.trainingDay = 3;
    const now = new Date('2026-12-22T10:00:00'); // Dienstag
    expect(nextFreeDay(s, now)).toBe('2026-12-23');
    s.planned.push({ ...generate({ venue: 'halle', attendees: null, focus: 'auto', state: s, mode: 'solo' }), day: '2026-12-23' });
    expect(nextFreeDay(s, now)).toBe('2026-12-30');
  });
  it('defaultVenueFor: Nov–März Halle', () => {
    expect(defaultVenueFor('2027-01-13')).toBe('halle');
    expect(defaultVenueFor('2027-05-05')).toBe('draussen');
  });
});

describe('Namen und doppelte Einträge (Codex-Review v26)', () => {
  const k = (id: string, name: string) => ({ id, name }) as any;
  it('kidLabel: nur bei gleichem Vornamen kommt der Nachname dazu', () => {
    const all = [k('1', 'Ben Alt'), k('2', 'Ben Baum'), k('3', 'Mia Test'), k('4', 'Tom Maier'), k('5', 'Tom Muster'), k('6', 'Leo'), k('7', 'Leo Zorn')];
    expect(all.map((x) => kidLabel(x, all))).toEqual(['Ben A.', 'Ben B.', 'Mia', 'Tom Maier', 'Tom Muster', 'Leo', 'Leo Z.']);
  });
  it('normPlan: doppelte Kinder in Anwesenheit und Gruppen zählen einmal', () => {
    const p = normPlan({ id: 'p1', day: '2027-01-12', attendees: ['a', 'a', 'b'], groupOverride: [['a', 'a'], ['b', 'a'], []], blocks: [{ type: 'single', label: 'x', minutes: 5 }] })!;
    expect(p.attendees).toEqual(['a', 'b']);
    expect(p.groupOverride).toEqual([['a'], ['b'], []]);
  });
});
