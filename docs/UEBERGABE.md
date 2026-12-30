# Übergabe G1 Trainer (Stand 30.12.2026, Version 27)

Diese Datei fasst zusammen, was in der ersten Arbeitssitzung entschieden wurde. Wer an der App weiterarbeitet, liest sie zuerst.

## Die App

Offline-Web-App (PWA) für das Bambini/G1-Team des 1. FC Hochstadt (Vereinsfarben Lila/Weiß). Der Trainer nutzt sie auf dem Handy:

- Training planen
- Timer am Platz
- Kinder bewerten und fördern
- Spieltage mit Live-Wechseln
- Saisonplan, Challenges, Taktiktafel

- Live: https://xiting0815.github.io/G1-Trainer/ (GitHub Pages aus `main`, Wurzelverzeichnis)
- Arbeitszweig: `claude/practical-einstein-cp93xk`
- Design: `docs/superpowers/specs/2026-12-22-g1-trainer-neugestaltung-design.md`
- Plan: `docs/superpowers/plans/2026-12-22-g1-trainer-neugestaltung.md` (Aufgaben 1–26 erledigt)
- Alle Abwägungen je Aufgabe: `docs/superpowers/protokoll-neugestaltung.md` (Zeilen mit „Ruling“)
- Datenmodell: `docs/SCHEMA.md`, DFB-Hintergrund: `docs/DFB-KONZEPT.md`, Übungsrecherche: `docs/recherche/`

## Regeln des Trainers

- **Erst fragen, dann bauen.** Vor neuer Arbeit alle Fragen stellen, bis zu 90 % klar ist, was gewünscht ist.
- **Veröffentlichen:** Größere Pakete erst nach „Passt, veröffentlichen“. Kleine, klar beauftragte Korrekturen werden direkt veröffentlicht. Am Ende geht alles nach `main`.
- **Datenschutz** (das Repository ist öffentlich):
  - Keine Kindernamen, Geburtsdaten, Passnummern oder Fotos ins Repository. Tests nutzen erfundene Namen.
  - Fotos und Passnummern bleiben auf dem Gerät und fehlen im Export „Kinderliste teilen“.
  - Import-Dateien des Trainers nur in temporäre Ordner, nie ins Repository.
- **Alte Speicherstände nie ändern oder löschen:** `g1trainer.v1`, `g1trainer.v1.photos` und `.bak`. Die neue App speichert unter `g1trainer.v2`.
- **Texte:** sachlich, kurz, Deutsch, keine Werbesprache und keine Emojis in der Oberfläche.

## Technik

- Vite 8 (Quelle `app/`, Ausgabe `dist/`), Preact mit Signals, TypeScript strict.
- Speicher: localStorage `g1trainer.v2`. Fotos und Taktik-Vorlagen liegen in IndexedDB (idb-keyval).
- Ordner:
  - `app/src/logic/`: Regeln, testbar ohne Oberfläche
  - `app/src/features/`: Seiten
  - `app/src/state/`: Speicher, Normalisierung, Sicherung
- Version: `app/src/version.ts` (APP_VERSION), Neuigkeiten: `app/public/changelog.json` (neuester Eintrag oben).

Befehle:

```bash
npm run build
```

```bash
npm test
```

```bash
npm run release
```

- `npm run build` immer statt `npx vite build`.
- `npm test`: Unit-Tests (Vitest, `tests/unit`) und Browser-Tests (Playwright, `tests/e2e/*.mjs` über `run.mjs`).
- `npm run release`: Tests, Build, dann `dist/` in die Wurzel kopieren und prüfen.

Ablauf einer Veröffentlichung:

1. Version erhöhen und Changelog-Eintrag ergänzen.
2. `npm run release`.
3. Commit auf den Arbeitszweig, Push des Zweigs und `git push origin HEAD:main`.
4. Nach etwa 2 Minuten prüfen, ob `sw.js` live die neue Cache-Version `g1-trainer-vNN` meldet.

