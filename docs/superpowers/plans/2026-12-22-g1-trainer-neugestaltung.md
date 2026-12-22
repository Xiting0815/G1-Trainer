# G1 Trainer Neugestaltung – Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Die bestehende Vanilla-JS-PWA wird als Preact/TypeScript-App mit neuem Design (Richtung C) neu gebaut, inklusive Datenübernahme, Technik-Schwerpunkten, Schritt-Skizzen, Förderung, Spieltag, Saisonplan, Challenges und Taktiktafel.

**Architecture:** Quellcode liegt in `app/` (Vite-Root), Build nach `dist/`. Fachlogik steckt in reinen TS-Modulen unter `app/src/logic/` und `app/src/state/` und wird mit Vitest getestet. Die Oberfläche (Preact + Signals) liegt in `app/src/features/*` und wird mit einem Playwright-Runner gegen den Build getestet. Beim Umschalten (Task 20) ersetzt der Build die alten Dateien im Repo-Wurzelverzeichnis. GitHub Pages bleibt auf „main / root“, an den Repo-Einstellungen ändert sich nichts.

**Tech Stack:** Node 22, Vite 8, Preact 10 (neueste 10.x) + @preact/preset-vite + @preact/signals, TypeScript 5 (strict), idb-keyval, @fontsource/archivo + @fontsource/inter (selbst gehostet, offline), Vitest 2 + fake-indexeddb, vorinstalliertes Playwright (`require('playwright')`, kein `playwright install`).

**Spec:** `docs/superpowers/specs/2026-12-22-g1-trainer-neugestaltung-design.md` (Recherchen: `docs/recherche/*.md`)

## Global Constraints

- Gleiche Adresse `https://xiting0815.github.io/G1-Trainer/`; der Build muss `index.html`, `sw.js`, `changelog.json`, `manifest.webmanifest`, `icons/` an denselben Pfaden liefern wie heute.
- Offline-first: Nach dem ersten Laden funktioniert alles ohne Netz, auch Schriften und Skizzen. Keine CDN-Ressourcen.
- Neuer Speicher-Schlüssel `g1trainer.v2` (localStorage). Fotos und Taktik-Vorlagen liegen in IndexedDB (idb-keyval, Store `g1trainer-v2`). `g1trainer.v1`, `g1trainer.v1.photos` und `g1trainer.v1.bak` werden **nie verändert oder gelöscht**.
- Keine Kindernamen, Geburtsdaten, Passnummern oder Fotos in Code, Tests, Fixtures oder Commits. Tests nutzen erfundene Namen („Kind A“, „Mia Test“).
- Fotos und Passnummern verlassen das Gerät nur in der Voll-Sicherung, nie in der geteilten Kinderliste.
- Farben Dunkel: Grund `#15171A`, Karte `#22262B`, Linie `#33383F`, Text `#F3F3F0`, gedämpft `#9DA3AA`, Akzent `#E9FF70` (Schrift darauf `#15171A`), Feld `#1F3A2A`. Hell: Grund `#FFFFFF`, Karte `#F2F3F1`, Linie `#DADCD8`, Text `#15171A`, gedämpft `#5C6168`, Akzent `#3D5A00` (Schrift darauf `#FFFFFF`), Feld `#DCEBDD`. Lila (`#4B1D8F`) nur im Wappen/Icon.
- Keine Verläufe, kein Glow, keine dekorativen Schatten. Emojis nur funktional und sparsam, sonst Icon-Set (`app/src/ui/icons.tsx`, 24px-Strich-Icons).
- Schriften: Archivo (Überschriften und Zahlen, 700–800) und Inter (Text 400–600). Fallback `system-ui`. Text ≥ 15px, Bedienelemente ≥ 44px, Timer-Zahl ≥ 96px.
- Theme-Einstellung `'auto' | 'dark' | 'light'`, Standard `'auto'`: folgt `prefers-color-scheme`. `data-theme` sitzt auf `<html>`.
- UI-Texte auf Deutsch, du-Form, Satzanfang groß. Rufe unverändert: Start „Eins, zwei, drei – Hochstadt ist dabei!“, Ende „1, 2, 3, 4 – Lila, Weiß, das sind wir! 5, 6, 7, 8 – jetzt wird aber Schluss gemacht! 9, 10 – auf Wiedersehen!“ (wörtlich aus `js/generator.js` RITUALS übernehmen).
- Navigation: Heute · Planen · Kinder · Spiele · Mehr (unten am Handy, links ab 900px Breite).
- App-Version `17`. Der `changelog.json`-Eintrag v17 nutzt das Format `{version, date, items[]}`.
- Alle importierten und geladenen Daten laufen durch die Normalisierung. Labels werden von `<>"'\`&` befreit, IDs auf `[A-Za-z0-9_-]{1,64}` begrenzt.
- Entwicklung auf `claude/practical-einstein-cp93xk`. `main` wird erst in Task 20 angefasst (Entscheidung „alles auf einmal“).

## Review Focus

1. **Installierte alte App mit altem Service Worker:** Das Update-Banner der alten App (v16) muss die neue App finden, ihre Neuigkeiten zeigen und nach „Aktivieren“ die neue Oberfläche mit übernommenen Daten laden. → Test in Task 19.
2. **IndexedDB fehlt oder ist voll** (iOS privat, Speicher voll): Die App startet trotzdem, Kinder zeigen Initialen statt Fotos, der Zustand wird gespeichert und eine sichtbare Meldung erscheint. → Tests in Task 4 und Task 6.
3. **Neuladen oder Sperrbildschirm mitten im Training oder in einer Spieltag-Runde:** Die Zeit läuft nach der Wanduhr weiter, Spielminuten werden nicht doppelt gezählt und keine Runde geht verloren. → Tests in Task 7 und Task 14.
4. **Kind wird inaktiv oder gelöscht,** während Plan, Mannschaft, Taktik-Vorlage, Förderziel oder Challenge darauf zeigen: kein Absturz, das Kind wird ausgelassen bzw. als „entfernt“ gezeigt. → Tests in Task 3, 13 und 17.
5. **Alte Sicherungsdatei (`g1-backup` v2, `g1-kinderliste`) oder präparierte Datei importieren:** Sie wird normalisiert, nichts wird als HTML ausgeführt, und ohne Sicherung gibt es keinen Import. → Tests in Task 4.

---

## Dateistruktur

```
package.json, package-lock.json, tsconfig.json, vite.config.ts   (Repo-Wurzel)
app/index.html                      Einstieg (Vite-Root = app/)
app/public/                         manifest.webmanifest, icons/ (aus Wurzel kopiert), changelog.json
app/src/main.tsx, app.tsx           Start, Shell, Hash-Router
app/src/ui/                         theme.css, tokens.css, icons.tsx, components.tsx (Button, Card, Chip, Sheet, Stepper, Toggle, Segmented, Empty)
app/src/state/                      types.ts, normalize.ts, migrate.ts, store.ts, photos.ts, boards.ts, backup.ts
app/src/content/                    exercises.json, tech-overrides.json, index.ts, calls.ts, challenges.ts, holidays.ts, rituals.ts, dfb-info.ts
app/src/logic/                      generator.ts, rating.ts, match.ts, season.ts, challenge.ts, ics.ts, share.ts, sound.ts, keepawake.ts, time.ts
app/src/features/                   today/, plan/, timer/, exercises/ (ExerciseCard, SketchView, LegacyAnimation), kids/, match/, season/, challenges/, board/, more/
app/src/legacy/animator.js          unverändert aus js/animator.js (ES-Modul-Export ergänzt)
app/sw/sw.js                        Service-Worker-Vorlage (Platzhalter __VERSION__, __ASSETS__)
scripts/convert-content.mjs         data/*.js → app/src/content/exercises.json (einmalig + bei Bedarf)
scripts/build-sw.mjs                Vite-Plugin-Hilfe: schreibt dist/sw.js mit Asset-Liste
scripts/release.mjs                 Task 20: alte Wurzel-Dateien ersetzen durch dist/
tests/unit/*.test.ts                Vitest
tests/e2e/run.mjs, tests/e2e/*.mjs  Playwright-Runner (Muster von tests/harness.js), Server auf 8199 über dist/
```

Die alten Dateien (`js/`, `data/`, `styles.css`, `index.html`, `sw.js`, `tests/*.js`) bleiben bis Task 20 unverändert, damit die alte App online lauffähig bleibt.

---

## Phase A – Fundament

### Task 1: Projektgerüst, Design-Tokens, Shell mit Navigation

**Files:**
- Create: `package.json`, `tsconfig.json`, `vite.config.ts`, `app/index.html`, `app/src/main.tsx`, `app/src/app.tsx`, `app/src/ui/tokens.css`, `app/src/ui/theme.css`, `app/src/ui/icons.tsx`, `app/src/ui/components.tsx`, `tests/e2e/run.mjs`, `tests/e2e/shell.mjs`
- Modify: `.gitignore` (`node_modules/`, `dist/`)

**Interfaces:**
- Produces: `route` (Signal `{tab: 'heute'|'planen'|'kinder'|'spiele'|'mehr', path: string[]}`) aus `app.tsx`, `navigate(hash: string): void`. Komponenten `Button({variant:'primary'|'secondary'|'ghost', size?:'l'|'m'})`, `Card`, `Chip({active?})`, `Sheet({open,onClose,title})`, `Segmented<T>({options:{value:T,label}[], value, onChange})`, `Toggle`, `Stepper`, `Empty({icon,title,text?})`, `Icon({name})`.
- Produces: `applyTheme(pref:'auto'|'dark'|'light'): void` (setzt `data-theme` und `<meta name=theme-color>`).
- Produces (Test-Runner): `tests/e2e/run.mjs` startet einen statischen Server über `dist/` auf 8199, lädt alle `tests/e2e/*.mjs` (Export `default async (ctx) => void`, `ctx = {browser, base, test, assert, eq}`) und endet mit Exit-Code ≠ 0 bei Fehlern.

