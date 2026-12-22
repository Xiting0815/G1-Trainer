import { describe, it, expect } from 'vitest';
import { buildTeams, CHECKLIST, newMatchday, newLive, startRound, goal, rotate, endRound, hints, totalSeconds, seasonMinutes, syncLive, removeKid, nextSwap } from '../../app/src/logic/match';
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

const T0 = 1_800_000_000_000;
const md5 = () => ({ ...newMatchday('2027-01-16', 'md1'), teamCount: 1 as const, teams: [{ name: 'Hochstadt', order: ['a', 'b', 'c', 'd', 'e'] }] });

describe('Spieltag live', () => {
  it('rotate nimmt längsten Feldspieler raus, ersten Wartenden rein', () => {
    const md = md5(), lm = newLive(md, T0);
    startRound(lm, md, T0);
    expect(lm.teams[0].onField).toEqual(['a', 'b', 'c']);
    lm.teams[0].since.b = T0 - 5000; // b spielt am längsten
    rotate(lm, 0, T0 + 60_000);
    expect(lm.teams[0].onField.sort()).toEqual(['a', 'c', 'd']);
    expect(lm.teams[0].seconds.b).toBe(65);
    expect(lm.teams[0].lastEventAt).toBe(T0 + 60_000);
    rotate(lm, 0, T0 + 120_000);
    expect(lm.teams[0].onField).toContain('e');
  });
  it('5 Kinder, 7 min Runde, Tor alle 60 s → Spielzeiten je Kind unterscheiden sich um ≤ 90 s (über 2 Runden; in einer Runde ≤ 120 s)', () => {
    const md = md5(), lm = newLive(md, T0);
    const spread = () => { const sec = totalSeconds(md); const v = ['a', 'b', 'c', 'd', 'e'].map((k) => sec[k] || 0); return [Math.max(...v) - Math.min(...v), v.reduce((x, y) => x + y, 0)]; };
    startRound(lm, md, T0);
    for (let i = 1; i <= 6; i++) goal(lm, 0, i % 2 ? 'us' : 'them', T0 + i * 60_000);
    endRound(lm, md, T0 + 7 * 60_000);
    expect(spread()).toEqual([120, 3 * 7 * 60]);
    const T1 = T0 + 10 * 60_000;
    startRound(lm, md, T1);
    for (let i = 1; i <= 6; i++) goal(lm, 0, 'us', T1 + i * 60_000);
    endRound(lm, md, T1 + 7 * 60_000);
    const [d, sum] = spread();
    expect(sum).toBe(2 * 3 * 7 * 60);
    expect(d).toBeLessThanOrEqual(90);
  });
  it('endRound 2:2, letztes Tor wir → win, Feld 5 → 4', () => {
    const md = { ...md5(), startField: [5] }, lm = newLive(md, T0);
    startRound(lm, md, T0);
    goal(lm, 0, 'them', T0 + 10_000); goal(lm, 0, 'them', T0 + 20_000); goal(lm, 0, 'us', T0 + 30_000); goal(lm, 0, 'us', T0 + 40_000);
    expect(endRound(lm, md, T0 + 420_000)).toBe(true);
    expect(md.log[0]).toMatchObject({ round: 1, field: 5, goalsUs: 2, goalsThem: 2, result: 'win' });
    expect(lm.teams[0].field).toBe(4);
    expect(lm.phase).toBe('pause');
    expect(lm.endsAt).toBe(T0 + 420_000 + 3 * 60_000);
    expect(lm.round).toBe(2);
  });
  it('endRound 0:0 rps lost → loss, Feld 8 bleibt 8', () => {
    const md = { ...md5(), startField: [8] }, lm = newLive(md, T0);
    startRound(lm, md, T0);
    endRound(lm, md, T0 + 420_000, 'lost');
    expect(md.log[0].result).toBe('loss');
    expect(md.log[0].rps).toBe('lost');
    expect(lm.teams[0].field).toBe(8);
  });
  it('Neuladen-Fall: since bleibt, seconds werden nur einmal verbucht', () => {
    const md = md5(), lm = newLive(md, T0);
    startRound(lm, md, T0);
    const copy = JSON.parse(JSON.stringify(lm));
    expect(copy.teams[0].since.a).toBe(T0);
    endRound(copy, md, T0 + 420_000);
    const once = JSON.stringify(totalSeconds(md));
    expect(endRound(copy, md, T0 + 420_000)).toBe(false);
    expect(JSON.stringify(totalSeconds(md))).toBe(once);
    expect(md.log).toHaveLength(1);
  });
  it('hints nach 180 s ohne Ereignis', () => {
    const md = md5(), lm = newLive(md, T0);
    startRound(lm, md, T0);
    expect(hints(lm, md, T0 + 170_000)).toEqual([]);
    expect(hints(lm, md, T0 + 180_000)).toContain('3 Minuten ohne Tor – jetzt wechseln');
  });
  it('hints 3-Tore-Regel bei 0:3', () => {
    const md = md5(), lm = newLive(md, T0);
    startRound(lm, md, T0);
    [1, 2, 3].forEach((i) => goal(lm, 0, 'them', T0 + i * 1000));
    expect(hints(lm, md, T0 + 4000)).toContain('3-Tore-Regel: Ihr dürft mit einem Kind mehr spielen');
  });
  it('Spielminuten über die Saison', () => {
    const md = md5(), lm = newLive(md, T0);
    startRound(lm, md, T0); endRound(lm, md, T0 + 420_000);
    const s = normState({ kids: ['a', 'b', 'c', 'd', 'e'].map((id, i) => kid(i, { id })), matchdays: [md] });
    const sm = seasonMinutes(s);
    expect(sm.a).toEqual({ minutes: 7, matchdays: 1 });
    expect(sm.d).toEqual({ minutes: 0, matchdays: 1 });
  });
});

