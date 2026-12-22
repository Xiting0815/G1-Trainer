import { describe, it, expect } from 'vitest';
import { EXERCISES, ACTIVE, MATERIAL, TECH, byId } from '../../app/src/content';
import { CHANT_START, CHANT_END } from '../../app/src/content/rituals';
import { validateSketch } from '../../app/src/content/sketch';

const MAT = new Set(MATERIAL.map((m) => m.key));
const TK = new Set(TECH.map((t) => t.key));

describe('Übungsinhalte', () => {
  it('ids sind eindeutig', () => {
    expect(new Set(EXERCISES.map((e) => e.id)).size).toBe(EXERCISES.length);
  });
  it('jede aktive Übung hat tech.length >= 1 und setupMin zwischen 0 und 15', () => {
    for (const e of ACTIVE) {
      expect(e.tech.length, e.id).toBeGreaterThanOrEqual(1);
      e.tech.forEach((t) => expect(TK.has(t), e.id + ' ' + t).toBe(true));
      expect(e.setupMin, e.id).toBeGreaterThanOrEqual(0);
      expect(e.setupMin, e.id).toBeLessThanOrEqual(15);
    }
  });
  it('material nur aus MATERIAL-Keys', () => {
    for (const e of EXERCISES) e.material.forEach((m) => expect(MAT.has(m), e.id + ' ' + m).toBe(true));
  });
  it('retired-Übungen sind nicht in ACTIVE', () => {
    expect(ACTIVE.some((e) => e.retired)).toBe(false);
    expect(EXERCISES.some((e) => e.retired)).toBe(true);
  });
  it("spread-Übungen haben tech enthält 'ueberblick'", () => {
    for (const e of ACTIVE.filter((x) => x.spread)) expect(e.tech, e.id).toContain('ueberblick');
  });
  it('ACTIVE.length >= 65', () => {
    expect(ACTIVE.length).toBeGreaterThanOrEqual(65);
    expect(byId('h-ballzauberer')?.name).toBe('Ballzauberer');
  });
  it('Rufe wörtlich', () => {
    expect(CHANT_START).toBe('Alle zusammen:\nEins, zwei, drei –\nHochstadt ist dabei!');
    expect(CHANT_END).toBe('Alle zusammen:\n1, 2, 3, 4 – Lila, Weiß, das sind wir!\n5, 6, 7, 8 – jetzt wird aber Schluss gemacht!\n9, 10 – auf Wiedersehen!');
  });

  const T = ACTIVE.filter((e) => e.id.startsWith('t-'));
  it('24 Übungen mit Präfix t-, je Bereich 6', () => {
    expect(T.length).toBe(24);
    for (const k of TK) expect(T.filter((e) => e.tech[0] === k).length, k).toBe(6);
  });
  it('jede t-Übung hat gültigen sketch, source, calls und Texte', () => {
    for (const e of T) {
      expect(validateSketch(e.sketch), e.id).toEqual([]);
      expect(e.source, e.id).toMatch(/^https:\/\//);
      expect(e.calls?.length, e.id).toBeGreaterThanOrEqual(2);
      expect(e.steps.length, e.id).toBeGreaterThanOrEqual(3);
      expect(e.steps.length, e.id).toBeLessThanOrEqual(4);
      expect(e.tips.length, e.id).toBeGreaterThanOrEqual(2);
      for (const f of ['story', 'setup', 'easier', 'harder', 'short'] as const) expect(((e as any)[f] || '').length, e.id + ' ' + f).toBeGreaterThan(10);
    }
  });
  it('kein Anstellen: players[1] >= 8 oder funino gesetzt', () => {
    for (const e of T) expect(e.players[1] >= 8 || !!e.funino, e.id).toBe(true);
  });
});

describe('Skizzen-Pakete', () => {
  const PAKET1 = ['f-funino-3gegen3', 'f-funino-festival', 'f-vier-garagen', 'h-schatzraeuber', 'f-offenes-tor', 'f-funino-joker', 'x-trick-des-tages', 'h-trollbruecke',
    'h-tore-express', 'v-leuchttuerme', 'd-huetchen-kegeln', 'h-ritterduell', 'x-eltern-tunnel', 'x-rollender-riese', 'h-champions-league'];
  it('Paket 1: diese 15 IDs haben gültige sketch', () => {
    for (const id of PAKET1) {
      const e = EXERCISES.find((x) => x.id === id);
      expect(e?.sketch, id).toBeTruthy();
      expect(validateSketch(e!.sketch), id).toEqual([]);
    }
  });
  const PAKET2 = ['h-riese-rumpelbumm', 'v-bienenstock', 'h-flipper-bande', 'h-koenig-der-halle', 'x-linien-duell', 'x-baerenjagd', 'f-zwei-gegen-zwei',
    'd-slalom-schuss', 'd-farben-tor', 'd-fussball-golf', 'd-wm-turnier', 'd-wettlauf-duell', 'd-dribbeltore-3gegen3', 'd-linienfussball', 'd-torschuss-kanone'];
  it('Paket 2: diese 15 IDs haben gültige sketch', () => {
    for (const id of PAKET2) {
      const e = EXERCISES.find((x) => x.id === id);
      expect(e?.sketch, id).toBeTruthy();
      expect(validateSketch(e!.sketch), id).toEqual([]);
    }
  });
  const PAKET3 = ['v-zimmer-aufraeumen-draussen', 'x-ball-zoo', 'd-ampel-dribbling', 'd-tunnel-fangen', 'd-autofahrt-stadt', 'd-huetchentore-sammeln', 'd-baelle-klauer', 'd-eichhoernchen',
    'd-2gegen2-minitore', 'x-abenteuerspielplatz', 'x-ball-massage', 'f-zauberzone', 'f-eindribbeln', 'f-tor-wechsel-neustart', 'h-ballzauberer'];
  it('Paket 3: diese 15 IDs haben gültige sketch', () => {
    for (const id of PAKET3) {
      const e = EXERCISES.find((x) => x.id === id);
      expect(e?.sketch, id).toBeTruthy();
      expect(validateSketch(e!.sketch), id).toEqual([]);
    }
  });
  it('Paket 4: jede aktive Übung hat eine gültige sketch', () => {
    const ohne = ACTIVE.filter((e) => !e.sketch).map((e) => e.id);
    expect(ohne).toEqual([]);
    for (const e of ACTIVE) expect(validateSketch(e.sketch), e.id).toEqual([]);
  });
});