- [ ] **Step 1:** `npm init`; Abhängigkeiten installieren (preact@10, @preact/signals, idb-keyval, @fontsource/archivo, @fontsource/inter; dev: vite@8, @preact/preset-vite, typescript, vitest, fake-indexeddb). Scripts: `dev`, `build` (`tsc --noEmit && vite build`), `test:unit` (`vitest run`), `test:e2e` (`npm run build && node tests/e2e/run.mjs`), `test` (beides). `vite.config.ts`: `root: 'app'`, `base: './'`, `build.outDir: '../dist'`, `emptyOutDir: true`.
- [ ] **Step 2: Failing e2e** `tests/e2e/shell.mjs`:
  - Test „Navigation hat fünf Bereiche“: Es gibt 5 Elemente `nav [data-tab]` mit den Texten Heute, Planen, Kinder, Spiele, Mehr. Ein Klick auf „Kinder“ setzt `location.hash` auf `#/kinder`.
  - Test „Dunkles Thema bei dunkler Systemeinstellung“: Context mit `colorScheme:'dark'` → `getComputedStyle(body).backgroundColor === 'rgb(21, 23, 26)'`. Mit `colorScheme:'light'` → `'rgb(255, 255, 255)'`.
  - Test „Kein seitliches Scrollen bei 360px“: `scrollWidth <= 360`.
- [ ] **Step 3:** `npm run test:e2e` → FAIL (kein Build).
- [ ] **Step 4:** Shell bauen:
  - Hash-Router, Bottom-Nav bzw. Side-Nav ab 900px.
  - Tokens als CSS-Variablen (Werte aus Global Constraints), Schriften über @fontsource importiert.
  - Leere Seiten je Tab mit `Empty`.
- [ ] **Step 5:** `npm run test:e2e` → PASS.
- [ ] **Step 6:** Commit „Gerüst: Vite, Preact, Design-Tokens, Navigation“.

### Task 2: Inhalte übernehmen und erweitern (Technik-Bereich, Aufbauzeit)

**Files:**
- Create: `scripts/convert-content.mjs`, `app/src/content/exercises.json`, `app/src/content/tech-overrides.json`, `app/src/content/index.ts`, `app/src/content/rituals.ts`, `app/src/content/dfb-info.ts`, `tests/unit/content.test.ts`

**Interfaces:**
- Produces in `app/src/content/index.ts`:
  ```ts
  export type TechArea = 'schuss'|'annahme'|'ueberblick'|'dribbling';
  export type Venue = 'halle'|'draussen';
  export interface Exercise { id; name; venue: Venue[]; phase: 'aufwaermen'|'hauptteil'|'abschluss'; focus: string[];
    tech: TechArea[]; setupMin: number; duration; players:[number,number]; level:1|2|3; material: MaterialKey[];
    story; setup; steps: string[]; tips: string[]; easier; harder; calls?: string[]; spread?: boolean;
    funino?: {step:1|2|3|4; type:'lernen'|'spiel'}; retired?: boolean; animation?: LegacyAnimation; sketch?: Sketch; source?: string }
  export const EXERCISES: Exercise[]; export const ACTIVE: Exercise[]; export function byId(id:string): Exercise|undefined;
  export const MATERIAL: {key: MaterialKey; label: string}[]; export const TECH: {key: TechArea; label: string; short: string}[];
  ```
  `TECH`-Labels: Schusstechnik/Schuss, Ballannahme/Annahme, Überblick/Überblick, Lauf mit dem Ball/Dribbling.
- `Sketch` ist in Task 9 definiert. Hier reicht das optionale Feld.

- [ ] **Step 1: Failing test** `tests/unit/content.test.ts`:
  - `ids sind eindeutig`
  - `jede aktive Übung hat tech.length >= 1 und setupMin zwischen 0 und 15`
  - `material nur aus MATERIAL-Keys`
  - `retired-Übungen sind nicht in ACTIVE`
  - `spread-Übungen haben tech enthält 'ueberblick'`
  - `ACTIVE.length >= 65`
  - `Rufe wörtlich`: `rituals.ts` CHANT_START/CHANT_END sind gleich den Strings aus `js/generator.js`.
- [ ] **Step 2:** `npx vitest run tests/unit/content.test.ts` → FAIL.
- [ ] **Step 3:** `scripts/convert-content.mjs` schreiben: Es lädt `data/*.js` in `node:vm` mit `window = {}` und liest `window.EXERCISES`. Ergänzt werden:
  - `tech`: zuerst aus `tech-overrides.json` (`{id: TechArea[]}`), sonst per Regel: `torschuss` → `schuss`, `spread` oder `funino.type==='spiel'` → `ueberblick`, Name/Story enthält „dribbel“ → `dribbling`, `focus` enthält `ballgefuehl` → `dribbling`, sonst `dribbling`.
  - `setupMin`: aus Override `{id: {setupMin}}`, sonst nach Material: nur Bälle 0, Hütchen ≤ 8 Stück laut Setup-Text 2, Minitore 3, Bänke/Kästen/Matten 4, Stangen 3; der höchste Wert zählt.
  Danach `tech-overrides.json` von Hand für alle Übungen prüfen, bei denen die Regel offensichtlich daneben liegt (Name lesen). Das ist eine Inhaltsentscheidung, keine Codeentscheidung.
  `rituals.ts`, `dfb-info.ts` und MATERIAL wörtlich aus `js/generator.js`, `js/dfb-info.js` und `js/store.js` übernehmen.
- [ ] **Step 4:** `node scripts/convert-content.mjs && npx vitest run tests/unit/content.test.ts` → PASS.
- [ ] **Step 5:** Commit „Übungen übernommen, Technik-Bereich und Aufbauzeit ergänzt“.

### Task 3: Datenmodell, Normalisierung, Migration von v1

**Files:**
- Create: `app/src/state/types.ts`, `app/src/state/normalize.ts`, `app/src/state/migrate.ts`, `tests/unit/normalize.test.ts`, `tests/unit/migrate.test.ts`, `tests/fixtures/v1-state.json` (erfundene Kinder, alle Felder von v1 belegt, inkl. `liveTimer`, `planned`, `draft`, `groupOverride`, Ratings ohne Datum), `tests/fixtures/v1-photos.json` (2 winzige data-URLs).

**Interfaces:**
- Produces `types.ts` (alle späteren Tasks nutzen diese Namen):
  ```ts
  type BaseArea='ballgefuehl'|'koordination'|'laufen'|'sozial'; type RatingArea=BaseArea|TechArea;
  type Ratings = Partial<Record<RatingArea, number|null>>;            // 1..5 oder null
  interface Goal { area: TechArea; call: string; since: string; status: 'offen'|'erreicht'; reachedAt?: string }
  interface GoalObs { date: string; planId: string; ok: boolean }
  interface Kid { id; name; birthdate: string; year: number|null; ratings: Ratings|null; note: string; active: boolean;
    eligible: boolean; passNr?: string; team?: 'G1'|'G2'; history: {date: string; ratings: Ratings}[];
    notes: {date: string; text: string}[]; goal: Goal|null; goalObs: GoalObs[]; createdAt?: string; updatedAt?: string }
  type Variant='leichter'|'normal'|'schwerer';
  interface Block { type: 'ritual'|'ex'|'station'|'pause'|'final'|'single'|'funino-learn'|'funino-play'; label; minutes;
    phase: string|null; key: string|null; round: number|null; exerciseId: string|null }
  interface Plan { id; day; date: string|null; venue: Venue; mode?: 'solo'|'team'; minutes: number|null; attendees: string[]|null;
    count: number|null; focus: RatingArea|null; autoFocus: boolean; level: 1|2|3; material?: MaterialKey[]; funinoStep: number|null;
    stations?: (string|null)[]; funinoLearn: string|null; funinoPlay: string|null; blocks: Block[]; setupDone: Record<string,boolean>;
    groupOverride: string[][]|null; variantOverride: Record<string, Record<string, Variant>>; rating: number; note: string; legacy?: boolean }
  interface LiveTimer { planId; idx; running; endsAt: number|null; remaining: number; rem: Record<string,number>; startedAt: number }
  interface Settings { club; team; material: MaterialKey[]; sound: boolean; trainingDay: number; g1Year?: number; chantStart?: string;
    chantEnd?: string; lastMode?: 'solo'|'team'; lastExport: string|null; theme: 'auto'|'dark'|'light' }
  interface State { version: 3; settings: Settings; kids: Kid[]; sessions: Plan[]; planned: Plan[]; favorites: string[];
    liveTimer: LiveTimer|null; matchdays: Matchday[]; liveMatch: LiveMatch|null; season: Season; attempts: Attempt[] }
  ```
  `Matchday`, `LiveMatch` → Task 13/14; `Season` → Task 15; `Attempt` → Task 16. In diesem Task werden sie als Typen angelegt und mit leeren Standardwerten normalisiert. Die Feldlisten stehen in den jeweiligen Tasks und werden dort in `normalize.ts` ergänzt.
