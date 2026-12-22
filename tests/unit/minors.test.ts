/* Kleinigkeiten aus der Gesamtprüfung (Task 25) */
import 'fake-indexeddb/auto';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { IDBFactory } from 'fake-indexeddb';
import { fakeStorage } from './helpers';
import v1 from '../fixtures/v1-state.json';
import { init, state, loadProblem, migrated, BAK, KEY } from '../../app/src/state/store';
import { resetPhotoCache } from '../../app/src/state/photos';
import { listBoardsRaw, resetBoardStore, saveBoardRaw } from '../../app/src/state/boards';
import { exportFull, importFile } from '../../app/src/state/backup';
import { normState } from '../../app/src/state/normalize';
import { candidates, endRound, formerKids, kidMatchNotes, liveConflict, newLive, newMatchday, playedSec, removeKid, startRound } from '../../app/src/logic/match';
import { timerConflict } from '../../app/src/logic/plan';
import { shareIcs } from '../../app/src/logic/ics';
import { defaultSeason, extendSeason, fixKnownHolidays, isHoliday, seasonFocus, venueFor } from '../../app/src/logic/season';

beforeEach(() => { (globalThis as any).indexedDB = new IDBFactory(); resetPhotoCache(); resetBoardStore(); });
const T0 = 1_800_000_000_000;
const kidsAE = ['a', 'b', 'c', 'd', 'e'].map((id) => ({ id, name: id.toUpperCase() }));
const md5 = (id = 'md1', date = '2027-01-16') => ({ ...newMatchday(date, id), teamCount: 1 as const, teams: [{ name: 'Hochstadt', order: ['a', 'b', 'c', 'd', 'e'] }] });

describe('Live-Spieltag', () => {
  it('Spielzeit zählt in der Pause und nach dem Spieltag nicht weiter', () => {
    const md = md5(), lm = newLive(md, T0);
    startRound(lm, md, T0);
    endRound(lm, md, T0 + 420_000);
    const on = lm.teams[0].onField[0];
    expect(playedSec(lm.teams[0], on, T0 + 420_000)).toBe(420);
    expect(playedSec(lm.teams[0], on, T0 + 600_000)).toBe(420);
  });
  it('Live starten erkennt einen anderen laufenden Spieltag', () => {
    const s = normState({ version: 3, kids: kidsAE, matchdays: [md5('md1'), md5('md2', '2027-01-23')] });
    s.liveMatch = newLive(s.matchdays[0], T0);
    expect(liveConflict(s, 'md2')?.id).toBe('md1');
    expect(liveConflict(s, 'md1')).toBeNull();
  });
});

describe('Timer', () => {
  it('Training starten erkennt einen anderen laufenden Timer', () => {
    const s = normState({ version: 3, kids: kidsAE });
    s.planned = [{ id: 'p1', day: '2027-01-15' } as any, { id: 'p2', day: '2027-01-22' } as any];
    s.liveTimer = { planId: 'p1', idx: 0, running: false, endsAt: null, remaining: 60, rem: {}, startedAt: T0 };
    expect(timerConflict(s, 'p2')?.id).toBe('p1');
    expect(timerConflict(s, 'p1')).toBeNull();
    s.planned = s.planned.filter((p) => p.id !== 'p1');
    expect(timerConflict(s, 'p2')).toBeNull();
  });
});

describe('Kind löschen', () => {
  it('Versuche, Anwesenheit und Spieltag-Notizen verschwinden, Spielminuten bleiben anonym', () => {
    const md = md5(), lm = newLive(md, T0);
    startRound(lm, md, T0); endRound(lm, md, T0 + 420_000);
    md.kidNotes = { d: 'Notiz zu D', a: 'Notiz zu A' };
    const s = normState({
      version: 3, kids: kidsAE, matchdays: [md],
    });
    s.attempts = [{ id: 'x1', kidId: 'd', challengeId: 'c1', date: '2027-01-08', value: 3 }, { id: 'x2', kidId: 'a', challengeId: 'c1', date: '2027-01-08', value: 2 }];
    s.sessions = [{ id: 's1', day: '2027-01-08', attendees: ['a', 'd'], groupOverride: [['a', 'd'], ['b']] } as any];
    const before = s.matchdays[0].log[0].seconds.d;
    removeKid(s, 'd', T0 + 500_000);
    expect(s.matchdays[0].kidNotes).toEqual({ a: 'Notiz zu A' });
    expect(s.sessions[0].attendees).toEqual(['a']);
    expect(s.sessions[0].groupOverride).toEqual([['a'], ['b']]);
    expect(s.attempts.map((x) => x.kidId)).toEqual(['a']);
    if (before) {
      expect(s.matchdays[0].log[0].seconds.d).toBe(before);
      expect(formerKids(s.matchdays[0], 0, s)).toEqual([{ id: 'd', sec: before }]);
    }
  });
  it('formerKids nennt nur Kinder, die es nicht mehr gibt', () => {
    const md = md5();
    md.log = [{ team: 0, round: 1, field: 4, goalsUs: 1, goalsThem: 0, lastGoal: 'us', rps: null, result: 'win', seconds: { a: 300, zz: 120 } }];
    const s = normState({ version: 3, kids: kidsAE, matchdays: [md] });
    expect(formerKids(s.matchdays[0], 0, s)).toEqual([{ id: 'zz', sec: 120 }]);
  });
});

