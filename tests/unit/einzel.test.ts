import { describe, it, expect } from 'vitest';
import { addEinzel, canSwap, einzelGroups, newEinzel, nextPicks, picksFor, removeEinzel, stageOf, suggestArea } from '../../app/src/logic/einzel';
import { generate } from '../../app/src/logic/generator';
import { canLevelUp, goalFits, hintsData, levelUp, suggestGoal } from '../../app/src/logic/rating';
import { normPlan, normKid, normState } from '../../app/src/state/normalize';
import { byId } from '../../app/src/content';
import type { State } from '../../app/src/state/types';

const st = (kids: any[] = [], extra: any = {}): State => normState({ version: 3, kids, ...extra })!;
const kid = (id: string, ratings: any = null, extra: any = {}) => ({ id, name: id, ratings, ...extra });
const goal = (area: string) => ({ area, call: 'x', since: '2026-12-01', status: 'offen' });
const mins = (p: any) => p.blocks.reduce((a: number, b: any) => a + b.minutes, 0);

describe('Einzeltraining', () => {
  it('Stufe nach Note', () => {
    const s = st([kid('a'), kid('b', { ballgefuehl: 2 }), kid('c', { ballgefuehl: 3 }), kid('d', { ballgefuehl: 4 }), kid('e', { ballgefuehl: 5 })]);
    expect(s.kids.map((k) => stageOf(k, 'ballgefuehl'))).toEqual([1, 1, 2, 3, 3]);
  });
  it('Bereich: Förderziel vor Note, bei Gleichstand der andere als zuletzt', () => {
    const s = st([kid('a', { ballgefuehl: 1, koordination: 4 }, { goal: goal('koordination') }), kid('b', { ballgefuehl: 4, koordination: 2 }), kid('c', { ballgefuehl: 2, koordination: 3 })]);
    expect(suggestArea(['a', 'b', 'c'], s)).toBe('koordination');
    expect(suggestArea(['c'], s)).toBe('ballgefuehl');
    expect(suggestArea(['d'], st([kid('d', { ballgefuehl: 3, laufen: 2, schuss: 4 })]))).toBe('laufen');
    expect(suggestArea(['e'], st([kid('e', { ballgefuehl: 3, annahme: 1, dribbling: 1 }, { goal: goal('dribbling') })]))).toBe('dribbling');
    const p = generate({ venue: 'halle', attendees: [], focus: 'auto', state: st(), mode: 'solo', day: '2026-12-01' });
    expect(p.einzel!.area).toBe('ballgefuehl');
    expect(suggestArea([], st([], { sessions: [{ ...p, date: '2026-12-01T10:00:00Z' }] }))).toBe('koordination');
  });
  it('Ohne Noten kommen reihum alle sieben Bereiche dran', () => {
    const s = st(), seen: string[] = [];
    for (let i = 1; i <= 14; i++) { const area = suggestArea([], s); seen.push(area); s.sessions.push({ day: `2026-12-${String(i).padStart(2, '0')}`, einzel: { area } } as any); }
    expect(new Set(seen.slice(0, 7)).size).toBe(7); expect(seen.slice(7)).toEqual(seen.slice(0, 7));
  });
  it('„Andere Übungen“ nur, wenn es weitere gibt', () => {
    expect(canSwap('ballgefuehl')).toBe(true); expect(canSwap('schuss')).toBe(false);
  });
  it('Gesamtdauer bleibt 60/90, Weglassen und Dazunehmen heben sich auf', () => {
    for (const venue of ['halle', 'draussen'] as const) for (const mode of ['solo', 'team'] as const) {
      const s = st(), p = generate({ venue, attendees: [], focus: 'auto', state: s, mode }), before = JSON.stringify(p.blocks);
      const total = mins(p);
      expect(total).toBe(p.minutes);
      removeEinzel(p); expect(p.einzel).toBeUndefined(); expect(mins(p)).toBe(total);
      expect(addEinzel(p, s)).toBe(true); expect(JSON.stringify(p.blocks)).toBe(before);
      expect(addEinzel(p, s)).toBe(false);
    }
  });
  it('Übungen wechseln durch, immer zwei verschiedene je Stufe', () => {
    const e = newEinzel([], st(), 'koordination'), first = JSON.stringify(e.picks);
    nextPicks(e); expect(JSON.stringify(e.picks)).not.toBe(first);
    for (let t = 0; t < 8; t++) Object.values(picksFor('ballgefuehl', t)).forEach((l) => expect(new Set(l).size).toBe(2));
  });
  it('Verschobene Kinder und Speicherstand bleiben, Fremdes wird entfernt', () => {
    const s = st([kid('a', { ballgefuehl: 1, koordination: 1 })]), p = generate({ venue: 'halle', attendees: ['a'], focus: 'auto', state: s, mode: 'solo' });
    p.einzel!.stage.a = 3;
    const q = normPlan(JSON.parse(JSON.stringify(p)))!;
    expect(q.einzel).toEqual(p.einzel);
    expect(einzelGroups(q, s)[3].map((k) => k.id)).toEqual(['a']);
    const bad = normPlan({ ...p, einzel: { area: 'ballgefuehl', stage: { a: 'x' }, picks: { 1: ['<b>', 'ko-storch'] } } })!;
    expect(bad.einzel!.picks[1]).toEqual(['bg-streicheln', 'bg-hund']);
    const none = normPlan({ ...p, einzel: { area: 'kopfball' } })!;
    expect(none.einzel).toBeUndefined(); expect(none.blocks.some((b) => b.type === 'einzel')).toBe(false);
  });
});

describe('Ballgefühl, Koordination und Laufen als Förderziel', () => {
  it('werden gespeichert, vorgeschlagen und passen zu Übungen', () => {
    expect(normKid(kid('a', null, { goal: goal('ballgefuehl') }))!.goal?.area).toBe('ballgefuehl');
    const k = normKid(kid('a', { schuss: 3, ballgefuehl: 2, koordination: 4 }))!;
    expect(suggestGoal(k)?.area).toBe('ballgefuehl');
    expect(goalFits('ballgefuehl', byId('d-ampel-dribbling')!)).toBe(true);
    expect(goalFits('laufen', byId('d-funino')!)).toBe(byId('d-funino')!.focus.includes('laufen'));
    expect(goalFits('koordination', byId('d-funino')!)).toBe(false);
    const s = st([kid('a', null, { goal: goal('koordination') })]);
    expect(hintsData({ attendees: null, variantOverride: {} } as any, byId('d-ampel-dribbling')!, s).goals.length).toBe(1);
  });
  it('3× klappt: Note steigt um 1, Zählung beginnt neu', () => {
    const obs = [1, 2, 3].map((i) => ({ date: `2026-12-0${i + 1}T10:00:00Z`, planId: 'p' + i, ok: true }));
    const s = st([kid('a', { ballgefuehl: 2, schuss: 3 }, { goal: goal('ballgefuehl'), goalObs: obs }), kid('b', { annahme: 2 }, { goal: goal('annahme'), goalObs: obs }), kid('c', { ballgefuehl: 5 }, { goal: goal('ballgefuehl'), goalObs: obs })]);
    expect(s.kids.map(canLevelUp)).toEqual([true, true, false]);
    expect(levelUp(s, 'a', '2026-12-05T10:00:00Z')).toBe(true);
    expect(s.kids[0].ratings).toMatchObject({ ballgefuehl: 3, schuss: 3 });
    expect(canLevelUp(s.kids[0])).toBe(false);
    expect(s.kids[0].goal?.status).toBe('offen');
  });
});
