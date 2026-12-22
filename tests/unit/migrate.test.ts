import { describe, it, expect } from 'vitest';
import { migrateFromV1 } from '../../app/src/state/migrate';
import { defaults } from '../../app/src/state/normalize';
import v1 from '../fixtures/v1-state.json';

const raw = () => JSON.parse(JSON.stringify(v1));

describe('migrateFromV1', () => {
  it('übernimmt alle Kinder mit history, notes, passNr, eligible, active', () => {
    const s = migrateFromV1(raw());
    expect(s.kids.map((k) => k.name)).toEqual(['Mia Test', 'Ben Beispiel', 'Ida Probe']);
    const mia = s.kids[0];
    expect(mia.id).toBe('k1');
    expect(mia.passNr).toBe('0800-0001');
    expect(mia.ratings).toEqual({ ballgefuehl: 4, koordination: 3, laufen: 5, sozial: 2 });
    expect(mia.history).toHaveLength(1);
    expect(mia.notes[0].text).toBe('Hat heute getroffen');
    expect(mia.birthdate).toBe('2020-03-04');
    expect(mia.goal).toBeNull();
    expect(mia.goalObs).toEqual([]);
    expect(s.kids[1].active).toBe(false);
    expect(s.kids[1].eligible).toBe(false);
    expect(s.kids[1].ratings).toBeNull(); // 3er-Platzhalter
    expect(s.kids[2].eligible).toBe(true);
  });
  it('übernimmt sessions, planned (legacy:true), favorites, chants, trainingDay, material, lastMode', () => {
    const s = migrateFromV1(raw());
    expect(s.sessions).toHaveLength(1);
    expect(s.sessions[0].focus).toBe('koordination');
    expect(s.sessions[0].rating).toBe(3);
    expect(s.planned).toHaveLength(1);
    expect(s.planned[0].legacy).toBe(true);
    expect(s.planned[0].stations).toEqual(['h-ballzauberer', 'h-kegelbahn', 'h-champions-league']);
    expect(s.favorites).toEqual(['h-ballzauberer', 'bad']);
    expect(s.settings.chantStart).toBe('Eigener Ruf');
    expect(s.settings.trainingDay).toBe(2);
    expect(s.settings.material).toEqual(['huetchen', 'baelle', 'minitore', 'leibchen']);
    expect(s.settings.lastMode).toBe('solo');
    expect(s.settings.sound).toBe(false);
    expect(s.settings.lastExport).toBe('2026-12-01T10:00:00.000Z');
    expect(s.settings.theme).toBe('auto');
    expect((s.settings as any).spreadFocus).toBeUndefined();
    expect(s.version).toBe(3);
  });
  it('übernimmt liveTimer unverändert', () => {
    const s = migrateFromV1(raw());
    expect(s.liveTimer).toEqual(v1.liveTimer);
  });
  it('Referenzen auf gelöschte Kinder in attendees/groupOverride bleiben stehen und stören nicht', () => {
    const s = migrateFromV1(raw());
    expect(s.sessions[0].attendees).toContain('geloescht');
    expect(s.planned[0].groupOverride).toEqual([['k1'], ['k3'], ['geloescht']]);
  });
  it('migrateFromV1(null) und Müll → defaults', () => {
    expect(migrateFromV1(null)).toEqual(defaults());
    expect(migrateFromV1('kaputt')).toEqual(defaults());
  });
});
