import { describe, it, expect } from 'vitest';
import { DRILLS, drillsFor } from '../../app/src/content/drills';
import { DRILL_AREAS } from '../../app/src/content';
import { MOTIONS } from '../../app/src/features/drills/motions';
import { add, ARM, BALL, bodyAt, feetGap, FOREARM, legPoints, len, motionMs, SHIN, shinGap, shoeGap, soleLow, stepMs, THIGH, trunk, type Body } from '../../app/src/features/drills/rig';

const nums = (b: Body) => [b.hip, b.R, b.L, b.ball || [], b.hR || [], b.hL || []].flat();
/** Schlechtester Wert über den ganzen Durchlauf, mit Zeitpunkt für die Fehlermeldung */
function worst(id: string, fn: (b: Body) => number): string | number {
  const m = MOTIONS[id], T = motionMs(m); let v = Infinity, at = 0;
  for (let t = 0; t < T; t += 15) { const x = fn(bodyAt(m, t).body); if (x < v) { v = x; at = t; } }
  return v < 0 ? `${v.toFixed(1)} bei ${at} ms, Bild ${m.keys.indexOf(bodyAt(m, at).key)}` : 'ok';
}
describe('Einzelübungen', () => {
  it('12 für Ballgefühl, 9 für Koordination, 6 für jeden weiteren Bereich, jede Stufe hat mindestens zwei, IDs eindeutig', () => {
    expect(DRILLS.filter((d) => d.area === 'ballgefuehl').length).toBe(12);
    expect(DRILLS.filter((d) => d.area === 'koordination').length).toBe(9);
    (['laufen', 'schuss', 'annahme', 'ueberblick', 'dribbling'] as const).forEach((a) => expect(DRILLS.filter((d) => d.area === a).length).toBe(6));
    DRILL_AREAS.forEach((a) => [1, 2, 3].forEach((s) => expect(drillsFor(a.key, s as 1).length).toBeGreaterThanOrEqual(2)));
    expect(new Set(DRILLS.map((d) => d.id)).size).toBe(DRILLS.length);
    expect(Object.keys(MOTIONS).sort()).toEqual(DRILLS.map((d) => d.id).sort());
  });
  for (const d of DRILLS) describe(d.name, () => {
    const m = MOTIONS[d.id], min = (fn: (b: Body) => number) => worst(d.id, fn);
    it('hat drei Schritte, die alle in der Animation vorkommen', () => {
      expect(d.steps.every((s) => s.length > 5 && s.length < 70)).toBe(true);
      [0, 1, 2].forEach((s) => expect(bodyAt(m, stepMs(m, s)).key.step).toBe(s));
      expect(m.keys.every((k) => !!k.ball === d.ball)).toBe(true);
    });
    it('läuft ohne Sprung', () => {
      let prev: Body | null = null; const T = motionMs(m);
      for (let t = 0; t <= (m.cut ? T - 10 : T + 10); t += 10) {
        const { body, travel } = bodyAt(m, t), n = nums({ ...body, hip: add(body.hip, [0, -travel, 0]), R: body.R.map((x, i) => (i === 1 ? x - travel : x)) as Body['R'], L: body.L.map((x, i) => (i === 1 ? x - travel : x)) as Body['L'], ball: body.ball && add(body.ball, [0, -travel, 0]) });
        expect(n.every(Number.isFinite)).toBe(true);
        if (prev) n.forEach((v, i) => { const d = Math.abs(v - (prev as unknown as number[])[i]); expect(m.spin && (i === 6 || i === 11) ? Math.min(d % 360, 360 - (d % 360)) : d, `Wert ${i} bei ${t} ms`).toBeLessThan(i >= 13 && i <= 15 ? 9 : 6.6); });
        prev = n as unknown as Body;
      }
    });
    it('Füße stehen auf dem Boden und stecken nicht ineinander', () => {
      expect(min((b) => Math.min(soleLow(b, 'R'), soleLow(b, 'L')) + 1.5)).toBe('ok');
      expect(min((b) => feetGap(b) + 0.3)).toBe('ok');
    });
    it('Schuh und Schienbein stecken nicht im Ball', () => {
      expect(min((b) => Math.min(shoeGap(b, 'R'), shoeGap(b, 'L')) + 1.6)).toBe('ok');
      expect(min((b) => Math.min(shinGap(b, 'R'), shinGap(b, 'L')) + 3.5)).toBe('ok');
    });
    it('Beine und Arme sind lang genug', () => {
      expect(min((b) => Math.min(...(['R', 'L'] as const).map((s) => { const p = legPoints(b, s); return THIGH + SHIN - len(add(p.ankle, p.hip, -1)); })))).toBe('ok');
      if (m.keys[0].hR) expect(min((b) => { const t = trunk(b); return ARM + FOREARM + 0.5 - Math.max(len(add(b.hR!, t.shoulder('R'), -1)), len(add(b.hL!, t.shoulder('L'), -1))); })).toBe('ok');
    });
    it('Berührung passt zum Fuß, der Ball bleibt über dem Boden', () => {
      m.keys.filter((k) => k.touch).forEach((k) => { expect(Math.abs(shoeGap(k, k.touch!.endsWith('R') ? 'R' : 'L')), `Bild ${m.keys.indexOf(k)}`).toBeLessThan(1.4); });
      expect(min((b) => (b.ball ? b.ball[2] - BALL + 0.01 : 1))).toBe('ok');
    });
  });
});
