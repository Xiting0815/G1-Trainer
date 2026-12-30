import { describe, it, expect } from 'vitest';
import { PLAYS } from '../../app/src/content/plays';
import { film, FPS } from '../../app/src/features/pitch/play';

describe.each(PLAYS.map((p) => [p.id, p] as const))('Ablauf %s', (_, p) => {
  const f = film(p);
  it('zeigt jeden Schritt lang genug und dauert höchstens 30 Sekunden', () => {
    expect(f.starts.length).toBe(p.captions.length);
    expect(p.focus.length).toBe(p.captions.length);
    [...f.starts, f.seconds].slice(1).forEach((t, i) => expect(t - f.starts[i], `Schritt ${i + 1}`).toBeGreaterThan(2));
    expect(f.seconds).toBeLessThan(30);
  });
  it('Kinder laufen nicht ineinander, nicht in Stangen und nicht aus dem Bild', () => {
    const bad: string[] = [], poles = p.objects.filter((o) => o.type === 'pole' || o.type === 'cone') as unknown as { x: number; y: number }[];
    f.frames.forEach((fr, n) => fr.kids.forEach((k, i) => {
      if (k.x < 4 || k.x > 97 || k.y < 2 || k.y > 69) bad.push(`${p.kids[i].id} außerhalb bei ${(n / FPS).toFixed(1)} s`);
      poles.forEach((o) => { if (Math.hypot(o.x - k.x, o.y - k.y) < 3.2) bad.push(`${p.kids[i].id} in Stange ${o.x}/${o.y} bei ${(n / FPS).toFixed(1)} s`); });
      fr.kids.slice(i + 1).forEach((q, j) => { if (Math.hypot(q.x - k.x, q.y - k.y) < 4.4) bad.push(`${p.kids[i].id} und ${p.kids[i + 1 + j].id} bei ${(n / FPS).toFixed(1)} s`); });
    }));
    expect([...new Set(bad)].slice(0, 12)).toEqual([]);
  });
  it('Kinder und Ball springen nicht', () => {
    f.frames.slice(1).forEach((fr, n) => {
      fr.kids.forEach((k, i) => expect(Math.hypot(k.x - f.frames[n].kids[i].x, k.y - f.frames[n].kids[i].y)).toBeLessThan(0.75));
      fr.balls.forEach((b, i) => expect(Math.hypot(b.x - f.frames[n].balls[i].x, b.y - f.frames[n].balls[i].y)).toBeLessThan(1.8));
    });
  });
});
describe('Haifischbecken', () => {
  it('nie mehr als 3 Fische auf einer Insel, am Ende genau ein Hai', () => {
    const p = PLAYS.find((x) => x.id === 'h-haifischbecken')!, last = film(p).frames.at(-1)!;
    p.objects.forEach((m: any) => expect(last.kids.filter((k) => Math.abs(k.x - m.x) <= m.w / 2 && Math.abs(k.y - m.y) <= m.h / 2).length).toBeLessThanOrEqual(3));
    expect(last.kids.filter((k) => k.bib).length).toBe(1);
  });
});
