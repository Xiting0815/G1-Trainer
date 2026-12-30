import 'fake-indexeddb/auto';
import { describe, it, expect, beforeEach } from 'vitest';
import { IDBFactory } from 'fake-indexeddb';
import { fakeStorage, PNG } from './helpers';
import v1 from '../fixtures/v1-state.json';
import { init, state, update } from '../../app/src/state/store';
import { getPhoto, photosAvailable, setPhoto, resetPhotoCache } from '../../app/src/state/photos';
import { exportFull, exportKids, importFile, markExported, requireBackup, resetAll, restoreBackup } from '../../app/src/state/backup';
import { listBoardsRaw, replaceBoards, resetBoardStore } from '../../app/src/state/boards';

beforeEach(() => { (globalThis as any).indexedDB = new IDBFactory(); resetPhotoCache(); });
const kidsFile = (kids: any[]) => JSON.stringify({ type: 'g1-kinderliste', version: 2, kids });

describe('Sicherung und Import', () => {
  it('Kinderliste exportieren setzt den Sicherungs-Zeitpunkt nicht', async () => {
    fakeStorage(); await init();
    exportKids();
    expect(state.value.settings.lastExport).toBeNull();
  });
  it('Voll-Export setzt den Zeitpunkt erst über markExported()', async () => {
    fakeStorage(); await init();
    await exportFull();
    expect(state.value.settings.lastExport).toBeNull();
    markExported();
    expect(state.value.settings.lastExport).toBeTruthy();
  });
  it('Alles löschen entfernt Fotos und v2, v1 bleibt', async () => {
    const { mem } = fakeStorage();
    mem['g1trainer.v1'] = JSON.stringify(v1);
    await init();
    await setPhoto('k1', PNG);
    await resetAll();
    expect(state.value.kids).toEqual([]);
    expect(await getPhoto('k1')).toBeNull();
    expect(mem['g1trainer.v1']).toBeTruthy();
  });
  it('Import bricht ab, wenn die Sicherung nicht geschrieben werden kann', async () => {
    const f = fakeStorage(); await init();
    update((s) => { s.kids.push({ id: 'a', name: 'Alt', birthdate: '', year: 2020, ratings: null, note: '', active: true, eligible: true, history: [], notes: [], goal: null, goalObs: [] }); });
    f.opts.failKey = (k) => k === 'g1trainer.v2.bak';
    await expect(importFile(JSON.stringify({ type: 'g1-backup', version: 3, kids: [], sessions: [] }))).rejects.toThrow(/Sicherung/);
    expect(state.value.kids).toHaveLength(1);
  });
  it('Import meldet einen Fehler und behält den alten Stand, wenn Speichern scheitert', async () => {
    const f = fakeStorage(); await init();
    update((s) => { s.kids.push({ id: 'a', name: 'Alt', birthdate: '', year: 2020, ratings: null, note: '', active: true, eligible: true, history: [], notes: [], goal: null, goalObs: [] }); });
    f.opts.failKey = (k) => k === 'g1trainer.v2';
    await expect(importFile(JSON.stringify({ type: 'g1-backup', version: 3, kids: [], sessions: [] }))).rejects.toThrow(/Speichern/);
    await expect(importFile(kidsFile([{ name: 'Neu Kind', year: 2020 }]))).rejects.toThrow(/Speichern/);
    await expect(resetAll()).rejects.toThrow(/Speichern/);
    expect(state.value.kids.map((k) => k.name)).toEqual(['Alt']);
  });
  it('Wiederherstellen bei vollem Speicher: Stand und Sicherung bleiben erhalten', async () => {
    const f = fakeStorage(); await init();
    const add = (n: string) => update((s) => { s.kids = [{ id: 'a', name: n, birthdate: '', year: 2020, ratings: null, note: '', active: true, eligible: true, history: [], notes: [], goal: null, goalObs: [] }]; });
    add('Alt'); requireBackup(); add('Neu');
    f.opts.failKey = (k) => k === 'g1trainer.v2';
    expect(() => restoreBackup()).toThrow(/Speichern/);
    expect(state.value.kids[0].name).toBe('Neu'); expect(f.mem['g1trainer.v2.bak']).toContain('Alt');
    f.opts.failKey = undefined;
    restoreBackup();
    expect(state.value.kids[0].name).toBe('Alt'); expect(f.mem['g1trainer.v2.bak']).toContain('Neu');
  });
  it('Fotos und Vorlagen: Fehler beim Einspielen und Löschen werden gemeldet', async () => {
    fakeStorage(); await init();
    const file = JSON.stringify({ type: 'g1-backup', version: 3, kids: [], sessions: [], photos: { a1: PNG }, boards: [] });
    expect(await importFile(file)).toMatchObject({ kind: 'full', photosFailed: 0, boardsFailed: false });
    photosAvailable.value = false;
    expect(await importFile(file)).toMatchObject({ photosFailed: 1 });
    photosAvailable.value = true;
    const orig = IDBObjectStore.prototype.clear;
    IDBObjectStore.prototype.clear = () => { throw new Error('kaputt'); };
    try { await expect(resetAll()).rejects.toThrow(/Fotos/); } finally { IDBObjectStore.prototype.clear = orig; }
  });
  it('Vorlagen werden in einem Zug ersetzt, bei einem Fehler bleiben die alten', async () => {
    resetBoardStore();
    expect(await replaceBoards([{ id: 'alt' }])).toBe(true);
    expect(await replaceBoards([{ id: 'neu' }, { id: 'kaputt', f: () => 1 } as any])).toBe(false);
    expect(await listBoardsRaw()).toEqual([{ id: 'alt' }]);
    resetBoardStore();
  });
  it('Kinderliste-Import übernimmt die Passnummer und setzt inaktiv', async () => {
    fakeStorage(); await init();
    update((s) => { s.kids.push({ id: 'a', name: 'Mia Test', birthdate: '', year: 2020, ratings: null, note: '', active: true, eligible: true, history: [], notes: [], goal: null, goalObs: [] }); });
    const r = await importFile(kidsFile([{ name: 'Mia Test', year: 2020, passNr: '0800 0001', active: false, eligible: true }, { name: 'Neu Kind', year: 2020 }]));
    expect(r.kind).toBe('kids');
    expect(r.added).toBe(1);
    expect(r.updated).toBe(1);
    expect(r.noElig).toEqual(['Neu Kind']);
    const mia = state.value.kids.find((k) => k.name === 'Mia Test')!;
    expect(mia.passNr).toBe('08000001');
    expect(mia.active).toBe(false);
  });
  it('Kinderliste-Import überspringt G2-Kinder', async () => {
    fakeStorage(); await init();
    update((s) => { s.settings.g1Year = 2020; });
    const r = await importFile(kidsFile([{ name: 'Klein', year: 2021 }, { name: 'G2 Kind', team: 'G2', year: 2020 }]));
    expect(r.skipped).toBe(2);
    expect(state.value.kids).toHaveLength(0);
  });
  it('geteilte Kinderliste enthält keine Passnummern, Fotos oder Ziele', async () => {
    const { mem } = fakeStorage();
    mem['g1trainer.v1'] = JSON.stringify(v1);
    await init();
    await setPhoto('k1', PNG);
    update((s) => { s.kids[0].goal = { area: 'annahme', call: 'Sohle drauf!', since: '2026-12-01T00:00:00Z', status: 'offen' }; });
    const txt = exportKids();
    expect(txt).not.toContain('passNr');
    expect(txt).not.toContain('data:image');
    expect(txt).not.toContain('"goal"');
    expect(JSON.parse(txt).kids).toHaveLength(3);
  });
  it('Voll-Export enthält Fotos und lässt sich wieder importieren', async () => {
    fakeStorage();
    await init();
    update((s) => { s.kids.push({ id: 'a1', name: 'Foto Kind', birthdate: '', year: 2020, ratings: null, note: '', active: true, eligible: true, history: [], notes: [], goal: null, goalObs: [] }); });
    await setPhoto('a1', PNG);
    const txt = await exportFull();
    await resetAll();
    const r = await importFile(txt);
    expect(r.kind).toBe('full');
    expect(state.value.kids[0].name).toBe('Foto Kind');
    expect(await getPhoto('a1')).toBe(PNG);
  });
  it('altes v2-Backup der alten App wird übernommen, inkl. Fotos', async () => {
    fakeStorage(); await init();
    const old = { type: 'g1-backup', exportedAt: '2026-12-01T00:00:00Z', ...v1, photos: { k1: PNG } };
    const r = await importFile(JSON.stringify(old));
    expect(r.kind).toBe('full');
    expect(state.value.kids).toHaveLength(3);
    expect(state.value.planned[0].legacy).toBe(true);
    expect(await getPhoto('k1')).toBe(PNG);
  });
  it('präparierte Datei: Name bleibt Text', async () => {
    fakeStorage(); await init();
    await importFile('{"type":"g1-backup","kids":[{"name":"<script>alert(1)</script>"}],"sessions":[]}');
    expect(state.value.kids[0].name).toBe('<script>alert(1)</script>');
  });
  it('fremde Datei wird abgelehnt', async () => {
    fakeStorage(); await init();
    await expect(importFile('{"hallo":1}')).rejects.toThrow(/kein G1-Trainer/);
  });
});
