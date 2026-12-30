import { describe, it, expect } from 'vitest';
import { DRILLS, drillsFor, stepFrame, type Pose } from '../../app/src/content/drills';
import { DRILL_AREAS } from '../../app/src/content';
import { cam, drawPose, poseAt, proj, VIEWBOX } from '../../app/src/features/drills/figure';

const nums = (p: Pose) => [p.hip, p.chest, p.R, p.L, p.hR, p.hL, p.ball || []].flat();
describe('Einzelübungen', () => {
  it('12 für Ballgefühl, 9 für Koordination, jede Stufe hat mindestens zwei, IDs eindeutig', () => {
    expect(DRILLS.filter((d) => d.area === 'ballgefuehl').length).toBe(12);
    expect(DRILLS.filter((d) => d.area === 'koordination').length).toBe(9);
    DRILL_AREAS.forEach((a) => [1, 2, 3].forEach((s) => expect(drillsFor(a.key, s as 1).length).toBeGreaterThanOrEqual(2)));
    expect(new Set(DRILLS.map((d) => d.id)).size).toBe(DRILLS.length);
  });
  for (const d of DRILLS) describe(d.name, () => {
    it('hat drei Schritte, die alle in der Animation vorkommen', () => {
      expect(d.steps.every((s) => s.length > 5 && s.length < 70)).toBe(true);
      [0, 1, 2].forEach((s) => expect(d.frames[stepFrame(d, s)].step).toBe(s));
    });
    it('bleibt im Bild und läuft ohne Sprung', () => {
      const [x, y, w, h] = VIEWBOX[d.view], k = cam(d.view), total = d.frames.reduce((a, f) => a + f.ms, 0);
      let prev: number[] | null = null;
      for (let t = 0; t <= total + 20; t += 20) {
        const p = poseAt(d.frames, t).pose, n = nums(p);
        expect(n.every(Number.isFinite)).toBe(true);
        if (prev) n.forEach((v, i) => expect(Math.abs(v - prev![i])).toBeLessThan(9));
        prev = n;
        if (p.ball) { const [bx, by] = proj(k, p.ball); expect(bx - 9.5 >= x && bx + 9.5 <= x + w && by - 9.5 >= y && by + 9.5 <= y + h, `Ball bei ${t} ms`).toBe(true); }
        for (const f of [p.R, p.L]) { const [fx, fy] = proj(k, [f[0], f[1] + 13, f[2]]); expect(fx - 5 >= x && fx + 5 <= x + w && fy + 5 <= y + h, `Fuß bei ${t} ms`).toBe(true); }
      }
      expect(drawPose(d.frames[0].pose, d.view).body.length).toBeGreaterThan(5);
    });
    it('Berührung passt zum Fuß', () => {
      d.frames.filter((f) => f.touch).forEach((f) => {
        const b = f.pose.ball!, ft = f.touch!.endsWith('R') ? f.pose.R : f.pose.L;
        if (f.touch!.startsWith('sohle')) { expect(Math.abs(ft[0] - b[0])).toBeLessThan(3); expect(ft[2]).toBeGreaterThan(20); }
        else { expect(Math.abs(ft[0] - b[0])).toBeGreaterThan(10); expect(Math.abs(ft[0] - b[0])).toBeLessThan(17); expect(ft[2]).toBeLessThan(12); }
      });
    });
  });
});