- Produces `normalize.ts`: `normState(raw: unknown): State`, `normKid`, `normPlan`, `normBlock`, `defaults(): State`, Hilfsfunktionen `str`, `safeId`, `int`, `isDay`, `isoOrNull`, `cleanLabel`. Sie werden 1:1 aus `js/store.js` portiert und um die neuen Felder erweitert.
- Produces `migrate.ts`: `migrateFromV1(v1: unknown): State`. Es übernimmt alle v1-Felder und setzt `goal:null`, `goalObs:[]`, `variantOverride:{}`, `theme:'auto'`, `matchdays:[]`, `liveMatch:null`, `attempts:[]`, `season: defaultSeason()`. Alte Plan-`focus` (BaseArea) bleiben erhalten. `settings.spreadFocus` entfällt; `planned` mit Blöcken bekommen `legacy: true`.

- [ ] **Step 1: Failing tests** `normalize.test.ts`: Die 10 Fälle aus `tests/unit.test.js` werden sinngemäß portiert, soweit sie die Normalisierung betreffen:
  - HTML in Block-Labels entfernt
  - `groupOverride: []` → `null`
  - passNr bereinigt (`'08 21-51x12'` → `'0821-5112'`)
  - unvollständige Ratings
  - 3er-Default ohne Datum → `null`
  Neu:
  - `normState({kids:[{name:'<img src=x onerror=alert(1)>'}]})`: Name bleibt Text, Länge ≤ 80.
  - unbekannte Rating-Keys werden verworfen, `ratings.schuss = 9` → 5.
  - `goal` mit unbekannter Area → `null`.
  - `theme: 'pink'` → `'auto'`.
- [ ] **Step 2: Failing tests** `migrate.test.ts`:
  - `übernimmt alle Kinder mit history, notes, passNr, eligible, active` (Feldvergleich gegen Fixture)
  - `übernimmt sessions, planned (legacy:true), favorites, chants, trainingDay, material, lastMode`
  - `übernimmt liveTimer unverändert`
  - `Kind-Referenzen auf gelöschte Kinder in attendees/groupOverride bleiben stehen und stören nicht` (normState akzeptiert sie)
  - `migrateFromV1(null)` → `defaults()`
  - `migrateFromV1('kaputt')` → `defaults()`
- [ ] **Step 3:** `npx vitest run tests/unit/normalize.test.ts tests/unit/migrate.test.ts` → FAIL.
- [ ] **Step 4:** Implementieren (Port aus `js/store.js` Zeilen 46–180 plus neue Felder).
- [ ] **Step 5:** Tests → PASS.
- [ ] **Step 6:** Commit „Datenmodell v3, Normalisierung und Migration von v1“.

### Task 4: Speicher, Fotos (IndexedDB), Sicherung, Export/Import

**Files:**
- Create: `app/src/state/store.ts`, `app/src/state/photos.ts`, `app/src/state/boards.ts`, `app/src/state/backup.ts`, `tests/unit/store.test.ts`, `tests/unit/backup.test.ts`

**Interfaces:**
- Consumes: `normState`, `migrateFromV1`, `defaults` (Task 3).
- Produces `store.ts`:
  - `state: Signal<State>`, `loadProblem: Signal<string|null>`, `saveError: Signal<string|null>`
  - `init(): Promise<void>`. Liest `g1trainer.v2`. Fehlt der Schlüssel, aber `g1trainer.v1` ist da, gilt: zuerst `g1trainer.v2.bak` mit dem migrierten Stand schreiben, dann migrieren und speichern, danach die Fotos aus `g1trainer.v1.photos` nach IndexedDB kopieren, ohne die Quelle zu ändern. Unlesbares v2 → Rohdaten nach `g1trainer.v2.corrupt.<ts>`.
  - `update(fn: (s: State) => void): boolean` (mutiert eine Kopie, normalisiert nicht, speichert, setzt Signal)
  - `uid(): string`
- Produces `photos.ts`: `getPhoto(id): Promise<string|null>`, `setPhoto(id, dataUrl|null): Promise<boolean>`, `allPhotos(): Promise<Record<string,string>>`, `photosAvailable: Signal<boolean>`. Gilt die Regel `PHOTO_RE` aus v1 und ist die Länge < 400000.
- Produces `boards.ts`: `listBoards(): Promise<BoardMeta[]>`, `getBoard(id)`, `saveBoard(b: Board)`, `deleteBoard(id)`. Den Typ `Board` legt Task 17 fest; hier wird er mit `unknown`-Validierung über `normBoard` aus Task 17 genutzt, also Datei anlegen und in Task 17 füllen.
- Produces `backup.ts`:
  - `backup(): boolean`, `requireBackup(): void` (wirft mit der v1-Meldung)
  - `hasBackup()`, `backupInfo()`, `restoreBackup()`
  - `exportFull(): Promise<string>` (`type:'g1-backup', version:3`, inkl. `photos`)
  - `exportKids(): string` (`type:'g1-kinderliste', version:2`). Felder: name, birthdate, year, eligible, active, team, ratings, history, note. **Ohne** passNr, Fotos, goal.
  - `importFile(text: string): Promise<{kind:'full'|'kids'; added?:number; updated?:number; skipped?:number; noElig?: string[]}>`. Akzeptiert `g1-backup` v2 (über `migrateFromV1`) und v3 sowie `g1-kinderliste` (Merge-Logik `mergeKids` aus v1 portiert, inklusive G2-Ausschluss).
  - `markExported()`, `resetAll(): Promise<void>` (Sicherung zuerst, löscht v2-State, Fotos und Boards; v1 bleibt).

- [ ] **Step 1: Failing tests** `store.test.ts` (fake localStorage wie in `tests/unit.test.js`, `fake-indexeddb/auto`):
  - `init migriert v1 einmalig und lässt v1-Schlüssel byte-gleich`
  - `init kopiert Fotos nach IndexedDB, v1.photos unverändert`
  - `zweites init liest v2, migriert nicht erneut`: Änderung in v2 bleibt, v1 bleibt unverändert.
  - `init ohne IndexedDB (indexedDB=undefined) startet, photosAvailable=false, state gespeichert`
  - `update meldet saveError, wenn localStorage.setItem wirft`
  - `unlesbares v2 wird nach .corrupt gesichert`
- [ ] **Step 2: Failing tests** `backup.test.ts`: Die Export/Import-Fälle aus `tests/unit.test.js` werden portiert:
  - Kinderliste setzt lastExport nicht
  - Voll-Export erst über markExported
  - Reset löscht Fotos
  - Import ohne Sicherung bricht ab
  - passNr-Import
  - geteilte Liste ohne passNr
  - Import setzt inaktiv
  Neu:
  - `importFile(altes v2-Backup)` übernimmt Kinder und Fotos
  - `importFile('{"type":"g1-backup","kids":[{"name":"<script>"}]}')` → Name als Text
  - `exportKids()` enthält weder `"passNr"` noch `"data:image"` noch `"goal"`
- [ ] **Step 3:** `npx vitest run tests/unit/store.test.ts tests/unit/backup.test.ts` → FAIL.
- [ ] **Step 4:** Implementieren.
- [ ] **Step 5:** Tests → PASS.
- [ ] **Step 6:** Commit „Speicher v2 mit Migration, Fotos in IndexedDB, Sicherung und Import“.

## Phase B – Training

### Task 5: Generator mit Technik-Schwerpunkt und Hallen-Aufbauzeit

**Files:**
- Create: `app/src/logic/generator.ts`, `tests/unit/generator.test.ts`

**Interfaces:**
- Consumes: `ACTIVE`, `byId`, `Exercise` (Task 2), `State`, `Plan` (Task 3).
- Produces (portiert aus `js/generator.js`, gleiche Namen):
  - `generate(opts: {venue: Venue; attendees: string[]|null; focus: RatingArea|'auto'; state: State; count?: number; material?: MaterialKey[]; mode: 'solo'|'team'; funinoStep?: number; today?: string}): Plan`
  - `swap(plan, index, state)`, `swapStation(plan, i, state)`, `swapFunino(plan, which:'learn'|'play', state)`
  - `funinoStep(state)`, `hasMaterial(ex, set)`, `TEMPLATES`, `SOLO_TEMPLATES`, `setupMinutes(plan): number`
- Neu:
  - `focus:'auto'` nimmt den Technik-Bereich aus `seasonFocus(state.season, today)` (Task 15). Bis Task 15 existiert, liefert ein Stub `null` und es gilt die v1-Logik `weakestArea`.
  - Bei Technik-Fokus bekommen Übungen mit `tech.includes(focus)` +5.
  - Halle: Score −2 je `setupMin` über 2. Im Solo-Modus +3, wenn die Station Minitore nutzt und Funino folgt (Material-Wiederverwendung).
  - `setupMinutes(plan)` = höchster `setupMin` der Stationen + 3 (Funino-Feld). Bei `mode:'team'` kommt die Summe der Stationen hinzu.

- [ ] **Step 1: Failing tests** `generator.test.ts`:
  - `500 zufällige Pläne: 0 Übungen mit fehlendem Material, 0 retired, 0 Dubletten pro Plan` (Port der v1-Prüfung)
  - `focus 'annahme' → jede Station hat tech 'annahme', solange genug Kandidaten da sind`
  - `Halle solo, Standard-Material: setupMinutes(plan) <= 5 in >= 90 % von 200 Plänen`
  - `Funino-Lernschritt folgt funinoStep(state)` (Port)
  - `Draußen 90 min solo liefert dieselben Block-Typen wie v1 SOLO_TEMPLATES` (Snapshot der Block-Typen-Reihenfolge)
  - `alte Plan-focus 'koordination' wird weiter verstanden`
- [ ] **Step 2:** `npx vitest run tests/unit/generator.test.ts` → FAIL.
- [ ] **Step 3:** Implementieren (Port + Gewichte wie oben).
- [ ] **Step 4:** Tests → PASS.
- [ ] **Step 5:** Commit „Generator mit Technik-Schwerpunkt und kurzer Aufbauzeit“.

