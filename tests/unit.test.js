/* Unit-Tests für js/store.js (Node, ohne Browser). Aufruf: node tests/unit.test.js */
const path = require('path');
const { test, assert, eq, summary } = require('./harness');
const ROOT = path.join(__dirname, '..');

// Frische Store-Instanz mit eigenem Fake-localStorage
function freshStore(opts = {}) {
  const mem = {};
  global.localStorage = {
    getItem: (k) => (k in mem ? mem[k] : null),
    setItem: (k, v) => { if (opts.failKey && opts.failKey(k)) throw new Error('QuotaExceededError'); mem[k] = String(v); },
    removeItem: (k) => { delete mem[k]; },
  };
  global.window = {};
  const p = require.resolve(path.join(ROOT, 'js/store.js'));
  delete require.cache[p];
  require(p);
  const Store = global.window.Store;
  Store.load();
  return { Store, mem, opts };
}
const EVIL = '<img src=x onerror=window.__x=1>';
const backupWith = (plan) => JSON.stringify({ type: 'g1-backup', settings: {}, kids: [], sessions: [], planned: [plan], favorites: [] });
const plan = (extra) => Object.assign({ id: 'p1', day: '2026-12-09', venue: 'halle', mode: 'solo', blocks: [{ type: 'funino-play', label: 'Funino 3:3 spielen', minutes: 19 }] }, extra);

(async () => {
  console.log('store.js');

  // Fängt: normBlock übernimmt HTML aus importierten Block-Labels (XSS über Sicherungsdatei)
  await test('Import entfernt HTML aus Block-Labels', () => {
    const { Store } = freshStore();
    Store.importJSON(backupWith(plan({ blocks: [{ type: 'funino-play', label: 'Funino ' + EVIL, minutes: 19 }] })));
    const label = Store.state.planned[0].blocks[0].label;
    assert(!/[<>]/.test(label), 'Label enthält noch HTML: ' + label);
  });

  // Fängt: groupOverride mit weniger als 3 Gruppen lässt die Plan-Ansicht abstürzen
  await test('Import normalisiert unvollständige Gruppen (groupOverride: [])', () => {
    const { Store } = freshStore();
    Store.importJSON(backupWith(plan({ groupOverride: [] })));
    const go = Store.state.planned[0].groupOverride;
    assert(go === null || (Array.isArray(go) && go.length === 3), 'groupOverride ungültig: ' + JSON.stringify(go));
  });

  // Fängt: Kinderliste teilen zählt fälschlich als vollständige Sicherung
  await test('Kinderliste exportieren setzt den Sicherungs-Zeitpunkt nicht', () => {
    const { Store } = freshStore();
    Store.state.kids.push(Store.normKid({ id: 'k1', name: 'Mia Test', year: 2020 }));
    Store.exportKidsJSON();
    assert(!Store.state.settings.lastExport, 'lastExport wurde gesetzt: ' + Store.state.settings.lastExport);
  });

  // Fängt: Sicherungs-Zeitpunkt wird schon vor erfolgreichem Teilen/Download gesetzt
  await test('Voll-Export setzt den Zeitpunkt erst über markExported()', () => {
    const { Store } = freshStore();
    Store.exportJSON();
    assert(!Store.state.settings.lastExport, 'lastExport vor Erfolg gesetzt');
    assert(typeof Store.markExported === 'function', 'markExported fehlt');
    Store.markExported();
    assert(Store.state.settings.lastExport, 'markExported setzt nichts');
  });

  // Fängt: „Alles löschen“ lässt Kinderfotos auf dem Gerät
  await test('„Alles löschen“ entfernt auch die Fotos', () => {
    const { Store } = freshStore();
    Store.setPhoto('k1', 'data:image/jpeg;base64,AAAA');
    Store.reset();
    eq(Store.getPhoto('k1'), null, 'Foto noch vorhanden');
  });

  // Fängt: Import ersetzt Daten, obwohl die Sicherung davor nicht geschrieben werden konnte
  await test('Import bricht ab, wenn die Sicherung nicht geschrieben werden kann', () => {
    const { Store } = freshStore({ failKey: (k) => k.endsWith('.bak') });
    Store.state.kids.push(Store.normKid({ id: 'k1', name: 'Mia Test', year: 2020 }));
    let threw = false;
    try { Store.importJSON(JSON.stringify({ type: 'g1-backup', settings: {}, kids: [], sessions: [], planned: [], favorites: [] })); } catch (e) { threw = true; }
    assert(threw, 'Import lief ohne Sicherung durch');
    eq(Store.state.kids.length, 1, 'Daten wurden trotzdem ersetzt');
  });

  process.exit(summary() ? 1 : 0);
})();