describe('Kinderprofil', () => {
  it('Spieltag-Notizen eines Kindes, neueste zuerst', () => {
    const a = md5('md1', '2027-01-16'), b = md5('md2', '2027-02-06');
    a.kidNotes = { a: 'Schon mutig' }; b.kidNotes = { a: 'Toller Pass', b: 'anderes Kind' };
    const s = normState({ version: 3, kids: kidsAE, matchdays: [a, b] });
    expect(kidMatchNotes(s, 'a')).toEqual([{ mdId: 'md2', date: '2027-02-06', text: 'Toller Pass' }, { mdId: 'md1', date: '2027-01-16', text: 'Schon mutig' }]);
  });
});

describe('Einsätze', () => {
  it('Künftige Spieltage zählen bei der Reihenfolge nicht mit', () => {
    const past = { ...md5('md0', '2027-01-09'), teams: [{ name: 'Hochstadt', order: ['b'] }] };
    const later = { ...md5('md9', '2027-03-06'), teams: [{ name: 'Hochstadt', order: ['a'] }] };
    const now = { ...md5('md1', '2027-01-16'), teams: [] };
    const s = normState({ version: 3, kids: kidsAE.slice(0, 2), matchdays: [past, now, later] });
    expect(candidates(s.matchdays.find((m) => m.id === 'md1')!, s).map((k) => k.id)).toEqual(['a', 'b']);
  });
});

describe('Kalender', () => {
  it('teilt die .ics-Datei als Datei, wenn das Gerät es kann', async () => {
    const share = vi.fn(async () => {});
    const nav = { canShare: () => true, share };
    const fallback = vi.fn();
    expect(await shareIcs(md5(), nav as any, fallback)).toBe('shared');
    const arg = (share.mock.calls[0] as any)[0];
    expect(arg.files[0].name).toBe('spielfest-2027-01-16.ics');
    expect(fallback).not.toHaveBeenCalled();
  });
  it('lädt herunter, wenn Teilen nicht geht', async () => {
    const fallback = vi.fn();
    expect(await shareIcs(md5(), {} as any, fallback)).toBe('downloaded');
    expect(fallback).toHaveBeenCalledOnce();
  });
  it('Abbrechen im Teilen-Dialog lädt nicht herunter', async () => {
    const fallback = vi.fn();
    const nav = { canShare: () => true, share: async () => { throw Object.assign(new Error('x'), { name: 'AbortError' }); } };
    expect(await shareIcs(md5(), nav as any, fallback)).toBe('cancelled');
    expect(fallback).not.toHaveBeenCalled();
  });
});

describe('Saison', () => {
  it('läuft ab 2028 automatisch weiter: Schwerpunkt, Halle/draußen, Ferien 2028', () => {
    const se = defaultSeason();
    expect(seasonFocus(se, '2028-03-15')).toBeNull();
    expect(extendSeason(se, '2028-01-10')).toBe(true);
    expect(seasonFocus(se, '2028-03-15')).not.toBeNull();
    expect(seasonFocus(se, '2028-06-30')).not.toBeNull();
    expect(venueFor(se, '2028-04-20')).toBe('draussen');
    expect(isHoliday(se, '2028-07-10')?.name).toBe('Sommerferien');
    expect(extendSeason(se, '2028-01-10')).toBe(false);
  });
  it('bleibt in den Grenzen, auch nach vielen Jahren', () => {
    const se = defaultSeason();
    for (let y = 2028; y <= 2040; y++) extendSeason(se, y + '-06-01');
    expect(se.blocks.length).toBeLessThanOrEqual(60);
    expect(se.phases.length).toBeLessThanOrEqual(20);
    expect(se.holidays.length).toBeLessThanOrEqual(30);
    expect(seasonFocus(se, '2040-09-01')).not.toBeNull();
    expect(venueFor(se, '2040-12-01')).toBe('halle');
  });
  it('Standard-Saison kennt die Ferien 2028', () => {
    expect(defaultSeason().holidays.some((h) => h.from.startsWith('2028-07'))).toBe(true);
  });
});