### Task 6: Planen – Training anlegen, Vorschau, Tauschen, Material, Anwesenheit

**Files:**
- Create: `app/src/features/plan/PlanList.tsx`, `PlanNew.tsx`, `PlanView.tsx`, `Attendance.tsx`, `MaterialList.tsx`, `tests/e2e/plan.mjs`

**Interfaces:**
- Consumes: `generate`, `swap*`, `setupMinutes` (Task 5); `state`, `update` (Task 4); UI-Komponenten (Task 1).
- Produces: Routen `#/planen`, `#/planen/neu`, `#/planen/<planId>`. Start des Timers über `startTraining(planId: string): void` aus Task 7 (Import, Aufruf per Knopf „Training starten“).

UI laut Spec §6.2:
- Neu-Formular mit Datum, Ort (Halle 60 / draußen 90), allein/zu zweit und Schwerpunkt-Chips (Automatisch · Schuss · Annahme · Überblick · Dribbling · Ballgefühl · Koordination).
- Vorschau mit Gesamtzeit, Aufbau ca. X min, Mitnehmliste und Blöcken.
- Pro Station und Funino gibt es „Tauschen“, dazu Aufbau-Checkliste und Anwesenheit (bei `team` mit Gruppen A/B/C).
- `legacy`-Pläne zeigen ihre Blöcke und den Hinweis „aus der alten App“.

- [ ] **Step 1: Failing e2e** `plan.mjs`:
  - `Training anlegen zeigt Aufbauzeit und Mitnehmliste`: Halle, allein, Annahme. `[data-setup-min]` hat eine Zahl ≤ 5, und die Mitnehmliste enthält „Bälle“.
  - `Tauschen ersetzt nur die Station`
  - `Anwesenheit speichert und übersteht Neuladen`
  - `Speichern fehlgeschlagen zeigt Meldung` (`localStorage.setItem` per `addInitScript` werfen lassen → Banner `[data-save-error]` sichtbar)
- [ ] **Step 2:** `npm run test:e2e` → FAIL.
- [ ] **Step 3:** Implementieren.
- [ ] **Step 4:** `npm run test:e2e` → PASS.
- [ ] **Step 5:** Commit „Planen: Training anlegen, Vorschau, Tauschen, Anwesenheit“.

### Task 7: Timer (Hallenmodus) mit Wanduhr, Ton, Display-an

**Files:**
- Create: `app/src/features/timer/Timer.tsx`, `app/src/logic/time.ts`, `app/src/logic/sound.ts`, `app/src/logic/keepawake.ts` (Port von `js/keepawake.js`), `tests/unit/time.test.ts`, `tests/e2e/timer.mjs`

**Interfaces:**
- Consumes: Plan, LiveTimer (Task 3), `update` (Task 4).
- Produces: `startTraining(planId): void`, `remainingMs(lt: LiveTimer, now: number): number`, `advance(lt, plan, now): LiveTimer` (nächster Block, merkt Restzeit in `rem`), `pause(lt, now)`, `resume(lt, now)`, `addMinutes(lt, delta, now)`. Route `#/timer`. Slot-Prop `<KidHints planId exerciseId/>` wird in Task 12 gefüllt. Hier wird eine leere Komponente gerendert.

Übernommen aus v1:
- Restzeit aus `endsAt`, nach Neuladen weiter
- Vorwarnung und Ende-Ton, Überzeit-Töne
- erster Tipp weckt Audio und KeepAwake
- Gruppen beim Start einfrieren (`groupOverride`)
- Mini-Uhr in der Navigation, solange ein Timer läuft
- „Übung tauschen“ und „Kind dazu“ im Timer

Neu: Sideline-Ansicht mit großen Knöpfen −1′, Pause/Weiter, +1′ und Weiter, dazu „Als Nächstes“ und Zurufe groß.

- [ ] **Step 1: Failing unit** `time.test.ts`:
  - `remainingMs nach 90 s Wanduhr = Dauer − 90 s`, auch wenn dazwischen kein Tick lief
  - `pause/resume verschiebt endsAt um die Pausendauer`
  - `advance merkt Restzeit des alten Blocks in rem`
- [ ] **Step 2: Failing e2e** `timer.mjs` (Port der v1-Tests):
  - Block-Titel mit `<img onerror>` → kein Dialog, Text sichtbar
  - nach Neuladen startet der erste Tipp den Ton (`AudioContext.state === 'running'`)
  - Gruppen bleiben stabil, wenn ein Kind nachträglich kommt
  - Allein-Modus-Text „du baust auf“
  - Timer überlebt Neuladen mit ±2 s Genauigkeit (`page.clock` vorspulen, neu laden)
- [ ] **Step 3:** Tests → FAIL.
- [ ] **Step 4:** Implementieren.
- [ ] **Step 5:** `npm test` → PASS.
- [ ] **Step 6:** Commit „Timer mit Wanduhr, Ton und Display-an“.

### Task 8: Heute (Startseite)

**Files:**
- Create: `app/src/features/today/Today.tsx`, `app/src/logic/today.ts`, `tests/unit/today.test.ts`, `tests/e2e/today.mjs`

**Interfaces:**
- Consumes: State, `setupMinutes` (Task 5), `seasonFocus` (Task 15, bis dahin Stub).
- Produces:
  ```ts
  todayCards(state: State, now: Date): Card[]
  type Card = {kind: 'running'|'training'|'matchday'|'todo'; ...}
  ```
  Logik: Läuft ein Timer, steht „running“ zuerst. Dann kommt das nächste geplante Training von heute bis +7 Tage, sonst ein Vorschlag „Training für <nächster Trainingstag> vorbereiten“. Liegt ein Spieltag in den nächsten 14 Tagen, folgt die Karte „matchday“. Todos: unbewertete aktive Kinder (Anzahl) und eine Sicherung älter als 30 Tage.

- [ ] **Step 1: Failing unit** `today.test.ts`:
  - `laufender Timer steht vor allem`
  - `ohne Plan: Vorschlag für nächsten Trainingstag` (trainingDay 3, now = Montag → Mittwoch)
  - `Spieltag in 10 Tagen erscheint, in 20 Tagen nicht`
  - `Sicherung 31 Tage alt → todo`
- [ ] **Step 2: Failing e2e** `today.mjs`: Mit einem geplanten Training zeigt die Startseite Datum, Ort, „Aufbau ca.“ und den Knopf „Training öffnen“. Der Klick führt zu `#/planen/<id>`.
- [ ] **Step 3:** Tests → FAIL.
- [ ] **Step 4:** Implementieren.
- [ ] **Step 5:** Tests → PASS.
- [ ] **Step 6:** Commit „Startseite Heute“.

### Task 9: Übungsbibliothek, Übungskarte, Schritt-Skizzen

**Files:**
- Create: `app/src/features/exercises/Library.tsx`, `ExerciseCard.tsx`, `SketchView.tsx`, `LegacyAnimation.tsx`, `app/src/legacy/animator.js` (Kopie von `js/animator.js`, am Ende `export default global.Animator`), `app/src/content/sketch.ts`, `tests/unit/sketch.test.ts`, `tests/e2e/exercises.mjs`

**Interfaces:**
- Produces `app/src/content/sketch.ts`:
  ```ts
  type Pt = [number, number];                      // Feld 100 × 64 wie v1
  interface SketchActor { id: string; kind: 'player'|'opponent'|'ball'|'coach'; color?: 'red'|'blue'|'yellow'|'green'|'orange'; x: number; y: number; label?: string }
  interface SketchArrow { kind: 'pass'|'dribble'|'run'|'shot'; from: Pt; to: Pt; via?: Pt; n?: number }  // n = Nummer am Pfeil
  interface SketchStep { caption: string; actors: SketchActor[]; arrows: SketchArrow[] }
  interface Sketch { field: 'halle'|'rasen'|'funino'; objects: LegacyObject[]; steps: SketchStep[] }   // 2–3 Schritte
  function validateSketch(s: unknown): string[]     // leere Liste = gültig
  ```
- Darstellung: `pass` durchgezogen, `dribble` wellig, `run` gepunktet, `shot` dick mit Pfeilspitze, `n` als Ziffer im Kreis.
- „Abspielen“ tweent Akteure von den Positionen des vorigen Schritts zu den aktuellen (1,5 s, abgeschaltet bei `prefers-reduced-motion`).
- Ohne `sketch` rendert `LegacyAnimation` die v1-Animation (lazy per IntersectionObserver wie v1).
- Produces: `ExerciseCard({exercise, compact?})` für Plan, Timer und Bibliothek.
- Bibliothek mit Filter-Chips Technik · Halle/draußen · Aufbau ≤ 2 min · Rolle (Station, Funino lernen, Funino spielen) · Favoriten und einer Suche. Route `#/planen/uebungen` und `#/planen/uebungen/<id>`.

- [ ] **Step 1: Failing unit** `sketch.test.ts`:
  - `validateSketch` lehnt 1 Schritt und 4 Schritte ab
  - lehnt Koordinaten außerhalb 0..100/0..64 ab
  - lehnt unbekannten Pfeil-Typ ab
  - akzeptiert ein Beispiel mit 3 Schritten
  - `alle Übungen mit sketch in exercises.json sind gültig`
- [ ] **Step 2: Failing e2e** `exercises.mjs`:
  - `Filter Annahme zeigt nur Annahme-Übungen`
  - `Karte zeigt Steckbrief-Chips (Technik, Aufbau, Kinder, Dauer, Material)`
  - `Schritt 2 antippen zeigt Beschriftung von Schritt 2` (Fixture-Übung mit Sketch)
  - `Übung ohne Sketch zeigt alte Animation erst beim Hinscrollen` (Port des Lazy-Tests)
