import { describe, it, expect } from 'vitest';
import { todayCards } from '../../app/src/logic/today';
import { generate } from '../../app/src/logic/generator';
import { defaults } from '../../app/src/state/normalize';
import type { Matchday, State } from '../../app/src/state/types';

const MON = new Date('2026-12-21T10:00:00');
const plan = (s: State, day: string) => ({ ...generate({ venue: 'halle', attendees: null, focus: 'auto', state: s, mode: 'solo' }), day });
const md = (date: string): Matchday => ({ id: 'm' + date, date, time: '10:00', place: 'Halle', organizer: '', meet: '09:30', teamCount: 1, teams: [{ name: 'G1', order: [] }], playMin: 7, pauseMin: 3, maxRounds: 7, fields: 3, startField: [1], check: {}, log: [], note: '', kidNotes: {}, attendees: null });

describe('Heute', () => {
  it('laufender Timer steht vor allem', () => {
    const s = defaults(); const p = plan(s, '2026-12-23'); s.planned.push(p);
    s.liveTimer = { planId: p.id, idx: 1, running: true, endsAt: MON.getTime() + 60000, remaining: 60, rem: {}, startedAt: MON.getTime() };
    const c = todayCards(s, MON);
    expect(c[0].kind).toBe('running');
    expect(c[1].kind).toBe('training');
  });
  it('ohne Plan: Vorschlag für nächsten Trainingstag', () => {
    const s = defaults(); s.settings.trainingDay = 3;
    const c = todayCards(s, MON).find((x) => x.kind === 'training')!;
    expect(c.kind === 'training' && c.plan).toBeFalsy();
    expect(c.kind === 'training' && c.day).toBe('2026-12-23');
  });
  it('geplantes Training in 2 Tagen erscheint, in 10 Tagen als Vorschlag', () => {
    const s = defaults(); s.planned.push(plan(s, '2026-12-23'));
    const c = todayCards(s, MON).find((x) => x.kind === 'training')!;
    expect(c.kind === 'training' && c.plan?.day).toBe('2026-12-23');
    const s2 = defaults(); s2.planned.push(plan(s2, '2026-12-31'));
    const c2 = todayCards(s2, MON).find((x) => x.kind === 'training')!;
    expect(c2.kind === 'training' && c2.plan).toBeFalsy();
  });
  it('Spieltag in 10 Tagen erscheint, in 20 Tagen nicht', () => {
    const s = defaults(); s.matchdays.push(md('2026-12-31'));
    expect(todayCards(s, MON).some((c) => c.kind === 'matchday')).toBe(true);
    const s2 = defaults(); s2.matchdays.push(md('2027-01-10'));
    expect(todayCards(s2, MON).some((c) => c.kind === 'matchday')).toBe(false);
  });
  it('Sicherung 31 Tage alt → todo; unbewertete aktive Kinder → todo', () => {
    const s = defaults();
    s.settings.lastExport = new Date(MON.getTime() - 31 * 86400000).toISOString();
    s.kids.push({ id: 'a', name: 'A', birthdate: '', year: 2020, ratings: null, note: '', active: true, eligible: true, history: [], notes: [], goal: null, goalObs: [] });
    s.kids.push({ id: 'b', name: 'B', birthdate: '', year: 2020, ratings: null, note: '', active: false, eligible: true, history: [], notes: [], goal: null, goalObs: [] });
    const todos = todayCards(s, MON).filter((c) => c.kind === 'todo');
    expect(todos.map((t) => t.kind === 'todo' && t.key).sort()).toEqual(['backup', 'unrated']);
    expect(todos.find((t) => t.kind === 'todo' && t.key === 'unrated')!.kind === 'todo' && (todos.find((t) => t.kind === 'todo' && t.key === 'unrated') as any).count).toBe(1);
    s.settings.lastExport = new Date(MON.getTime() - 5 * 86400000).toISOString();
    expect(todayCards(s, MON).some((c) => c.kind === 'todo' && c.key === 'backup')).toBe(false);
  });
});
