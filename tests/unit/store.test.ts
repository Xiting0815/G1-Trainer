import 'fake-indexeddb/auto';
import { describe, it, expect, beforeEach } from 'vitest';
import { IDBFactory } from 'fake-indexeddb';
import { fakeStorage, PNG } from './helpers';
import v1 from '../fixtures/v1-state.json';
import { init, state, update, saveError, loadProblem } from '../../app/src/state/store';
import { getPhoto, photosAvailable, resetPhotoCache } from '../../app/src/state/photos';

beforeEach(() => { (globalThis as any).indexedDB = new IDBFactory(); resetPhotoCache(); });

describe('Speicher v2', () => {
  it('init migriert v1 einmalig und lässt v1-Schlüssel byte-gleich', async () => {
    const { mem } = fakeStorage();
    const raw = JSON.stringify(v1);
    mem['g1trainer.v1'] = raw;
    await init();
    expect(state.value.kids).toHaveLength(3);
    expect(mem['g1trainer.v1']).toBe(raw);
    expect(JSON.parse(mem['g1trainer.v2']).version).toBe(3);
    expect(mem['g1trainer.v2.bak']).toBeTruthy();
  });
  it('init kopiert Fotos nach IndexedDB, v1.photos unverändert', async () => {
    const { mem } = fakeStorage();
    mem['g1trainer.v1'] = JSON.stringify(v1);
    const ph = JSON.stringify({ k1: PNG, k9: 'javascript:alert(1)' });
    mem['g1trainer.v1.photos'] = ph;
    await init();
    expect(await getPhoto('k1')).toBe(PNG);
    expect(await getPhoto('k9')).toBeNull();
    expect(mem['g1trainer.v1.photos']).toBe(ph);
  });
  it('zweites init liest v2 und migriert nicht erneut', async () => {
    const { mem } = fakeStorage();
    mem['g1trainer.v1'] = JSON.stringify(v1);
    await init();
    update((s) => { s.kids[0].name = 'Geändert'; });
    await init();
    expect(state.value.kids[0].name).toBe('Geändert');
    expect(JSON.parse(mem['g1trainer.v1']).kids[0].name).toBe('Mia Test');
  });
  it('init ohne IndexedDB startet, photosAvailable=false, state gespeichert', async () => {
    const { mem } = fakeStorage();
    mem['g1trainer.v1'] = JSON.stringify(v1);
    mem['g1trainer.v1.photos'] = JSON.stringify({ k1: PNG });
    (globalThis as any).indexedDB = undefined;
    await init();
    expect(photosAvailable.value).toBe(false);
    expect(state.value.kids).toHaveLength(3);
    expect(mem['g1trainer.v2']).toBeTruthy();
    expect(await getPhoto('k1')).toBeNull();
  });
  it('update meldet saveError, wenn localStorage.setItem wirft', async () => {
    const f = fakeStorage();
    await init();
    f.opts.failKey = (k) => k === 'g1trainer.v2';
    const ok = update((s) => { s.settings.sound = false; });
    expect(ok).toBe(false);
    expect(saveError.value).toBeTruthy();
    expect(state.value.settings.sound).toBe(false);
  });
  it('unlesbares v2 wird nach .corrupt gesichert', async () => {
    const { mem } = fakeStorage();
    mem['g1trainer.v2'] = '{kaputt';
    await init();
    expect(Object.keys(mem).some((k) => k.startsWith('g1trainer.v2.corrupt.') && mem[k] === '{kaputt')).toBe(true);
    expect(loadProblem.value).toBeTruthy();
    expect(state.value.kids).toEqual([]);
  });
});

describe('Fotos: späte Übernahme und hängende Datenbank', () => {
  it('Fotos der alten App werden nachgeholt, wenn IndexedDB bei der Übernahme fehlte', async () => {
    const { mem } = fakeStorage();
    mem['g1trainer.v1'] = JSON.stringify(v1);
    mem['g1trainer.v1.photos'] = JSON.stringify({ k1: PNG });
    (globalThis as any).indexedDB = undefined; resetPhotoCache();
    await init();
    expect(photosAvailable.value).toBe(false);
    (globalThis as any).indexedDB = new IDBFactory(); resetPhotoCache();
    await init();
    expect(await getPhoto('k1')).toBe(PNG);
    expect(JSON.parse(mem['g1trainer.v2']).settings.photosV1Done).toBe(true);
  });
  it('hängt das Öffnen von IndexedDB, startet die App trotzdem (ohne Fotos)', async () => {
    fakeStorage();
    (globalThis as any).indexedDB = { open: () => ({}) }; resetPhotoCache();
    const t = Date.now();
    await init();
    expect(Date.now() - t).toBeLessThan(3000);
    expect(photosAvailable.value).toBe(false);
  });
});
