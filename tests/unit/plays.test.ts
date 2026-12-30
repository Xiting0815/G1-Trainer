import { describe, it, expect } from 'vitest';
import { EXERCISES } from '../../app/src/content';
import { DRAFTS, playFor } from '../../app/src/content/plays';
import { film, FPS } from '../../app/src/features/pitch/play';
import { commands } from '../../app/src/features/pitch/script';

const PLAYS = Object.keys(DRAFTS).map((id) => playFor(id)!);
/** Meldungen mit Zeitraum statt eine je Bild */
function spans(list: [string, number][]) {
  const m = new Map<string, [number, number]>(); list.forEach(([k, t]) => { const v = m.get(k); if (v) v[1] = t; else m.set(k, [t, t]); });
  return [...m].map(([k, [a, b]]) => `${k} (${a.toFixed(1)}–${b.toFixed(1)} s)`);
}
describe.each(PLAYS.map((p) => [p.id, p] as const))('Ablauf %s', (_, p) => {
  it('zeigt jeden Schritt lang genug und dauert höchstens 40 Sekunden', () => {
    const f = film(p);
    expect(p.focus.length).toBe(p.captions.length);
    p.focus.forEach((k) => expect(p.kids.map((q) => q.id)).toContain(k));
    expect(f.starts.length, 'Schritte').toBe(p.captions.length);
    [...f.starts, f.seconds].slice(1).forEach((t, i) => expect(t - f.starts[i], `Schritt ${i + 1}`).toBeGreaterThan(1.8));
    expect(f.seconds).toBeLessThan(40);
  });
  it('Kinder stehen nicht ineinander, nicht in Hütchen und nicht außerhalb des Bilds', () => {
    const f = film(p), bad: [string, number][] = [], cones = p.objects.filter((o) => o.type === 'pole' || o.type === 'cone') as unknown as { x: number; y: number }[];
    f.frames.forEach((fr, n) => fr.kids.forEach((k, i) => {
      const id = p.kids[i].id, t = n / FPS;
      if (k.x < 1 || k.x > 99 || k.y < 1 || k.y > 69) bad.push([`${id} außerhalb`, t]);
      cones.forEach((o, c) => { if (fr.down[c] < 0 && Math.hypot(o.x - k.x, o.y - k.y) < 1.9) bad.push([`${id} in Hütchen ${o.x}/${o.y}`, t]); });
      fr.kids.slice(i + 1).forEach((q, j) => { if (k.pose === 'crawl' || q.pose === 'crawl') return; if (Math.hypot(q.x - k.x, q.y - k.y) < 3.3) bad.push([`${id} und ${p.kids[i + 1 + j].id}`, t]); });
    }));
    expect(spans(bad)).toEqual([]);
  });
  it('Kinder und Ball springen nicht', () => {
    const f = film(p), bad: [string, number][] = [];
    f.frames.slice(1).forEach((fr, n) => {
      fr.kids.forEach((k, i) => { if (Math.hypot(k.x - f.frames[n].kids[i].x, k.y - f.frames[n].kids[i].y) > 0.95) bad.push([p.kids[i].id, n / FPS]); });
      fr.balls.forEach((b, i) => { if (Math.hypot(b.x - f.frames[n].balls[i].x, b.y - f.frames[n].balls[i].y) > 1.9) bad.push([p.balls[i].id, n / FPS]); });
    });
    expect(spans(bad)).toEqual([]);
  });
});
describe('Kurzschrift und Haifischbecken', () => {
  it('Tippfehler fallen auf', () => { ['>12', 'renn:3', 'laufen', 'pass:a,b'].forEach((t) => expect(() => commands(t)).toThrow()); });
  it('nie mehr als 3 Fische auf einer Insel, am Ende genau ein Hai', () => {
    const p = playFor('h-haifischbecken')!, last = film(p).frames.at(-1)!;
    p.objects.forEach((m: any) => expect(last.kids.filter((k) => Math.abs(k.x - m.x) <= m.w / 2 && Math.abs(k.y - m.y) <= m.h / 2).length).toBeLessThanOrEqual(3));
    expect(last.kids.filter((k) => k.bib).length).toBe(1);
  });
});
it('jede Übung mit Skizze hat einen 3D-Ablauf', () => { expect(EXERCISES.filter((e) => e.sketch && !playFor(e.id)).map((e) => e.id)).toEqual([]); });