describe('Speicher', () => {
  it('Übernahme klappt auch, wenn für die Zusatz-Sicherung kein Platz ist', async () => {
    const { mem } = fakeStorage({ failKey: (k) => k === BAK });
    mem['g1trainer.v1'] = JSON.stringify(v1);
    await init();
    expect(mem[KEY]).toBeTruthy();
    expect(loadProblem.value).toBeNull();
    expect(migrated.value).toBe(true);
    expect(state.value.kids.length).toBeGreaterThan(0);
  });
});

describe('Sicherungsdatei', () => {
  it('enthält Taktik-Vorlagen und stellt sie wieder her', async () => {
    fakeStorage(); await init();
    const board = { id: 'b1', name: 'Breit machen', updatedAt: '2027-01-10T10:00:00.000Z', tokens: [{ id: 'ball', kind: 'ball', x: 50, y: 40 }], strokes: [] };
    await saveBoardRaw('b1', board);
    const txt = await exportFull();
    expect(JSON.parse(txt).boards).toHaveLength(1);
    (globalThis as any).indexedDB = new IDBFactory(); resetBoardStore();
    expect(await listBoardsRaw()).toEqual([]);
    await importFile(txt);
    const back = await listBoardsRaw() as any[];
    expect(back.map((b) => b.name)).toEqual(['Breit machen']);
  });
  it('kaputte Tafeln in der Datei werden übersprungen', async () => {
    fakeStorage(); await init();
    const txt = JSON.stringify({ type: 'g1-backup', version: 3, kids: [], sessions: [], boards: ['Müll', 42, null, { tokens: 'kaputt' }] });
    await importFile(txt);
    expect(await listBoardsRaw()).toEqual([]);
  });
});

describe('Ferien laut Kultusministerium', () => {
  it('Standard-Saison: Weihnachten 2026/27 dabei, Weihnachten 2027/28 bis 11.01., nichts mehr unbestätigt', () => {
    const se = defaultSeason();
    expect(isHoliday(se, '2027-01-08')?.name).toBe('Weihnachtsferien');
    expect(isHoliday(se, '2027-01-13')).toBeNull();
    expect(isHoliday(se, '2028-01-11')?.name).toBe('Weihnachtsferien');
    expect(isHoliday(se, '2028-01-12')).toBeNull();
    expect(isHoliday(se, '2027-10-10')?.name).toBe('Herbstferien');
    expect(se.holidays.some((h) => /unbestätigt/.test(h.name))).toBe(false);
  });
  it('gespeicherte Saison wird einmal korrigiert, eigene Änderungen bleiben', () => {
    const s = normState({ version: 3 });
    s.season.holidays = [
      { from: '2027-03-22', to: '2027-04-02', name: 'Osterferien' },
      { from: '2027-10-04', to: '2027-10-16', name: 'Herbstferien (unbestätigt)' },
      { from: '2027-12-23', to: '2028-01-08', name: 'Weihnachtsferien' },
      { from: '2027-07-01', to: '2027-07-20', name: 'Vereinspause' },
    ];
    expect(fixKnownHolidays(s)).toBe(true);
    expect(s.season.holidays).toEqual([
      { from: '2026-12-23', to: '2027-01-12', name: 'Weihnachtsferien' },
      { from: '2027-03-22', to: '2027-04-02', name: 'Osterferien' },
      { from: '2027-07-01', to: '2027-07-20', name: 'Vereinspause' },
      { from: '2027-10-04', to: '2027-10-16', name: 'Herbstferien' },
      { from: '2027-12-23', to: '2028-01-11', name: 'Weihnachtsferien' },
    ]);
    s.season.holidays = s.season.holidays.filter((h) => h.from !== '2026-12-23');
    expect(fixKnownHolidays(s)).toBe(false);
    expect(s.season.holidays.some((h) => h.from === '2026-12-23')).toBe(false);
    expect(normState(JSON.parse(JSON.stringify(s))).settings.holidaysFixed).toBe(1);
  });
});