- [ ] **Step 3:** Tests → FAIL.
- [ ] **Step 4:** Implementieren.
- [ ] **Step 5:** Tests → PASS.
- [ ] **Step 6:** Commit „Übungsbibliothek und Schritt-Skizzen“.

### Task 10: 24 neue Technik-Übungen mit Skizzen

**Files:**
- Create: `data-src/neu-technik.json` (Quelle, wird von `convert-content.mjs` eingelesen)
- Modify: `scripts/convert-content.mjs`, `app/src/content/exercises.json`

**Interfaces:**
- Consumes: Exercise-Schema (Task 2), Sketch-Schema (Task 9).

Inhalt: Je Technik-Bereich 6 Übungen aus `docs/recherche/uebungen-international.md`, ohne die dort als Doppelung markierten.
- **Schuss:** Löschwasser, Stangentor-Torspiel, Super Mario sammelt Münzen, Raketenstart, Halbzeit mit Schusslinie, Kanonenkugel-Freizone
- **Annahme:** Ping-Pong-Bank, Ball in den Kasten, Weltraum-Invasoren, Tor-Pass-Jagd, Rette Tinkerbell, Körperteil-Stopp (nur wenn Ballzauberer im Bestand kein Körperteil-Kommando hat, sonst 2 gegen 1 Annahme in den Lauf)
- **Überblick:** Farb-Hütchen-Signal, Offene und geschlossene Tore, Tunnelkinder, Pirateninseln, Arm zeigt das Tor, Letztes Tor ist zu
- **Dribbling:** Leibchen-Werfer, Drei Leben, Einbrecher-Dribbling, El Caos 1 gegen 1, Bleib am Ball, Erobere das Piratenschiff

Jede Übung bekommt `id` mit Präfix `t-`, `tech`, `setupMin`, `venue`, `players`, `material`, Story, Aufbau für 18×9 m bzw. Rasen, 3–4 Ablaufschritte, 2–3 Tipps, leichter/schwerer, `calls` (2 Zurufe), `source` (URL aus der Recherche), Funino-Markierung bei **[F]** und einen `sketch` mit 2–3 Schritten. Die Texte bekommen am Ende einen unslop-Durchgang.

- [ ] **Step 1:** Den Inhaltstest aus Task 2 erweitern: `24 Übungen mit Präfix t-, je Bereich 6`, `jede t-Übung hat sketch und source`, `kein Anstellen: players[1] >= 8 oder funino gesetzt`.
- [ ] **Step 2:** `npx vitest run tests/unit/content.test.ts` → FAIL.
- [ ] **Step 3:** Die Übungen in `data-src/neu-technik.json` schreiben, danach `node scripts/convert-content.mjs`.
- [ ] **Step 4:** Tests → PASS. Zusätzlich 3 Skizzen im Build per Screenshot prüfen (Playwright, je Bereich eine) und sicherstellen, dass Beschriftungen nicht überlappen.
- [ ] **Step 5:** Commit „24 neue Übungen für Schuss, Annahme, Überblick und Dribbling“.

## Phase C – Kinder und Förderung

### Task 11: Kinderliste, Profil, Formular, Bewertung mit 8 Bereichen

**Files:**
- Create: `app/src/features/kids/KidList.tsx`, `KidProfile.tsx`, `KidForm.tsx`, `RateSheet.tsx`, `KidAvatar.tsx`, `tests/e2e/kids.mjs`
- Create: `app/src/logic/rating.ts` (Teil 1), `tests/unit/rating.test.ts`

**Interfaces:**
- Consumes: `state`, `update`, `getPhoto`/`setPhoto`.
- Produces:
  - `KidAvatar({kid, size})`: Foto, sonst Initialen. Wird in Task 13, 14 und 17 benutzt.
  - `setRatings(state, kidId, ratings: Ratings, now: string): boolean` (Port von v1: gleicher Tag überschreibt den History-Eintrag)
  - `RATING_AREAS` (8, Reihenfolge: Schuss, Annahme, Überblick, Dribbling, Ballgefühl, Koordination, Laufen, Sozial)
  - `attendanceRate(state, kidId): number|null`

Ansicht laut Spec §6.4: Liste mit Foto, Name und Förderziel-Chip. Profil mit Steckbrief (Jahrgang, spielberechtigt, Pass lokal), Netz-Diagramm der 8 Bereiche (SVG), Verlauf, Notizen und Anwesenheit. Formular wie in v1, inklusive Foto (verkleinert auf 512px, JPEG 0.8) und Passnummer mit Hinweistext aus v1.

- [ ] **Step 1: Failing unit** `rating.test.ts`:
  - `setRatings gleicher Tag überschreibt, neuer Tag hängt an`
  - `Werte außerhalb 1..5 werden geklemmt`
  - `attendanceRate ignoriert Trainings vor createdAt`
- [ ] **Step 2: Failing e2e** `kids.mjs`:
  - Port „Passnummer sichtbar, änderbar, leerbar“
  - `Kind ohne Foto zeigt Initialen`
  - `Bewertung Annahme=2 erscheint im Netz-Diagramm`
- [ ] **Step 3:** Tests → FAIL.
- [ ] **Step 4:** Implementieren.
- [ ] **Step 5:** Tests → PASS.
- [ ] **Step 6:** Commit „Kinder: Liste, Profil, Bewertung mit Technik-Bereichen“.

### Task 12: Förderziel, Varianten je Kind, 1-Tipp-Beobachtung

**Files:**
- Modify: `app/src/logic/rating.ts`, `app/src/features/timer/Timer.tsx` (Slot `KidHints`), `app/src/features/kids/KidProfile.tsx`
- Create: `app/src/content/calls.ts`, `app/src/features/timer/KidHints.tsx`, `app/src/features/plan/Finish.tsx` (Abschluss: Kurzbewertung des Trainings + Beobachtung), Tests in `tests/unit/rating.test.ts`, `tests/e2e/foerderung.mjs`

**Interfaces:**
- Produces:
  - `suggestGoal(kid: Kid): Goal|null`: schwächster der 4 Technik-Bereiche mit Bewertung. Bei Gleichstand gilt die Reihenfolge `TECH`. Ohne Technik-Bewertung → `null`. `call` = erster Zuruf aus `CALLS[area]`.
  - `CALLS: Record<TechArea, string[]>`, je 4 Zurufe:
    - Schuss: „Standbein neben den Ball!“, „Fußspitze zum Tor!“, „Schau erst zum Tor!“, „Mitte Fuß, Mitte Ball!“
    - Annahme: „Sohle drauf!“, „Fuß entgegen, dann nachgeben!“, „Erster Kontakt weg vom Gegner!“, „Ball zur Ruhe bringen!“
    - Überblick: „Kopf hoch!“, „Welches Tor ist frei?“, „Such die Lücke!“, „Schau dich um!“
    - Dribbling: „Ball nah am Fuß!“, „Kleine Schritte, kleine Kontakte!“, „Tempo aufs freie Tor!“, „Körper zwischen Ball und Gegner!“
  - `variantFor(kid, ex: Exercise, plan: Plan): Variant`: zuerst `plan.variantOverride[kid.id]?.[ex.id]`, sonst aus `kid.ratings[ex.tech[0]]` (1–2 → leichter, 3 oder leer → normal, 4–5 → schwerer).
  - `observe(state, kidId, planId, ok: boolean, now)`: hängt an `goalObs` an. Danach `goalReachedHint(kid): boolean`, wahr bei ≥ 3 `ok:true` aus 3 verschiedenen Plänen seit `goal.since`.
  - `KidHints({plan, exercise})` zeigt die anwesenden Kinder gruppiert nach „leichter“ und „schwerer“ (normal wird ausgeblendet) mit Text aus `exercise.easier`/`harder`. Darunter stehen Kinder mit Förderziel im Bereich der Übung samt `goal.call`. Ein Tipp auf ein Kind wechselt die Variante: leichter → normal → schwerer.
  - `groupsByGoal(attendees: string[], state): string[][]` gibt 3 Gruppen zurück. Kinder mit gleichem Ziel-Bereich landen möglichst in derselben Gruppe, Kinder ohne Ziel füllen auf, die Größen unterscheiden sich um ≤ 1. In `Attendance.tsx` (Modus zu zweit) steht dafür der Knopf „Gruppen nach Förderziel“, das Ergebnis wird als `groupOverride` gespeichert.
  - `Finish` (nach dem letzten Block): Trainingsbewertung (v1), dazu für jedes anwesende Kind mit Ziel die Knöpfe „klappt“ / „übt noch“. Ist `goalReachedHint` wahr, erscheint „Ziel erreicht? Nächstes Ziel vorschlagen“.

- [ ] **Step 1: Failing unit**:
  - `suggestGoal nimmt schwächsten Technik-Bereich`
  - `suggestGoal ohne Technik-Bewertung → null`
  - `variantFor Bewertung 2 → leichter, 5 → schwerer, leer → normal, Override gewinnt`
  - `goalReachedHint erst bei 3 ok aus 3 Plänen`
  - `groupsByGoal: 9 Kinder, 3× Ziel Annahme → diese 3 in einer Gruppe, Größen 3/3/3`
  - `inaktives Kind mit Ziel erscheint nicht in KidHints-Daten` (Hilfsfunktion `hintsData(plan, ex, state)` testen)
