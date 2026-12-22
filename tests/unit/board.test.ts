import { describe, it, expect } from 'vitest';
import { normBoard, boardFromTeam, simplify, resolveBoard, FIELD } from '../../app/src/logic/board';
import type { Kid } from '../../app/src/state/types';

const kid = (id: string, name: string, active = true): Kid => ({ id, name, birthdate: '', year: 2020, ratings: null, note: '', active, eligible: true, history: [], notes: [], goal: null, goalObs: [] });

describe('Taktiktafel', () => {
  it('Feld ist 100 × 80 (Funino 25 × 20 m)', () => { expect(FIELD).toEqual({ w: 100, h: 80 }); });
  it('normBoard verwirft Tokens außerhalb des Felds und unbekannte Werkzeuge', () => {
    const b = normBoard({
      id: 'b1', name: 'Pressing <b>', updatedAt: '2027-01-01T10:00:00Z',
      tokens: [{ id: 't1', kind: 'kid', kidId: 'k1', x: 10, y: 10 }, { id: 't2', kind: 'kid', kidId: 'k2', x: 120, y: 10 }, { id: 't3', kind: 'opponent', x: 50, y: -1 },
        { id: 't4', kind: 'drache', x: 5, y: 5 }, { id: 't5', kind: 'kid', x: 5, y: 5 }, { id: 't6', kind: 'ball', x: 50, y: 40 }],
      strokes: [{ id: 's1', tool: 'pen', color: 'accent', points: [[1, 1], [2, 2]] }, { id: 's2', tool: 'laser', color: 'accent', points: [[1, 1], [2, 2]] },
        { id: 's3', tool: 'arrow', color: 'lila', points: [[1, 1], [2, 2]] }, { id: 's4', tool: 'zone', color: 'red', points: [[1, 1]] }],
    })!;
    expect(b.tokens.map((t) => t.id)).toEqual(['t1', 't6']);
    expect(b.strokes.map((s) => s.id)).toEqual(['s1']);
    expect(b.name).toBe('Pressing b');
    expect(normBoard('quatsch')).toBe(null);
    expect(normBoard({ id: 'x' })).toMatchObject({ id: 'x', tokens: [], strokes: [] });
  });
  it('boardFromTeam setzt 3 Feldspieler + 2 Wechsel', () => {
    const kids = ['a', 'b', 'c', 'd', 'e'].map((id) => kid(id, 'Kind ' + id));
    const b = boardFromTeam({ name: 'Hochstadt 1', order: ['a', 'b', 'c', 'd', 'e'] }, kids);
    const ks = b.tokens.filter((t) => t.kind === 'kid');
    expect(ks.map((t) => t.kidId)).toEqual(['a', 'b', 'c', 'd', 'e']);
    const field = ks.slice(0, 3), bench = ks.slice(3);
    expect(new Set(field.map((t) => t.y)).size).toBe(3); // links, mittig, rechts
    field.forEach((t) => expect(t.x).toBeLessThan(50));
    bench.forEach((t) => expect(t.y).toBeGreaterThanOrEqual(74));
    expect(b.tokens.filter((t) => t.kind === 'ball')).toHaveLength(1);
    expect(b.name).toBe('Hochstadt 1');
  });
  it('simplify reduziert 500 Punkte einer Geraden auf 2', () => {
    const pts = Array.from({ length: 500 }, (_, i) => [i / 5, i / 10] as [number, number]);
    expect(simplify(pts)).toEqual([[0, 0], [99.8, 49.9]]);
    const zig = [[0, 0], [10, 10], [20, 0]] as [number, number][];
    expect(simplify(zig)).toHaveLength(3);
  });
  it('Vorlage mit gelöschtem kidId wird ohne diesen Token geladen', () => {
    const b = normBoard({ id: 'b', name: 'x', tokens: [{ id: 't1', kind: 'kid', kidId: 'k1', x: 1, y: 1 }, { id: 't2', kind: 'kid', kidId: 'weg', x: 2, y: 2 }, { id: 't3', kind: 'kid', kidId: 'k3', x: 3, y: 3 }] })!;
    const r = resolveBoard(b, [kid('k1', 'Mia'), kid('k3', 'Ben', false)]);
    expect(r.tokens.map((t) => t.kidId)).toEqual(['k1', 'k3']);
  });
});
