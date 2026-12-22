import { describe, it, expect } from 'vitest';
import { defaultSeason, seasonFocus, venueFor, isHoliday, weeksOverview, rehearsalFor, rechain } from '../../app/src/logic/season';
import { generate } from '../../app/src/logic/generator';
import { normState } from '../../app/src/state/normalize';
import '../../app/src/logic/match';

describe('Saison', () => {
  const s = defaultSeason();
  it('seasonFocus 2027-01-06 = dribbling, 2027-02-03 = annahme', () => {
    expect(seasonFocus(s, '2027-01-06')).toBe('dribbling');
    expect(seasonFocus(s, '2027-02-03')).toBe('annahme');
    expect(seasonFocus(s, '2027-03-01')).toBe('schuss');
    expect(seasonFocus(s, '2027-03-29')).toBe('ueberblick');
    expect(seasonFocus(s, '2027-04-26')).toBe('dribbling');
    expect(seasonFocus(s, '2026-12-30')).toBe(null);
    expect(s.blocks.at(-1)!.start <= '2027-12-31').toBe(true);
  });
  it('venueFor 2027-02-15 = halle, 2027-03-10 = draussen', () => {
    expect(venueFor(s, '2027-02-15')).toBe('halle');
    expect(venueFor(s, '2027-03-10')).toBe('draussen');
    expect(venueFor(s, '2027-11-10')).toBe('halle');
  });
  it('isHoliday 2027-03-25 → Osterferien', () => {
    expect(isHoliday(s, '2027-03-25')?.name).toBe('Osterferien');
    expect(isHoliday(s, '2027-10-05')?.name).toMatch(/unbestätigt/);
    expect(isHoliday(s, '2027-12-27')?.name).toBe('Weihnachtsferien');
    expect(isHoliday(s, '2027-04-05')).toBe(null);
  });
  it('geänderter Block verschiebt Folgeblöcke nicht automatisch', () => {
    const x = defaultSeason();
    const second = x.blocks[1].start;
    x.blocks[0].weeks = 6;
    expect(x.blocks[1].start).toBe(second);
    expect(seasonFocus(x, '2027-02-03')).toBe('annahme'); // spätere Blöcke gewinnen bei Überlappung
    rechain(x, 0);
    expect(x.blocks[1].start).toBe('2027-02-15');
  });
  it('generate auto nutzt seasonFocus', () => {
    const st = normState({ season: defaultSeason() });
    const p = generate({ venue: 'halle', attendees: [], focus: 'auto', state: st, mode: 'solo', day: '2027-02-03' });
    expect(p.focus).toBe('annahme');
    expect(p.autoFocus).toBe(true);
  });
  it('Saison übersteht Normalisierung, kaputte Blöcke fliegen raus', () => {
    const st = normState({ season: { ...defaultSeason(), blocks: [{ id: 'b1', start: '2027-01-04', weeks: 4, tech: 'schuss' }, { id: 'x', start: 'kaputt', weeks: 4, tech: 'schuss' }, { id: 'y', start: '2027-02-01', weeks: 4, tech: 'quatsch' }] } });
    expect(st.season.blocks.map((b) => b.id)).toEqual(['b1']);
    expect(st.season.phases.length).toBeGreaterThan(0);
  });
  it('weeksOverview zählt Trainings und markiert Spieltage und Ferien', () => {
    const st = normState({
      season: defaultSeason(),
      sessions: [{ id: 'p1', day: '2027-01-06', venue: 'halle', blocks: [{ type: 'ritual', label: 'x', minutes: 5 }] }],
      matchdays: [{ id: 'md1', date: '2027-01-16', place: 'Halle' }],
    });
    const w = weeksOverview(st);
    expect(w[0]).toMatchObject({ week: '2027-01-04', tech: 'dribbling', venue: 'halle', trainings: 1 });
    expect(w[1].matchday).toBe('md1');
    expect(w.find((x) => x.week === '2027-03-22')?.holiday).toBe('Osterferien');
  });
  it('Generalprobe in der Woche vor einem Spieltag', () => {
    const st = normState({ matchdays: [{ id: 'md1', date: '2027-01-16' }] });
    expect(rehearsalFor(st, '2027-01-13')?.id).toBe('md1');
    expect(rehearsalFor(st, '2027-01-05')).toBe(null);
    expect(rehearsalFor(st, '2027-01-16')).toBe(null);
    const p = generate({ venue: 'halle', attendees: [], focus: 'auto', state: st, mode: 'solo', day: '2027-01-13', rehearsal: true });
    expect(p.blocks.some((b) => b.type === 'funino-play' && /Generalprobe/.test(b.label) && /4 Min/.test(b.label))).toBe(true);
  });
});