- [ ] **Step 2: Failing e2e** `foerderung.mjs`:
  - Kind mit Annahme=1 und Ziel Annahme. Im Timer bei einer Annahme-Übung stehen der Name unter „leichter“ und „Sohle drauf!“.
  - Ein Tipp wechselt zu „normal“, der Wechsel übersteht Neuladen.
  - Im Abschluss „klappt“ antippen → das Profil zeigt die Beobachtung.
- [ ] **Step 3:** Tests → FAIL.
- [ ] **Step 4:** Implementieren. Im Kinderprofil: Ziel setzen, ändern und als erreicht markieren, mit Vorschlag aus `suggestGoal`.
- [ ] **Step 5:** Tests → PASS.
- [ ] **Step 6:** Commit „Förderziel, Varianten je Kind und Beobachtung“.

## Phase D – Spiele

### Task 13: Spieltag anlegen, Mannschaften (Schalter 1/2), Checkliste, Teilen

**Files:**
- Create: `app/src/logic/match.ts` (Teil 1), `app/src/logic/ics.ts`, `app/src/logic/share.ts`, `app/src/features/match/MatchList.tsx`, `MatchForm.tsx`, `TeamBuilder.tsx`, `tests/unit/match.test.ts`, `tests/unit/ics.test.ts`, `tests/e2e/match.mjs`
- Modify: `app/src/state/types.ts`, `normalize.ts` (Matchday normalisieren)

**Interfaces:**
- Produces Typen:
  ```ts
  interface Team { name: string; order: string[] }              // Reihenfolge = Rotationsreihenfolge, die ersten 3 beginnen
  interface RoundLog { team: number; round: number; field: number; goalsUs: number; goalsThem: number; lastGoal: 'us'|'them'|null;
    rps: 'won'|'lost'|null; result: 'win'|'loss'; seconds: Record<string, number> }
  interface Matchday { id; date: string; time: string; place: string; organizer: string; meet: string; teamCount: 1|2; teams: Team[];
    playMin: number; pauseMin: number; maxRounds: number; fields: number; startField: number[]; check: Record<string, boolean>;
    log: RoundLog[]; note: string; kidNotes: Record<string, string> }
  ```
  Standardwerte: `playMin 7`, `pauseMin 3`, `maxRounds 7`, `fields 8`, `startField [4,5]`.
- Produces `match.ts`:
  - `buildTeams(kids: Kid[], count: 1|2): {teams: Team[]; warnings: string[]}`. Verteilt aktive, spielberechtigte, angemeldete Kinder abwechselnd nach Durchschnittsbewertung (Schlange), damit die Mannschaften ausgeglichen sind. Pro Mannschaft 5 Plätze, 4 erlaubt.
  - Warnungen (Texte fest):
    - mehr Kinder als Plätze: „{n} Kinder haben keinen Platz – zweite Mannschaft einschalten?“ bzw. bei 2: „{n} Kinder ohne Platz“
    - Mannschaft mit < 4: „Mannschaft {name} hat nur {k} Kinder (mind. 4)“
    - nicht spielberechtigt: „{name} ist nicht spielberechtigt“
  - `CHECKLIST`: Spielberechtigung/Pässe, 2 Minitore pro Mannschaft, Bälle Gr. 3, Leibchen, Hütchen, Trinken, Treffpunkt an Eltern geschickt.
- Produces `share.ts`: `matchdayText(md, state): string` mit Datum, Treffpunkt, Mitbringliste und 3 Fair-Play-Sätzen für Eltern: „Bitte mindestens 3 Meter Abstand zum Feld“, „Die Kinder entscheiden selbst – bitte nicht reinrufen“, „Nach dem Spiel gibt es den Handshake“. Dazu `shareText(text): Promise<boolean>` (Web Share, Fallback Zwischenablage).
- Produces `ics.ts`: `matchdayIcs(md): string` (RFC 5545, `DTSTART;TZID=Europe/Berlin`, `UID` = md.id).
- UI: Spiele-Tab mit Liste (kommend/vergangen), Formular, Schalter „1 Mannschaft / 2 Mannschaften“ (Segmented), Mannschaftsaufstellung per Ziehen oder Tippen zwischen den Mannschaften, Checkliste, Teilen, .ics.

- [ ] **Step 1: Failing unit** `match.test.ts`:
  - `8 Kinder, 1 Mannschaft → 5 drin, Warnung 3 ohne Platz`
  - `8 Kinder, 2 Mannschaften → 4+4, keine Warnung`
  - `11 Kinder, 2 Mannschaften → 5+5, Warnung 1 ohne Platz`
  - `inaktive und nicht spielberechtigte Kinder werden nicht eingeteilt, nicht spielberechtigt erzeugt Warnung, wenn angemeldet`
  - `gelöschtes Kind in team.order wird beim Normalisieren entfernt`
  - `ics` enthält `BEGIN:VEVENT`, `DTSTART;TZID=Europe/Berlin:20270116T091500` für 16.01.2027 09:15
- [ ] **Step 2: Failing e2e** `match.mjs`:
  - Spieltag anlegen, Schalter auf 2, beide Mannschaften mit Kindern sichtbar
  - Schalter auf 1 → eine Mannschaft, Warnung sichtbar
  - Teilen-Text enthält „Treffpunkt“
- [ ] **Step 3:** Tests → FAIL.
- [ ] **Step 4:** Implementieren.
- [ ] **Step 5:** Tests → PASS.
- [ ] **Step 6:** Commit „Spieltag: anlegen, Mannschaften, Checkliste, Teilen“.

### Task 14: Spieltag live – Runden, Rotation, Feldwechsel, Spielzeit

**Files:**
- Modify: `app/src/logic/match.ts` (Teil 2), `app/src/state/types.ts`, `normalize.ts`
- Create: `app/src/features/match/MatchLive.tsx`, `TeamPanel.tsx`, `MatchSummary.tsx`, Tests in `tests/unit/match.test.ts`, `tests/e2e/match-live.mjs`

**Interfaces:**
- Produces Typen:
  ```ts
  interface LiveTeam { order: string[]; onField: string[]; since: Record<string, number>; seconds: Record<string, number>;
    goalsUs: number; goalsThem: number; lastGoal: 'us'|'them'|null; lastEventAt: number; field: number; outCursor: number }
  interface LiveMatch { matchdayId: string; round: number; phase: 'idle'|'play'|'pause'|'done'; endsAt: number|null; teams: LiveTeam[] }
  ```
- Produces (reine Funktionen, `now` immer als Parameter):
  - `startRound(lm, md, now)`: setzt `since` aller Feldspieler auf `now`
  - `goal(lm, t, who: 'us'|'them', now)`: zählt und ruft `rotate`
  - `rotate(lm, t, now)`: Das Kind, das am längsten ununterbrochen spielt (kleinstes `since`), geht raus, der erste Wartende in `order` kommt rein. `seconds` wird bis `now` verbucht, `lastEventAt = now`.
  - `endRound(lm, md, now, rps?)`: verbucht die Sekunden und schreibt `RoundLog`. Ergebnis: Sieg, wenn mehr Tore; bei Gleichstand gewinnt, wer das letzte Tor schoss; bei 0:0 entscheidet `rps`. Neues Feld: Sieg → `max(1, field−1)`, Niederlage → `min(fields, field+1)`. Danach `phase:'pause'`, `endsAt = now + pauseMin`.
  - `hints(lm, md, now): string[]`:
    - „3 Minuten ohne Tor – jetzt wechseln“, wenn `now − lastEventAt ≥ 180000`
    - „3-Tore-Regel: Ihr dürft mit einem Kind mehr spielen“ bzw. „… der Gegner darf …“ bei Differenz ≥ 3
    - „Tageslimit erreicht“, wenn `round > maxRounds`
  - `totalSeconds(md): Record<kidId, number>` und `seasonMinutes(state): Record<kidId, {minutes: number; matchdays: number}>`
- UI:
  - Bei 1 Mannschaft eine große Ansicht, bei 2 Mannschaften zwei Kacheln.
  - Je Mannschaft: Feldnummer, Runde, Restzeit, Knöpfe „Tor wir“ / „Tor Gegner“ und „Wechseln“, Feld- und Wechselspieler mit Avatar, darunter der nächste Wechsel mit Name.
  - Kleiner Rundenstand nur für den Trainer, **keine Tabelle**.
  - Die Rundenuhr nutzt die Wanduhr wie der Timer (`endsAt`), dazu Ton und KeepAwake aus Task 7.
  - Zusammenfassung mit Spielminuten je Kind als Balken, Ampel bei Abweichung > 20 % vom Mittel und Notizen.
  - Im Kinderprofil steht „Spieltage: X · Minuten: Y“.

- [ ] **Step 1: Failing unit**:
  - `rotate nimmt längsten Feldspieler raus, ersten Wartenden rein`
  - `5 Kinder, 7 min Runde, Tor alle 60 s → Spielzeiten je Kind unterscheiden sich um ≤ 90 s`
  - `endRound 2:2, letztes Tor wir → win, Feld 5 → 4`
  - `endRound 0:0 rps lost → loss, Feld 8 bleibt 8`
  - `Neuladen-Fall: since bleibt, seconds werden nur einmal verbucht` (endRound zweimal mit gleichem now → zweiter Aufruf ändert nichts, weil `phase !== 'play'`)
  - `hints nach 180 s ohne Ereignis`
  - `hints 3-Tore-Regel bei 0:3`
- [ ] **Step 2: Failing e2e** `match-live.mjs`:
  - 2 Mannschaften, Runde starten, „Tor wir“ bei Mannschaft 1 → nächster Wechsel-Name ändert sich nur bei Mannschaft 1
  - Neuladen mitten in der Runde → Restzeit läuft weiter (±2 s)
  - Runde beenden → Feldnummer angepasst
  - Zusammenfassung zeigt Minuten je Kind
