import { describe, it, expect } from 'vitest';
import { buildTeams, CHECKLIST, newMatchday } from '../../app/src/logic/match';
import { matchdayText } from '../../app/src/logic/share';
import { normState } from '../../app/src/state/normalize';
import type { Kid } from '../../app/src/state/types';

const kid = (i: number, extra: Partial<Kid> = {}): Kid => ({ id: 'k' + i, name: 'Kind ' + i, birthdate: '', year: 2020, ratings: { schuss: (i % 5) + 1 }, note: '', active: true, eligible: true, history: [], notes: [], goal: null, goalObs: [], ...extra });
const kids = (n: number) => Array.from({ length: n }, (_, i) => kid(i + 1));

describe('Mannschaften', () => {
  it('8 Kinder, 1 Mannschaft → 5 drin, Warnung 3 ohne Platz', () => {
    const r = buildTeams(kids(8), 1);
    expect(r.teams).toHaveLength(1);
    expect(r.teams[0].order).toHaveLength(5);
    expect(r.warnings).toContain('3 Kinder haben keinen Platz – zweite Mannschaft einschalten?');
  });
  it('8 Kinder, 2 Mannschaften → 4+4, keine Warnung', () => {
    const r = buildTeams(kids(8), 2);
    expect(r.teams.map((t) => t.order.length)).toEqual([4, 4]);
    expect(r.warnings).toEqual([]);
    expect(new Set(r.teams.flatMap((t) => t.order)).size).toBe(8);
  });
  it('11 Kinder, 2 Mannschaften → 5+5, Warnung 1 ohne Platz', () => {
    const r = buildTeams(kids(11), 2);
    expect(r.teams.map((t) => t.order.length)).toEqual([5, 5]);
    expect(r.warnings).toContain('1 Kinder ohne Platz');
  });
  it('7 Kinder, 2 Mannschaften → Warnung unter 4', () => {
    const r = buildTeams(kids(7), 2);
    expect(r.warnings.some((w) => /hat nur 3 Kinder \(mind\. 4\)/.test(w))).toBe(true);
  });
  it('Mannschaften sind nach Bewertung ausgeglichen (Schlange)', () => {
    const ks = kids(8).map((k, i) => ({ ...k, ratings: { schuss: i < 4 ? 5 : 1 } }));
    const r = buildTeams(ks, 2);
    const strong = new Set(['k1', 'k2', 'k3', 'k4']);
    expect(r.teams.map((t) => t.order.filter((id) => strong.has(id)).length)).toEqual([2, 2]);
  });
  it('inaktive und nicht spielberechtigte Kinder werden nicht eingeteilt, nicht spielberechtigt erzeugt Warnung, wenn angemeldet', () => {
    const ks = [...kids(5), kid(6, { active: false }), kid(7, { eligible: false, name: 'Ida Probe' })];
    const r = buildTeams(ks, 1);
    expect(r.teams[0].order).not.toContain('k6');
    expect(r.teams[0].order).not.toContain('k7');
    expect(r.warnings).toContain('Ida Probe ist nicht spielberechtigt');
  });
  it('gelöschtes Kind in team.order wird beim Normalisieren entfernt', () => {
    const md = { ...newMatchday('2027-01-16'), teams: [{ name: 'Hochstadt 1', order: ['k1', 'weg', 'k2'] }] };
    const s = normState({ kids: kids(2), matchdays: [md] });
    expect(s.matchdays[0].teams[0].order).toEqual(['k1', 'k2']);
    expect(s.matchdays[0].playMin).toBe(7);
    expect(s.matchdays[0].startField).toEqual([4, 5]);
  });
  it('Standardwerte und Checkliste', () => {
    const md = newMatchday('2027-01-16');
    expect([md.playMin, md.pauseMin, md.maxRounds, md.fields]).toEqual([7, 3, 7, 8]);
    expect(CHECKLIST.length).toBe(7);
  });
  it('Teilen-Text enthält Treffpunkt und Fair-Play-Sätze', () => {
    const md = { ...newMatchday('2027-01-16'), time: '09:15', place: 'Sporthalle Musterstadt', meet: '9:00 Uhr am Halleneingang' };
    const t = matchdayText(md, normState({ kids: kids(2) }));
    expect(t).toContain('Treffpunkt');
    expect(t).toContain('Bitte mindestens 3 Meter Abstand zum Feld');
    expect(t).toContain('Die Kinder entscheiden selbst – bitte nicht reinrufen');
    expect(t).toContain('Nach dem Spiel gibt es den Handshake');
  });
});
