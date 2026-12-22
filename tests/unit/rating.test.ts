import { describe, it, expect } from 'vitest';
import { RATING_AREAS, setRatings, attendanceRate } from '../../app/src/logic/rating';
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
