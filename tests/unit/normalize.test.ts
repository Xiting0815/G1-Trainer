import { describe, it, expect } from 'vitest';
import { normState, normKid, normPlan, defaults } from '../../app/src/state/normalize';

const plan = (extra: any = {}) => ({ id: 'p1', day: '2026-12-09', venue: 'halle', mode: 'solo', blocks: [{ type: 'funino-play', label: 'Funino 3:3 spielen', minutes: 19 }], ...extra });

describe('normState', () => {
  it('entfernt HTML aus Block-Labels', () => {
    const p = normPlan(plan({ blocks: [{ type: 'single', label: '<img src=x onerror=alert(1)>Station', minutes: 5 }] }))!;
    expect(p.blocks[0].label).not.toMatch(/[<>"'`&]/);
  });
  it('groupOverride [] wird null, Länge 3 bleibt', () => {
    expect(normPlan(plan({ groupOverride: [] }))!.groupOverride).toBeNull();
    expect(normPlan(plan({ groupOverride: [['a'], [], ['b']] }))!.groupOverride).toEqual([['a'], [], ['b']]);
  });
  it('passNr wird bereinigt', () => {
    expect(normKid({ name: 'A', passNr: '08 21-51x12' })!.passNr).toBe('0821-5112');
    expect('passNr' in normKid({ name: 'A', passNr: 'abc' })!).toBe(false);
  });
  it('unvollständige Ratings und 3er-Default ohne Datum', () => {
    expect(normKid({ name: 'A', ratings: { laufen: 4 } })!.ratings).toEqual({ laufen: 4 });
    const s = normState({ kids: [{ name: 'B', ratings: { ballgefuehl: 3, koordination: 3, laufen: 3, sozial: 3 } }] });
    expect(s.kids[0].ratings).toBeNull();
  });
  it('Name mit HTML bleibt Text und ist begrenzt', () => {
    const s = normState({ kids: [{ name: '<img src=x onerror=alert(1)>' + 'x'.repeat(200) }] });
    expect(s.kids[0].name.startsWith('<img')).toBe(true);
    expect(s.kids[0].name.length).toBeLessThanOrEqual(80);
  });
  it('unbekannte Rating-Keys verworfen, Werte geklemmt', () => {
    const k = normKid({ name: 'A', ratings: { schuss: 9, foo: 2, annahme: 0 } })!;
    expect(k.ratings).toEqual({ schuss: 5, annahme: 1 });
  });
  it('goal mit unbekannter Area wird null, gültiges bleibt', () => {
    expect(normKid({ name: 'A', goal: { area: 'kopfball', call: 'x', since: '2026-12-01T00:00:00Z', status: 'offen' } })!.goal).toBeNull();
    expect(normKid({ name: 'A', goal: { area: 'annahme', call: 'Sohle drauf!', since: '2026-12-01T00:00:00Z', status: 'offen' } })!.goal?.area).toBe('annahme');
  });
  it("theme 'pink' wird 'auto'", () => {
    expect(normState({ settings: { theme: 'pink' } }).settings.theme).toBe('auto');
    expect(normState({ settings: { theme: 'light' } }).settings.theme).toBe('light');
  });
  it('defaults sind version 3 mit leeren Listen', () => {
    const d = defaults();
    expect(d.version).toBe(3);
    expect(d.matchdays).toEqual([]);
    expect(d.attempts).toEqual([]);
    expect(d.liveMatch).toBeNull();
  });
  it('Müll ergibt defaults', () => {
    expect(normState('kaputt').kids).toEqual([]);
    expect(normState(null).settings.trainingDay).toBe(3);
  });
});

describe('Einzeltraining und Stimmung nach dem Laden', () => {
  it('füllt eine leere oder halbe Übungsauswahl auf', async () => {
    const { normEinzel } = await import('../../app/src/state/normalize');
    const e = normEinzel({ area: 'ballgefuehl', stage: {}, picks: { 1: [], 2: ['bg-croqueta', 'bg-croqueta', 'gibt-es-nicht'] } })!;
    ([1, 2, 3] as const).forEach((n) => { expect(e.picks[n]).toHaveLength(2); expect(new Set(e.picks[n]).size).toBe(2); });
    expect(e.picks[2][0]).toBe('bg-croqueta');
  });
  it('behält die beste Stimmung', async () => {
    const { normPlan } = await import('../../app/src/state/normalize');
    expect(normPlan({ id: 'p', day: '2026-12-01', blocks: [{ type: 'ritual', label: 'x', minutes: 5 }], rating: 5 })?.rating).toBe(5);
  });
});
