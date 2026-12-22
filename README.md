# G1 Trainer – 1. FC Hochstadt

Trainings-App für die Bambini (G-Jugend) des 1. FC Hochstadt. Läuft auf Handy und Tablet, auch offline, und speichert alles nur auf dem Gerät.

App: https://xiting0815.github.io/G1-Trainer/ – auf dem Handy „Zum Home-Bildschirm“ hinzufügen.

## Was die App kann
- **Heute:** nächstes Training oder Spielfest, offene Bewertungen, fällige Sicherung.
- **Planen:** Training für Halle oder draußen mit wählbarem Technik-Schwerpunkt (Dribbling, Annahme, Schuss, Überblick), Saisonplan mit Blöcken, Ferien und Spielfest-Generalprobe, Übungsbibliothek mit Schritt-Skizzen, Timer mit Rufen und Signal.
- **Kinder:** Bewertung in vier Bereichen, Förderziel pro Kind mit Hinweisen im Training, Challenges mit Bronze/Silber/Gold und Urkunde.
- **Spiele:** Spieltag mit 1 oder 2 Mannschaften (3 gegen 3 plus 2 Wechsel), Rotation nach Spielzeit, Feldwechsel, Auswertung der Minuten pro Kind, Kalendertermin und Elterntext, Taktiktafel mit Kinderfotos zum Zeichnen.
- **Mehr:** Thema hell/dunkel, Rufe, Material, Sicherung und Kinderliste teilen, Import, Updates.

Fotos und Passnummern bleiben auf dem Gerät. Die geteilte Kinderliste enthält sie nicht.

## Aufbau
- `app/` – Quelltext (Vite, Preact, TypeScript). `app/src/content/` Übungen und Inhalte, `app/src/logic/` Rechenlogik, `app/src/features/` Bildschirme, `app/src/state/` Speicher.
- `app/sw/sw.js` – Vorlage des Service Workers, `scripts/build-sw.mjs` setzt Version und Dateiliste ein.
- `data-src/` – Quellen der Übungen (`legacy/` = Übungen der alten App, `sketches/` = Schritt-Skizzen); `node scripts/convert-content.mjs` erzeugt daraus `app/src/content/exercises.json`.
- Wurzel (`index.html`, `assets/`, `sw.js`, `changelog.json`, `manifest.webmanifest`, `icons/`) – fertiger Build, den GitHub Pages ausliefert. Nicht von Hand ändern.
- `docs/` – DFB-Konzept, Spezifikation und Plan.

## Entwickeln
```bash
npm ci
npm run dev
npm test
```
`npm test` führt die Unit-Tests (Vitest) und die Browser-Tests (Playwright, Port 8199, Update-Test auf 8198) aus.

## Neue Version veröffentlichen
1. Version in `app/src/version.ts` hochzählen.
2. In `app/public/changelog.json` vorne einen Eintrag mit derselben Version und kurzen Punkten ergänzen – den zeigt die App beim Update.
3. `npm run release` – testet, baut und legt den Build in die Wurzel.
4. Committen und `main` pushen. Installierte Apps zeigen dann „Neue Version bereit“.

## GitHub Pages
Settings → Pages → *Deploy from a branch* → **main** / **(root)**.
