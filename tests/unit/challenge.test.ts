import { describe, it, expect } from 'vitest';
import { CHALLENGES } from '../../app/src/content/challenges';
import { best, levelFor, pauleTotal, visibleAttempts, addAttempt, kidBadges } from '../../app/src/logic/challenge';
import { normState } from '../../app/src/state/normalize';
import type { Attempt } from '../../app/src/state/types';

const at = (kidId: string, challengeId: string, value: number, date = '2027-01-10'): Attempt => ({ id: kidId + challengeId + value + date, kidId, challengeId, date, value });
const ch = (id: string) => CHALLENGES.find((c) => c.id === id)!;

describe('Challenges', () => {
  it('Vorlagen: 3 Paule, 6 eigene mit Schwellen', () => {
    expect(CHALLENGES.filter((c) => c.kind === 'paule').map((c) => c.id)).toEqual(['p-dribbel', 'p-pass', 'p-schuss']);
    expect(ch('e-wand')).toMatchObject({ name: 'Wandpässe in 30 s', max: 20, thresholds: [3, 8, 12] });
    expect(CHALLENGES.filter((c) => c.kind === 'eigene')).toHaveLength(6);
  });
  it('pauleTotal 10+4+3 = 17 → silber', () => {
    const r = pauleTotal([at('k', 'p-dribbel', 10), at('k', 'p-pass', 4), at('k', 'p-schuss', 3)], 'k');
    expect(r).toEqual({ points: 17, level: 'silber', parts: { 'p-dribbel': 10, 'p-pass': 4, 'p-schuss': 3 } });
  });
  it('pauleTotal 0+1+0 → bronze', () => {
    expect(pauleTotal([at('k', 'p-dribbel', 0), at('k', 'p-pass', 1), at('k', 'p-schuss', 0)], 'k').level).toBe('bronze');
  });
  it('pauleTotal ohne Versuche → null', () => {
    expect(pauleTotal([], 'k')).toEqual({ points: 0, level: null, parts: { 'p-dribbel': null, 'p-pass': null, 'p-schuss': null } });
  });
  it('best nimmt Höchstwert', () => {
    expect(best([at('k', 'e-wand', 4), at('k', 'e-wand', 9, '2027-01-11'), at('k', 'e-wand', 2, '2027-01-12'), at('x', 'e-wand', 15)], 'k', 'e-wand')).toBe(9);
    expect(best([], 'k', 'e-wand')).toBe(null);
  });
  it('levelFor e-wand 8 → silber', () => {
    expect(levelFor(ch('e-wand'), 8)).toBe('silber');
    expect(levelFor(ch('e-wand'), 2)).toBe(null);
    expect(levelFor(ch('e-wand'), 12)).toBe('gold');
    expect(levelFor(ch('e-slalom'), 1)).toBe('gold');
    expect(levelFor(ch('e-sohle'), null)).toBe(null);
  });
  it('Attempt eines gelöschten Kindes wird beim Normalisieren behalten, aber nicht angezeigt', () => {
    const s = normState({ kids: [{ id: 'k1', name: 'Mia Test' }], attempts: [at('k1', 'e-sohle', 3), at('weg', 'e-sohle', 5), { id: 'x', kidId: 'k1', challengeId: 'gibtsnicht', date: '2027-01-10', value: 1 }, at('k1', 'e-sohle', 99)] });
    expect(s.attempts.map((a) => a.kidId)).toEqual(['k1', 'weg', 'k1']);
    expect(s.attempts[2].value).toBe(5); // auf max begrenzt
    expect(visibleAttempts(s).map((a) => a.kidId)).toEqual(['k1', 'k1']);
  });
  it('addAttempt ersetzt den Versuch desselben Tages nicht, sondern ergänzt; Abzeichen je Kind', () => {
    const s = normState({ kids: [{ id: 'k1', name: 'Mia Test' }] });
    addAttempt(s, 'k1', 'e-sohle', 3, '2027-01-10');
    addAttempt(s, 'k1', 'e-sohle', 5, '2027-01-10');
    addAttempt(s, 'k1', 'p-pass', 2, '2027-01-10');
    expect(s.attempts).toHaveLength(3);
    const b = kidBadges(s, 'k1');
    expect(b.find((x) => x.id === 'e-sohle')).toMatchObject({ best: 5, level: 'gold' });
    expect(b.find((x) => x.id === 'paule')).toMatchObject({ best: 2, level: 'bronze' });
  });
});
