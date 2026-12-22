import { describe, it, expect } from 'vitest';
import { validateSketch, type Sketch } from '../../app/src/content/sketch';
import { EXERCISES } from '../../app/src/content';

const step = (caption: string, x = 20) => ({ caption, actors: [{ id: 'p1', kind: 'player', color: 'red', x, y: 30 }, { id: 'b', kind: 'ball', x: x + 2, y: 30 }], arrows: [{ kind: 'pass', from: [x, 30], to: [80, 30], n: 1 }] });
const ok = (): Sketch => ({ field: 'halle', objects: [{ type: 'cone', x: 20, y: 30 }], steps: [step('Pass zur Wand'), step('Sohle drauf', 30), step('Weiter', 40)] as any });

describe('Skizzen', () => {
  it('lehnt 1 Schritt und 4 Schritte ab', () => {
    const a = ok(); a.steps = a.steps.slice(0, 1);
    expect(validateSketch(a).length).toBeGreaterThan(0);
    const b = ok(); b.steps = [...b.steps, b.steps[0]];
    expect(validateSketch(b).length).toBeGreaterThan(0);
  });
  it('lehnt Koordinaten außerhalb 0..100/0..64 ab', () => {
    const a = ok(); (a.steps[0].actors[0] as any).y = 70;
    expect(validateSketch(a).join()).toMatch(/Koordinate/);
    const b = ok(); (b.steps[1].arrows[0] as any).to = [101, 3];
    expect(validateSketch(b).join()).toMatch(/Koordinate/);
  });
  it('lehnt unbekannten Pfeil-Typ ab', () => {
    const a = ok(); (a.steps[0].arrows[0] as any).kind = 'flank';
    expect(validateSketch(a).join()).toMatch(/Pfeil/);
  });
  it('akzeptiert ein Beispiel mit 3 Schritten', () => { expect(validateSketch(ok())).toEqual([]); });
  it('lehnt Müll ab', () => { expect(validateSketch(null).length).toBeGreaterThan(0); expect(validateSketch({ field: 'mond', objects: [], steps: [] }).length).toBeGreaterThan(0); });
  it('alle Übungen mit sketch in exercises.json sind gültig', () => {
    const withSketch = EXERCISES.filter((e) => e.sketch);
    expect(withSketch.length).toBeGreaterThan(0);
    for (const e of withSketch) expect(validateSketch(e.sketch), e.id).toEqual([]);
  });
});

describe('Lesbarkeit der Skizzen', () => {
  const mid = (r: any) => {
    const t = 0.5;
    return r.via ? [(1 - t) ** 2 * r.from[0] + 2 * t * (1 - t) * r.via[0] + t * t * r.to[0], (1 - t) ** 2 * r.from[1] + 2 * t * (1 - t) * r.via[1] + t * t * r.to[1]] : [(r.from[0] + r.to[0]) / 2, (r.from[1] + r.to[1]) / 2];
  };
  const d = (a: number[], b: number[]) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  it('keine Figuren übereinander, keine Mini-Pfeile, Nummern frei', () => {
    const bad: string[] = [];
    for (const e of EXERCISES.filter((x) => x.sketch)) e.sketch!.steps.forEach((s, i) => {
      const at = `${e.id} Schritt ${i + 1}`;
      const ac = s.actors.filter((a) => a.kind !== 'ball');
      ac.forEach((a, j) => ac.slice(j + 1).forEach((b) => { if (d([a.x, a.y], [b.x, b.y]) < 6) bad.push(`${at}: ${a.id}/${b.id} überlappen`); }));
      const badges: number[][] = [];
      for (const r of s.arrows) {
        if (d(r.from, r.to) < 6) bad.push(`${at}: Pfeil zu kurz`);
        if (!r.n) continue;
        const m = mid(r);
        if (ac.some((a) => d([a.x, a.y], m) < 4.5)) bad.push(`${at}: Nummer liegt auf Figur`);
        if (badges.some((q) => d(q, m) < 4.5)) bad.push(`${at}: Nummern überlappen`);
        badges.push(m);
      }
    });
    expect(bad).toEqual([]);
  });
});
