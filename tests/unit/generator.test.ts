import { describe, it, expect } from 'vitest';
import { generate, setupMinutes, funinoStep, swapStation, hasMaterial } from '../../app/src/logic/generator';
import { ACTIVE, byId, MAT_KEYS } from '../../app/src/content';
import { defaults } from '../../app/src/state/normalize';
import type { State } from '../../app/src/state/types';

const st = (): State => defaults();
const ids = (p: any) => [...(p.stations || []), p.funinoLearn, p.funinoPlay].filter(Boolean) as string[];

describe('Generator', () => {
  it('500 zufällige Pläne: kein fehlendes Material, keine retired, keine Dubletten', () => {
    for (let i = 0; i < 500; i++) {
      const material = MAT_KEYS.filter(() => Math.random() > 0.35);
      if (!material.includes('baelle')) material.push('baelle');
      const venue = Math.random() > 0.5 ? 'halle' : 'draussen';
      const mode = Math.random() > 0.5 ? 'solo' : 'team';
      const p = generate({ venue, attendees: [], focus: 'auto', state: st(), material, mode });
      const list = ids(p);
      expect(new Set(list).size).toBe(list.length);
      for (const id of list) {
        const ex = byId(id)!;
        expect(ex.retired, id).toBeFalsy();
        expect(hasMaterial(ex, new Set(material)), id + ' ' + material).toBe(true);
        expect(ex.venue).toContain(venue);
      }
    }
  });
  it("focus 'annahme' → Station hat tech 'annahme', solange Kandidaten da sind", () => {
    for (const venue of ['halle', 'draussen'] as const) for (let i = 0; i < 50; i++) {
      const p = generate({ venue, attendees: [], focus: 'annahme', state: st(), mode: 'solo' });
      const station = byId(p.stations![0])!;
      expect(station.tech, station.id).toContain('annahme');
      expect(p.focus).toBe('annahme');
    }
  });
  it('Halle allein, Standard-Material: Aufbau ≤ 5 min in ≥ 90 % von 200 Plänen', () => {
    let ok = 0;
    for (let i = 0; i < 200; i++) {
      const p = generate({ venue: 'halle', attendees: [], focus: 'auto', state: st(), mode: 'solo' });
      if (setupMinutes(p) <= 5) ok++;
    }
    expect(ok).toBeGreaterThanOrEqual(180);
  });
  it('Funino-Lernschritt folgt funinoStep(state)', () => {
    const s = st();
    expect(funinoStep(s)).toBe(1);
    const p1 = generate({ venue: 'halle', attendees: [], focus: 'auto', state: s, mode: 'solo' });
    s.sessions.push({ ...p1, date: '2026-12-01T10:00:00Z' }, { ...p1, id: 'b', date: '2026-12-02T10:00:00Z' });
    expect(funinoStep(s)).toBe(2);
    const counts: Record<number, number> = {};
    for (let i = 0; i < 40; i++) { const p = generate({ venue: 'halle', attendees: [], focus: 'auto', state: s, mode: 'solo' }); const f = byId(p.funinoLearn)!.funino!; counts[f.step] = (counts[f.step] || 0) + 1; expect(p.funinoStep).toBe(2); }
    expect(counts[2] || 0).toBeGreaterThan(20);
  });
  it('Block-Typen: wie in der alten App, dazu Einzeltraining nach der Begrüßung', () => {
    const t = (venue: 'halle' | 'draussen', mode: 'solo' | 'team') => generate({ venue, attendees: [], focus: 'auto', state: st(), mode }).blocks.map((b) => b.type).join(',');
    expect(t('halle', 'solo')).toBe('ritual,ritual,einzel,single,pause,funino-learn,funino-play,ritual');
    expect(t('draussen', 'solo')).toBe('ritual,ritual,einzel,single,pause,funino-learn,pause,funino-play,pause,funino-play,ritual');
    expect(t('halle', 'team')).toBe('ritual,ritual,einzel,station,station,pause,station,final,ritual');
    expect(generate({ venue: 'draussen', attendees: [], focus: 'auto', state: st(), mode: 'solo' }).minutes).toBe(90);
  });
  it("alte Plan-focus 'koordination' wird weiter verstanden", () => {
    const p = generate({ venue: 'halle', attendees: [], focus: 'koordination', state: st(), mode: 'solo' });
    expect(p.focus).toBe('koordination');
    expect(p.autoFocus).toBe(false);
    const s = st();
    const again = swapStation(p, 0, s);
    expect(again).toBeTruthy();
  });
  it('team-Modus: Station 3 ist ein Funino-Lernschritt', () => {
    const p = generate({ venue: 'halle', attendees: [], focus: 'auto', state: st(), mode: 'team' });
    expect(p.stations).toHaveLength(3);
    expect(byId(p.stations![2])!.funino).toBeTruthy();
    expect(p.funinoLearn).toBeNull();
  });
  it('ACTIVE wird nicht verändert', () => { expect(ACTIVE.length).toBeGreaterThanOrEqual(65); });
});