describe('Spieltag live: Änderungen während des Spiels', () => {
  it('syncLive: nachgemeldetes Kind kommt auf die Bank und wird eingewechselt', () => {
    const md = md5(), lm = newLive(md, T0);
    md.teams[0].order = ['a', 'b', 'c', 'd'];
    const lm2 = newLive(md, T0); startRound(lm2, md, T0);
    md.teams[0].order.push('e');
    syncLive(lm2, md, T0 + 30_000);
    expect(lm2.teams[0].order).toEqual(['a', 'b', 'c', 'd', 'e']);
    rotate(lm2, 0, T0 + 60_000);
    rotate(lm2, 0, T0 + 90_000);
    expect(lm2.teams[0].onField).toContain('e');
    expect(lm.teams[0].order).toHaveLength(5);
  });
  it('syncLive: entferntes Feldkind wird ersetzt, seine Zeit bleibt in der Runde', () => {
    const md = md5(), lm = newLive(md, T0); startRound(lm, md, T0);
    md.teams[0].order = md.teams[0].order.filter((k) => k !== 'b');
    syncLive(lm, md, T0 + 60_000);
    expect(lm.teams[0].onField).toHaveLength(3);
    expect(lm.teams[0].onField).not.toContain('b');
    expect(lm.teams[0].since[lm.teams[0].onField.find((k) => !['a', 'c'].includes(k))!]).toBe(T0 + 60_000);
    expect(nextSwap(lm.teams[0], T0 + 90_000)).not.toBeNull();
    endRound(lm, md, T0 + 7 * 60_000);
    expect(md.log[0].seconds.b).toBe(60);
  });
  it('removeKid: gelöschtes Kind verschwindet aus Spieltag und Live-Stand, Wechsel bleibt möglich', () => {
    const md = md5(), lm = newLive(md, T0); startRound(lm, md, T0);
    const s = normState({ version: 3, kids: ['a', 'b', 'c', 'd', 'e'].map((id) => ({ id, name: id.toUpperCase() })), matchdays: [md], liveMatch: lm });
    startRound(s.liveMatch!, s.matchdays[0], T0);
    removeKid(s, 'd', T0 + 10_000);
    expect(s.kids.map((k) => k.id)).not.toContain('d');
    expect(s.matchdays[0].teams[0].order).not.toContain('d');
    expect(s.liveMatch!.teams[0].order).not.toContain('d');
    const sw = nextSwap(s.liveMatch!.teams[0], T0 + 20_000)!;
    expect(['a', 'b', 'c', 'e']).toContain(sw.in);
  });
});
