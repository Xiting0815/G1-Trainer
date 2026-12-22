import { describe, it, expect } from 'vitest';
import { matchdayIcs } from '../../app/src/logic/ics';
import { newMatchday } from '../../app/src/logic/match';

describe('ics', () => {
  it('enthält VEVENT mit Berliner Zeit', () => {
    const md = { ...newMatchday('2027-01-16'), id: 'md1', time: '09:15', place: 'Halle, Musterstadt' };
    const ics = matchdayIcs(md);
    expect(ics).toContain('BEGIN:VEVENT');
    expect(ics).toContain('DTSTART;TZID=Europe/Berlin:20270116T091500');
    expect(ics).toContain('UID:md1');
    expect(ics).toContain('LOCATION:Halle\\, Musterstadt');
    expect(ics).toContain('BEGIN:VTIMEZONE');
    expect(ics.split('\r\n').every((l) => l.length <= 75)).toBe(true);
  });
});