- [ ] **Step 3:** Tests → FAIL.
- [ ] **Step 4:** Implementieren.
- [ ] **Step 5:** Tests → PASS.
- [ ] **Step 6:** Commit „Spieltag live: Runden, Rotation, Feldwechsel, Spielzeit“.

## Phase E – Saison, Challenges, Taktik, Mehr, Auslieferung

### Task 15: Saisonplan

**Files:**
- Create: `app/src/logic/season.ts`, `app/src/content/holidays.ts`, `app/src/features/season/Season.tsx`, `tests/unit/season.test.ts`, `tests/e2e/season.mjs`
- Modify: `types.ts`, `normalize.ts`, `generator.ts` (Stub ersetzen), `today.ts`

**Interfaces:**
- Produces:
  ```ts
  interface Season { start: string; phases: {from: string; to: string; venue: Venue}[]; blocks: {id: string; start: string; weeks: number; tech: TechArea}[];
    holidays: {from: string; to: string; name: string}[] }
  defaultSeason(today?: string): Season
  seasonFocus(season: Season, day: string): TechArea|null
  venueFor(season: Season, day: string): Venue|null
  isHoliday(season: Season, day: string): {name: string}|null
  weeksOverview(state: State): {week: string; tech: TechArea|null; venue: Venue|null; holiday?: string; trainings: number; matchday?: string}[]
  ```
  `defaultSeason`:
  - Start ist der Montag der Woche ab 04.01.2027.
  - Phasen: Halle bis 28.02.2027, draußen 01.03.–27.06.2027, Halle ab 01.11.2027.
  - Blöcke à 4 Wochen in der Reihenfolge dribbling, annahme, schuss, ueberblick, wiederholt bis 31.12.2027.
  - Ferien aus `holidays.ts`: Ostern 22.03.–02.04.2027, Sommer 28.06.–06.08.2027, Herbst 04.10.–16.10.2027 („unbestätigt“), Weihnachten 23.12.2027–08.01.2028.
- UI unter Planen → „Saison“: Wochen-Zeitachse (Bänder für Halle/draußen, Block-Farbe je Technik, Ferien grau, Spieltage als Markierung). Blöcke lassen sich bearbeiten (Bereich, Wochen, verschieben), Phasen ebenfalls. In der Woche vor einem Spieltag erscheint der Hinweis „Spielfest-Generalprobe“ als Plan-Vorschlag: Generator mit Funino-Spiel und 4 Min. Rotation üben.
- `generate(focus:'auto')` nutzt `seasonFocus`. `Heute` zeigt den Schwerpunkt.

- [ ] **Step 1: Failing unit** `season.test.ts`:
  - `seasonFocus 2027-01-06 = dribbling, 2027-02-03 = annahme`
  - `venueFor 2027-02-15 = halle, 2027-03-10 = draussen`
  - `isHoliday 2027-03-25 → Osterferien`
  - `geänderter Block verschiebt Folgeblöcke nicht automatisch` (explizite Daten)
  - `generate auto nutzt seasonFocus`
- [ ] **Step 2: Failing e2e** `season.mjs`: Saison öffnen, Block 2 auf „Schuss“ ändern → Startseite in jener Woche (Clock) zeigt „Schwerpunkt Schuss“.
- [ ] **Step 3:** Tests → FAIL.
- [ ] **Step 4:** Implementieren.
- [ ] **Step 5:** Tests → PASS.
- [ ] **Step 6:** Commit „Saisonplan mit Blöcken, Phasen und Ferien“.

### Task 16: Challenges, Abzeichen, Urkunde

**Files:**
- Create: `app/src/content/challenges.ts`, `app/src/logic/challenge.ts`, `app/src/features/challenges/Challenges.tsx`, `Certificate.ts`, `tests/unit/challenge.test.ts`, `tests/e2e/challenges.mjs`
- Modify: `types.ts`, `normalize.ts`

**Interfaces:**
- Produces:
  ```ts
  type Level = 'bronze'|'silber'|'gold'|null;
  interface Challenge { id: string; name: string; tech: TechArea|null; kind: 'paule'|'eigene'; input: 'punkte'|'anzahl'|'geschafft';
    max: number; thresholds?: [number, number, number]; how: string }
  interface Attempt { id: string; kidId: string; challengeId: string; date: string; value: number }
  CHALLENGES: Challenge[]
  best(attempts: Attempt[], kidId: string, challengeId: string): number|null
  levelFor(ch: Challenge, value: number|null): Level
  pauleTotal(attempts, kidId): {points: number; level: Level; parts: Record<string, number|null>}
  ```
- Paule-Vorlagen (`kind:'paule'`):
  - `p-dribbel` (geschafft = 10 Punkte, sonst 0)
  - `p-pass` (0–10, „10 Pässe gegen die Bank, jeder Treffer 1 Punkt“)
  - `p-schuss` (0–10, „5 Schüsse aufs Minitor: oben 2, unten 1“)
  - Gesamtstufe: 1–10 Bronze, 11–20 Silber, 21–30 Gold, 0 = keine.
- Eigene (`thresholds` Bronze/Silber/Gold):
  - `e-sohle` „Sohle-Stopp“ 0–5 [1,3,5]
  - `e-slalom` „Slalom ohne Ballverlust“ geschafft [1,1,1]
  - `e-wand` „Wandpässe in 30 s“ 0–20 [3,8,12]
  - `e-tor` „Treffer aus 4 m von 5“ 0–5 [1,3,5]
  - `e-blick` „Finger zählen beim Dribbeln von 5“ 0–5 [1,3,5]
  - `e-dribbel` „Hütchen-Slalom-Tore in 30 s“ 0–15 [2,5,8]
- UI unter Kinder → „Challenges“: Challenge wählen, dann die Kinder der Reihe nach mit großem Zähler bzw. Geschafft-Knopf eintragen. Pro Kind Bestwert, Verlauf und Abzeichen. **Keine Rangliste.**
- `Certificate.ts`: `certificatePng(kidName, title, level, date, club): Promise<Blob>` (Canvas 1080×1350, Design-Tokens, Wappen-Icon). Teilen über `shareFile`, Fallback Download.

- [ ] **Step 1: Failing unit** `challenge.test.ts`:
  - `pauleTotal 10+4+3 = 17 → silber`
  - `pauleTotal 0+1+0 → bronze`
  - `pauleTotal ohne Versuche → null`
  - `best nimmt Höchstwert`
  - `levelFor e-wand 8 → silber`
  - `Attempt eines gelöschten Kindes wird beim Normalisieren behalten, aber nicht angezeigt` (`visibleAttempts`)
- [ ] **Step 2: Failing e2e** `challenges.mjs`: Challenge „Sohle-Stopp“ für zwei Kinder eintragen → das Profil zeigt das Abzeichen. Die Seite zeigt keine Reihenfolge nach Punkten (Kinder alphabetisch).
- [ ] **Step 3:** Tests → FAIL.
- [ ] **Step 4:** Implementieren.
- [ ] **Step 5:** Tests → PASS.
- [ ] **Step 6:** Commit „Challenges, Abzeichen und Urkunde“.

### Task 17: Taktiktafel

**Files:**
- Create: `app/src/features/board/Board.tsx`, `BoardField.tsx`, `Tokens.tsx`, `DrawLayer.tsx`, `app/src/logic/board.ts`, `tests/unit/board.test.ts`, `tests/e2e/board.mjs`
- Modify: `app/src/state/boards.ts`, `app/src/features/match/MatchLive.tsx` (Knopf „Taktik“)

**Interfaces:**
- Produces:
  ```ts
  interface Token { id: string; kind: 'kid'|'opponent'|'ball'; kidId?: string; x: number; y: number }   // Feld 0..100 × 0..80 (Funino 25×20)
  interface Stroke { id: string; tool: 'pen'|'arrow'|'zone'; color: 'accent'|'white'|'red'; points: [number, number][] }
  interface Board { id: string; name: string; updatedAt: string; tokens: Token[]; strokes: Stroke[] }
  normBoard(raw: unknown): Board|null
  boardFromTeam(team: Team, kids: Kid[]): Board   // 3 Feldspieler links/mittig/rechts, 2 an der Seitenlinie
  simplify(points, tolerance = 0.6): points       // Ramer-Douglas-Peucker, begrenzt Speicher
  ```
- UI:
  - Funino-Feld im Querformat mit 4 Minitoren und 6-m-Schusszonen, gezeichnet auf den Rasen-Token.
  - Leiste: Kinder hinzufügen (Auswahl mit Foto), Gegner +, Ball, Stift (3 Farben), Pfeil, Zone, Radierer (Strich antippen), Rückgängig, Zeichnung löschen, Speichern unter Name, Vorlagen-Liste, Vollbild „Zeigen“ (ohne Leiste).
  - Kinder-Kreise zeigen das Foto (`KidAvatar`), ohne Foto Initialen. Der Vorname steht darunter und lässt sich über die Leiste ausblenden.
  - Ziehen per Pointer Events mit `touch-action: none`. Ziel 60 fps auf dem Tablet: Striche über eine SVG-Polyline, keine Filter.
  - Routen `#/spiele/taktik` und `#/spiele/taktik/<boardId>`. Aus dem Spieltag: `#/spiele/taktik/neu?md=<id>&team=<i>` belegt die Tafel über `boardFromTeam` vor.
  - Gelöschte Kinder werden beim Laden einer Vorlage entfernt. Inaktive bleiben mit Initialen.

