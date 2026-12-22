import { describe, it, expect } from 'vitest';
import { EXERCISES, ACTIVE, MATERIAL, TECH, byId } from '../../app/src/content';
import { CHANT_START, CHANT_END } from '../../app/src/content/rituals';

const MAT = new Set(MATERIAL.map((m) => m.key));
const TK = new Set(TECH.map((t) => t.key));

describe('Übungsinhalte', () => {
  it('ids sind eindeutig', () => {
    expect(new Set(EXERCISES.map((e) => e.id)).size).toBe(EXERCISES.length);
  });
  it('jede aktive Übung hat tech.length >= 1 und setupMin zwischen 0 und 15', () => {
    for (const e of ACTIVE) {
      expect(e.tech.length, e.id).toBeGreaterThanOrEqual(1);
      e.tech.forEach((t) => expect(TK.has(t), e.id + ' ' + t).toBe(true));
      expect(e.setupMin, e.id).toBeGreaterThanOrEqual(0);
      expect(e.setupMin, e.id).toBeLessThanOrEqual(15);
    }
  });
  it('material nur aus MATERIAL-Keys', () => {
    for (const e of EXERCISES) e.material.forEach((m) => expect(MAT.has(m), e.id + ' ' + m).toBe(true));
  });
  it('retired-Übungen sind nicht in ACTIVE', () => {
    expect(ACTIVE.some((e) => e.retired)).toBe(false);
    expect(EXERCISES.some((e) => e.retired)).toBe(true);
  });
  it("spread-Übungen haben tech enthält 'ueberblick'", () => {
    for (const e of ACTIVE.filter((x) => x.spread)) expect(e.tech, e.id).toContain('ueberblick');
  });
  it('ACTIVE.length >= 65', () => {
    expect(ACTIVE.length).toBeGreaterThanOrEqual(65);
    expect(byId('h-ballzauberer')?.name).toBe('Ballzauberer');
  });
  it('Rufe wörtlich', () => {
    expect(CHANT_START).toBe('Alle zusammen:\nEins, zwei, drei –\nHochstadt ist dabei!');
    expect(CHANT_END).toBe('Alle zusammen:\n1, 2, 3, 4 – Lila, Weiß, das sind wir!\n5, 6, 7, 8 – jetzt wird aber Schluss gemacht!\n9, 10 – auf Wiedersehen!');
  });
});