Stand: 751 Unit-Tests und 69 Browser-Tests, alle grün. Browser-Tests lassen sich mit `E2E_PORT` in Teile auf verschiedenen Ports aufteilen.

## Übungen und Skizzen

- Alle 89 aktiven Übungen haben eine Schritt-Skizze. Ein Unit-Test schlägt fehl, wenn eine neue Übung ohne Skizze dazukommt.
- Skizzen werden als JS gepflegt: `scripts/content-src/bestand-0N.mjs` erzeugt `data-src/sketches/*.json`. Danach führt `node scripts/convert-content.mjs` alles in `app/src/content/exercises.json` zusammen.
- Lesbarkeitsregeln, ebenfalls per Test geprüft:
  - Figuren mindestens 6 auseinander
  - Pfeile mindestens 6 lang
  - Schritt-Nummern mindestens 4,5 von Figuren und anderen Nummern entfernt
- Schwerpunkte des Trainers: Schusstechnik, Annahme, Überblick im Spiel, Dribbling.

## Entscheidungen nach der Neugestaltung (Versionen 18–24)

- **v18–v21:** Skizzen-Pakete 1–4 für alle Bestandsübungen.
- **v22 (Kleinigkeiten aus der Gesamtprüfung):**
  - **Kind löschen:** Anwesenheit, Challenge-Versuche und Notizen werden gelöscht. Die Spielminuten bleiben in der Auswertung als „ehemaliges Kind“.
  - **Saison:** Sie läuft beim Start automatisch etwa ein halbes Jahr weiter. Draußen ist von März bis zu den Sommerferien und danach bis Oktober, Halle von November bis Februar. Bekannte Ferien werden ergänzt, selbst gelöschte kommen nicht wieder.
  - **Taktiktafel:** speichert automatisch, der Speichern-Knopf ist weg.
  - Die Sicherungsdatei enthält die Taktik-Vorlagen.
  - Spieltag-Notizen erscheinen im Kinderprofil.
  - Rückfrage, bevor ein laufender Timer oder Live-Spieltag ersetzt wird.
  - Spielminuten stehen in der Pause still.
  - Der Kalender-Export läuft über das Teilen-Menü.
  - Fehlerseite statt leerer Seite.
- **v23:** Schulferien Hessen nach kultus.hessen.de/schulsystem/ferien/ferientermine (2026/27 bis 2028/29). Gespeicherte Saisonpläne werden einmal korrigiert (`settings.holidaysFixed = 1`).
- **v24:** Kinderliste bei langen Namen: Der Name bricht um, Förderziel und Anwesenheit bleiben einzeilig.

- **v25 (Einzeltraining, veröffentlicht am 30.12.2026):**
  - 5 Minuten nach der Begrüßung für Ballgefühl oder Koordination, drei Gruppen nach Note (1–2, 3, 4–5). Zeit kommt von Station(en) und Spiel.
  - Texte der Übungen in `app/src/content/drills.ts`, Bewegungen in `app/src/features/drills/motions.ts` (Maße in cm, Hilfen `sole`, `inside`, `outside` setzen den Fuß genau an den Ball). `rig.ts` rechnet Knie, Übergänge und Abstände, `scene.ts` zeichnet die 3D-Figur mit three.js und wird erst bei Bedarf geladen. `tests/unit/drills.test.ts` prüft, dass Schuh und Bein nicht im Ball stecken und Füße auf dem Boden stehen. 
  - Ballgefühl und Koordination sind Förderziele. Nach 3× „klappt“ schlägt die App die nächste Note vor.
  - Entwurf: `docs/superpowers/specs/2026-12-30-einzeltraining-design.md`