- [ ] **Step 1: Failing unit** `board.test.ts`:
  - `normBoard verwirft Tokens außerhalb des Felds und unbekannte Werkzeuge`
  - `boardFromTeam setzt 3 Feldspieler + 2 Wechsel`
  - `simplify reduziert 500 Punkte einer Geraden auf 2`
  - `Vorlage mit gelöschtem kidId wird ohne diesen Token geladen` (`resolveBoard(board, kids)`)
- [ ] **Step 2: Failing e2e** `board.mjs` (Tablet-Viewport 1180×820, `hasTouch`):
  - Kind-Kreis von links nach rechts ziehen → Position gespeichert nach „Speichern“ und Neuladen
  - Pfeil zeichnen → 1 Stroke
  - Rückgängig → 0 Strokes
  - Vollbild blendet die Leiste aus
- [ ] **Step 3:** Tests → FAIL.
- [ ] **Step 4:** Implementieren.
- [ ] **Step 5:** Tests → PASS.
- [ ] **Step 6:** Commit „Taktiktafel mit Kinderfotos und Zeichnen“.

### Task 18: Mehr – Einstellungen, Rufe, Daten, Thema, DFB-Infos

**Files:**
- Create: `app/src/features/more/More.tsx`, `DataPage.tsx`, `ChantsPage.tsx`, `tests/e2e/more.mjs`

**Interfaces:**
- Consumes: `backup.ts` (Task 4), `applyTheme` (Task 1), `dfb-info.ts`, `rituals.ts`.
- UI:
  - Rufe bearbeiten bzw. zurücksetzen, Standard-Material, fester Trainingstag, Thema (Automatisch/Dunkel/Hell), Ton an/aus.
  - Daten: Sicherung teilen, Kinderliste teilen, Datei importieren, Sicherung wiederherstellen (mit Datum), alles löschen mit zweistufiger Bestätigung im Sheet und dem Hinweis „Die Daten der alten App bleiben unberührt.“
  - Version und „Nach Updates suchen“ (Task 19), DFB-Infos.
  - „Speicher“ zeigt `navigator.storage.estimate()`, wenn verfügbar.

- [ ] **Step 1: Failing e2e** `more.mjs`:
  - `Thema Hell setzt data-theme=light und bleibt nach Neuladen`
  - `Kinderliste teilen erzeugt Datei ohne passNr` (Download abfangen, Inhalt prüfen)
  - `Import einer Datei mit <script> im Namen zeigt Text, kein Dialog`
  - `Alles löschen verlangt zwei Bestätigungen`
- [ ] **Step 2:** Tests → FAIL.
- [ ] **Step 3:** Implementieren.
- [ ] **Step 4:** Tests → PASS.
- [ ] **Step 5:** Commit „Mehr: Einstellungen, Daten, Thema“.

### Task 19: Service Worker, Update-Weg von der alten App, Offline

**Files:**
- Create: `app/sw/sw.js`, `scripts/build-sw.mjs`, `app/src/features/more/updates.ts`, `app/src/features/more/UpdateBanner.tsx`, `tests/e2e/update.mjs`, `tests/e2e/offline.mjs`
- Modify: `vite.config.ts` (Plugin `closeBundle` → `build-sw.mjs`), `app/public/changelog.json` (v17-Eintrag vorne, ältere Einträge aus `changelog.json` übernehmen)

**Interfaces:**
- `sw.js`-Verhalten wie v16 (`sw.js` der Wurzel ist Vorlage):
  - `VERSION = 'g1-trainer-v17'`; Precache aller Build-Dateien (`__ASSETS__`) mit `{cache:'reload'}`.
  - Install wartet. Ausnahme: Gibt es nur Caches ≤ v14, folgt sofort `skipWaiting`.
  - `message SKIP_WAITING` → `skipWaiting`. Activate löscht alle `g1-trainer-v*` außer der eigenen.
  - Fetch: Anfragen mit `no-store`/`reload` gehen ans Netz, sonst Cache zuerst, dann Netz. Navigationen fallen auf `index.html` zurück.
- `updates.ts`: `initUpdates()`, `checkUpdate(): Promise<'none'|'waiting'|'error'>`, `applyUpdate()`, Signal `waiting: {version: number; items: string[]}|null`. Es gilt dieselbe Logik wie `js/app.js` 2036–2090, inklusive Guard bei blockiertem SW. `APP_VERSION = 17` kommt über `import.meta.env` bzw. eine Konstante.
- v17-Changelog-Items:
  - „Neues Design, dunkel für die Halle, hell für draußen“
  - „Spieltag mit Rotation, Feldwechsel und Spielzeit pro Kind“
  - „Technik-Schwerpunkte und 24 neue Übungen“
  - „Förderziel pro Kind, Saisonplan, Challenges und Taktiktafel“

- [ ] **Step 1: Failing e2e** `update.mjs` (Muster aus `tests/e2e.test.js` 142–176, eigener Server auf 8198 über ein Temp-Verzeichnis):
  - `alte App v16 → neue App`: Die Wurzel-Dateien des aktuellen `main`-Stands (`git show HEAD:...` bzw. die Arbeitskopie von `index.html`, `js/`, `data/`, `styles.css`, `sw.js`, `changelog.json`, `manifest.webmanifest`, `icons/`) kommen in tmp. Laden, v1-Fixture-Daten per `localStorage` setzen, neu laden. Danach tmp-Inhalt durch `dist/` ersetzen. Das alte Banner zeigt „Neues Design“, „Aktivieren“ antippen. Die neue Shell (`nav [data-tab]`) ist sichtbar, die Kinder aus der Fixture stehen im Tab Kinder, `localStorage['g1trainer.v1']` ist unverändert.
  - `neue App v17 → v18`: Version in tmp hochzählen, das neue Banner erscheint mit Items, Aktivieren lädt neu.
- [ ] **Step 2: Failing e2e** `offline.mjs`: Laden, Kontext offline schalten, neu laden. Die Shell erscheint, die Schriften sind geladen (`document.fonts.check('16px Inter')`), eine Übung mit Skizze öffnet.
- [ ] **Step 3:** Tests → FAIL.
- [ ] **Step 4:** Implementieren.
- [ ] **Step 5:** `npm test` → PASS (alle Unit- und E2E-Tests).
- [ ] **Step 6:** Commit „Service Worker, Update-Weg und Offline“.

### Task 20: Umschalten, Abschlussprüfung, Veröffentlichung

**Files:**
- Create: `scripts/release.mjs`
- Delete (über das Skript): `js/`, `data/`, `styles.css`, alter `index.html`, alter `sw.js`, `tests/unit.test.js`, `tests/e2e.test.js`, `tests/harness.js`. `data/*.js` wandert vorher nach `data-src/legacy/` (Quelle für `convert-content.mjs`, die Pfade im Skript werden angepasst).
- Modify: `README.md` (Aufbau, `npm ci`, `npm test`, „Neue Version veröffentlichen“: `npm run release`, Version in `app/src/version.ts` und `app/public/changelog.json`, dann `main` pushen)

**Interfaces:**
- `npm run release`: `npm test` → `vite build` → Wurzel-Deploy-Dateien (`index.html`, `assets/`, `sw.js`, `changelog.json`, `manifest.webmanifest`, `icons/`) aus `dist/` in die Wurzel kopieren, alte `assets/` vorher löschen. Danach `node scripts/release.mjs --check`, das prüft, dass die Wurzel byte-gleich zu `dist/` ist.

- [ ] **Step 1:** `npm run release` und `git status` prüfen: Alte Dateien sind entfernt, der Build liegt in der Wurzel.
- [ ] **Step 2:** In der Wurzel einen statischen Server starten (Pfad `/G1-Trainer/` simulieren). Eine Playwright-Rauchprobe prüft: Startseite, Kinder, Spiele, Taktik, Offline-Neuladen.
- [ ] **Step 3:** Code-Review des ganzen Zweigs (superpowers:requesting-code-review) und unslop-Durchgang über alle UI-Texte. Befunde beheben, `npm test` grün.
- [ ] **Step 4:** Commit „Neue App v17 wird ausgeliefert“. Push auf den Zweig, dann `git push origin HEAD:main`.
- [ ] **Step 5:** Nach 2–3 Minuten `https://xiting0815.github.io/G1-Trainer/changelog.json` abrufen; Version 17 muss erscheinen.

## Phase F – Nach dem Umschalten: Skizzen-Pakete

### Task 21+: Schritt-Skizzen für Bestandsübungen (Pakete à ca. 15)

**Files:**
- Modify: `data-src/sketches/<paket>.json` (`{exerciseId: Sketch}`), `scripts/convert-content.mjs` (mischt Sketches ein)

Reihenfolge: zuerst die Übungen, die der Generator am häufigsten wählt (Häufigkeit aus 500 generierten Plänen, Halle zuerst), dann der Rest. Jede v1-Animation dient als Vorlage, ihre Keyframes werden zu 2–3 sinnvollen Schritten mit Pfeilen und Beschriftung.

Pro Paket:
- [ ] **Step 1:** `content.test.ts` erweitern: `Paket N: diese 15 IDs haben gültige sketch`. Ausführen → FAIL.
- [ ] **Step 2:** Skizzen schreiben, `node scripts/convert-content.mjs`, Test → PASS.
- [ ] **Step 3:** Screenshots aller 15 Skizzen als eine Übersichtsseite und dem Trainer per SendUserFile schicken. Seine Änderungswünsche einarbeiten.
- [ ] **Step 4:** Version +1, Changelog „Neue Skizzen für …“, `npm run release`, Commit, Push auf Zweig und `main`.
