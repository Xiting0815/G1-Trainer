# G1 Trainer – 1. FC Hochstadt ⚽

Trainings-App für die Bambini (G-Jugend) nach DFB-Empfehlungen – für Handy und Tablet, funktioniert offline.

## Funktionen
- **Training im Voraus planen** – Halle (60′) oder draußen (90′), Datum (Standard: nächster freier Mittwoch).
  - *Allein:* freies Training & Aufbau → Begrüßung mit Ruf → 1 Station mit allen → Funino lernen → Funino 3:3 → Abschlusskreis mit Ruf.
  - *Zu zweit (mit 2. Trainer):* 3 Stationen im Wechsel (Gruppen A/B/C) + Funino-Abschluss.
  - Schlägt nur Übungen vor, für die das Material da ist, Leistungsstand, Favoriten, zuletzt gemachte Übungen; Funino-Lernweg in 4 Schritten.
  - „Mitnehmen“-Liste mit Mengen, Aufbau-Checkliste, „Heute im Blick“, Geburtstage, „♻️ Letztes Training nochmal planen“.
- **Trainingsmodus (Timer)** – große Uhr, Phasenfarben, Rufe groß, Stationsrotation, lautes Signal mit Vorwarnung,
  Display bleibt an, **Stand übersteht Neuladen/App-Wechsel**, Anwesenheit & neues Kind direkt im Timer.
- **Kinder (nur G1)** – Foto, Name, Jahrgang, spielberechtigt, Leistung in 4 Bereichen (1–5) mit **Entwicklungs-Historie**,
  datierte Notizen, Anwesenheitsquote; Schnell-Bewertung beim Abschließen eines Trainings.
- **65 Übungen** (Halle, draußen, Funino-Lernweg, Verteilen, Extras) mit animierten Skizzen; Schwerpunkt „Verteilen statt Haufen“ mit Coaching-Rufen.
- **Daten** bleiben auf dem Gerät: Sicherung/Kinderliste teilen (WhatsApp, Mail), automatische Sicherung vor Import/Löschen.

## Aktivieren (GitHub Pages)
Settings → Pages → *Deploy from a branch* → **main** / **(root)**. App: `https://xiting0815.github.io/G1-Trainer/`
→ auf dem Handy „Zum Home-Bildschirm“.

## Technik
HTML/CSS/JavaScript ohne Build. `data/` = Übungen (Format `docs/SCHEMA.md`, `retired: true` blendet aus),
`docs/DFB-KONZEPT.md` = DFB-Recherche. Versionierung siehe „Neue Version veröffentlichen“.

## Tests
- `node tests/unit.test.js` – Datenhaltung (Import-Bereinigung, Sicherungen, Fotos, Export-Zeitpunkt).
- `node tests/e2e.test.js` – Browser-Tests mit Playwright (startet selbst einen Server auf Port 8199):
  XSS-Schutz im Timer, Ton nach Neuladen, stabile Gruppen, Aufbau-Text im Allein-Modus,
  Animationen hinter dem Timer, verzögertes Laden der Übungsliste, kompletter Ablauf, Update-Ablauf, Offline-Start.

## Neue Version veröffentlichen
1. `window.APP_VERSION` in `js/version.js` und `VERSION` in `sw.js` um 1 erhöhen (gleiche Zahl).
2. In `changelog.json` oben einen Eintrag mit 2–4 Stichpunkten ergänzen.
3. Nach `main` pushen. Die App lädt die neue Version im Hintergrund und zeigt „🆕 Update verfügbar“
   (oder unter „Mehr“ → „Nach Updates suchen“); aktiv wird sie erst nach „Jetzt aktivieren“.