- **v26 (Förderziele im Trainingsplan):**
  - Je Übung und beim Einzeltraining steht „Passt zum Förderziel: …“, darunter „Ohne passende Übung: …“. Nur Anzeige, „Tauschen“ wählt wie bisher (Entscheidung des Trainers).
  - Vor der Anwesenheit zählen alle aktiven Kinder, danach nur die anwesenden. Bei abgeschlossenen Trainings erscheint die Anzeige nicht.
  - Regel: `goalFits` und `planGoals` in `app/src/logic/rating.ts`.
  - Gleiche Vornamen: `kidName` (`app/src/ui/kidName.ts`) hängt den Anfangsbuchstaben des Nachnamens an. Urkunde und Teilen-Text bleiben wie bisher.
  - Codex-Review: Doppelte Kinder in Anwesenheit und Gruppen werden beim Laden bereinigt. Bewusst offen: Ein beschädigter Plan ohne Ablauf wird beim Laden ohne Hinweis verworfen.
- **v27 (30 weitere Einzelübungen, veröffentlicht am 30.12.2026):**
  - Je 6 Übungen für Laufen, Schuss, Annahme, Überblick und Dribbling, zwei pro Stufe. Liste von Marc am 30.12.2026 bestätigt. Laufen ist jetzt Förderziel.
  - Bewegungen in `features/drills/technik.ts`, Bausteine (Laufschritt, Dribbling, Schuss, Drehen) in `moves.ts`. `Motion` kann jetzt: `cut` (läuft einmal durch), `follow` (Kamera geht mit), `at` (Bildmitte), `props` (Hütchen, Minitor, Wand, Linie, Markierung), `spin`. `cue` an einem Bild zeigt, was der Trainer zeigt und was das Kind ruft, `hit` steuert den Ballkontakt.
  - Alle sieben Bereiche haben Einzeltraining. Die Note erhöht sich nach 3× „klappt“ jetzt auf Vorschlag auch in den Technikbereichen.
- **v28 (Trainingsübungen in 3D, veröffentlicht am 30.12.2026):**
  - Alle 89 aktiven Übungen haben einen 3D-Ablauf auf Übungsseite und im Timer (dort zum Aufklappen, höchstens einer offen). Die Skizze bleibt über „Von oben“, als Vorschaubild in der Liste und als Ersatz, wenn 3D nicht läuft.
  - Bewegungen stehen in `app/src/content/plays/` als Kurzschrift je Kind (Erklärung oben in `app/src/features/pitch/script.ts`). Feld, Geräte und Schritttexte kommen aus der Skizze.
  - `play.ts` rechnet den Ablauf einmal durch (Laufen, Pässe, Ausweichen), `pitch3d.ts` zeichnet mit three.js, `PitchView.tsx` ist die Bedienung, `Ablauf.tsx` lädt alles erst bei Bedarf.
  - `tests/unit/plays.test.ts` prüft je Übung: Schritte lang genug, keine Kinder ineinander oder in Hütchen, keine Sprünge. Neue Übung mit Skizze braucht auch einen Ablauf.
  - Musterseite zum Ansehen aller Abläufe: `app/muster/` (nicht Teil der App).

## So wirkt die Bewertung (dem Trainer so erklärt)

- **Förderziel je Kind:** Die App schlägt den schwächsten Bereich aus Technik, Ballgefühl, Koordination und Laufen vor, „Ziel setzen“ übernimmt ihn. Das ist das Schild in der Kinderliste.
- **Timer:** Bei jeder Übung zeigt er, wer sie leichter macht (Note 1–2) und wer schwerer (Note 4–5), dazu die Zurufe zu passenden Förderzielen.
- **„Zu zweit“:** Gruppen nach Förderziel.
- **Abschluss nach dem Training:** Für jedes Kind wird beobachtet, ob es klappt oder ob es noch übt. Nach 3× „klappt“ schlägt die App das nächste Ziel vor.
- **Wenig Einfluss:** Den Schwerpunkt bestimmt der Saisonplan. Der Notenschnitt der Mannschaft setzt nur die Stufe leicht, mittel oder schwer. Einen eigenen Plan pro Kind gibt es nicht.

## Offen

- Weitere Ideen nur nach Rückfrage beim Trainer.
