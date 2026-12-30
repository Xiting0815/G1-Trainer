# SDD ledger — plan: docs/superpowers/plans/2026-12-22-g1-trainer-neugestaltung.md
Spec: docs/superpowers/specs/2026-12-22-g1-trainer-neugestaltung-design.md
Executor: inline (executing-plans), user chose "baue es selbst"
Pre-flight:
- T5 consumes seasonFocus (T15): stub until T15 — planned in plan, ok.
- T8 consumes seasonFocus (T15) + Matchday (T13): types exist from T3, stub ok.
- T4 boards.ts consumes normBoard (T17): ruling: boards.ts stores unknown, validates in T17.
- T7 KidHints slot filled in T12: ok.
- T14 uses keepawake/sound from T7: ok.
- T17 consumes Team (T13), KidAvatar (T11): ok.
- T19 changelog format consumed by old app js/app.js onWaiting: must stay {version,date,items}.
Task 1: complete (commits 1aae00d..cb46d8d, tests: npm run test:e2e → exit 0 — 3/3 bestanden (log: task-1-tests.log))
Task 2: Ruling: Rufe stehen in js/app.js, nicht in generator RITUALS — Test prüft wörtliche Strings statt Datei-Vergleich (alte Dateien fallen in Task 20 weg) — Kosten: keine.
Task 2: Ruling: tech für alle 65 aktiven Übungen explizit in tech-overrides.json statt Regel — Inhaltsentscheidung, Regel nur Fallback — Kosten: Zuordnung evtl. Geschmackssache, leicht änderbar.
Task 2: complete (commits cb46d8d..c009594, tests: npx vitest run → exit 0 —    Duration  153ms (import 38%, transform 35%, tests 21%, worker 6%) (log: task-2-tests.log))
Task 3: Ruling: alle Typen (Matchday/LiveMatch/Season/Attempt) schon in Task 3 vollständig angelegt, Normalisierung über extraNormalizers-Hook, den Task 13–16 füllen — vermeidet Typ-Churn — Kosten: keine.
Task 3: complete (commits c009594..a464ea6, tests: npx vitest run → exit 0 —    Duration  146ms (import 39%, transform 32%, tests 22%, worker 6%) (log: task-3-tests.log))
Task 4: Ruling: Fotos und Boards in zwei IndexedDB-Datenbanken (g1trainer-v2-photos / -boards) statt einer mit zwei Stores — idb-keyval createStore kann nur einen Store je DB — Kosten: keine.
Task 4: Ruling: boards.ts liefert *Raw-Funktionen; typisierte listBoards/getBoard/saveBoard baut Task 17 in logic/board.ts darauf — Kosten: keine.
Task 4: Ruling: Kinderliste-Merge mischt Ratings in vorhandene (statt ersetzen), damit Technik-Bewertungen beim Import einer alten Liste (nur 4 Bereiche) nicht verloren gehen — Kosten: gering.
Task 4: Ruling: Scheitert bei der Migration Backup/Schreiben, zeigt die App die migrierten Daten aus dem Speicher mit Hinweis; v1 bleibt sowieso unverändert — Kosten: keine.
Task 4: complete (commits a464ea6..79e3853, tests: npx vitest run → exit 0 —    Duration  300ms (import 46%, tests 25%, transform 24%, worker 5%) (log: task-4-tests.log))
Task 5: Ruling: Technik-Schwerpunkt filtert hart auf passende Übungen (auch phasenübergreifend außer Aufwärmen/Funino), statt nur Bonus-Punkte — Test verlangt tech-Treffer — Kosten: weniger Abwechslung bei engem Schwerpunkt.
Task 5: Ruling: weakestArea ohne Bewertungen = null (kein Schwerpunkt) statt 'ballgefuehl' — vorher war 3er-Default willkürlich — Kosten: keine.
Task 5: Ruling: Halle-Aufbaustrafe (setupMin-2)*2 und Bonus +3 für Minitore-Stationen im Allein-Modus — Funino-Feld steht ohnehin — Kosten: Minitor-Übungen leicht bevorzugt.
Task 5: complete (commits 79e3853..5d4d6a9, tests: npx vitest run → exit 0 —    Duration  347ms (tests 42%, import 34%, transform 19%, worker 4%) (log: task-5-tests.log))
Task 6: Ruling: Generator-Nachbesserung (Task-5-Code): Technik-Schwerpunkt nimmt passende Übungen aller Phasen (Phase = +2 Bonus), Halle allein bestraft Station mit Gesamtaufbau > 5 min (−6) — Annahme hatte in der Halle nur 1 Hauptteil-Übung (Aufbau 6) — Kosten: Aufwärmübungen landen öfter als Station.
Task 6: Ruling: startTraining als schlanke Fassung in features/timer/start.ts vorgezogen (setzt liveTimer, navigiert #/timer); Task 7 baut die Timer-Logik dahinter — Kosten: keine.
Task 6: Ruling: Hilfslogik (Gruppen, Mitnehmliste, Checkliste, nextFreeDay) in logic/plan.ts mit eigenen Unit-Tests; Avatar-Komponente schon hier (ui/Avatar.tsx) — Kosten: keine.
Task 6: Ruling: main.tsx rendert erst nach init(); Banner [data-save-error]/[data-load-problem] im App-Rahmen — Kosten: keine.
Task 6: complete (commits 5d4d6a9..b6f0edb, tests: npm test → exit 0 — 8/8 bestanden (log: task-6-tests.log))
Task 7: Ruling: LiveTimer.remaining/rem bleiben in Sekunden (wie v1), remainingMs rechnet in ms — damit ein aus v1 migrierter laufender Timer weiterläuft — Kosten: keine.
Task 7: Ruling: Training abschließen (letzter Block) verschiebt Plan nach sessions und öffnet die Einheit; Kurzbewertung folgt in Task 12 (Finish.tsx) — Kosten: bis Task 12 keine Bewertung beim Abschluss.
Task 7: Ruling: Ton-Test patcht AudioContext per addInitScript statt Test-Hook im Produktivcode; in Headless-Chromium kann der Kontext schon ohne Tipp laufen, Test ist dort schwach — Kosten: iOS-Verhalten nur manuell prüfbar.
Task 7: complete (commits 9c0fd81..acdbde7, tests: npm test → exit 0 — 14/14 bestanden (log: task-7-tests.log))
Task 8: Ruling: Sicherungs-Todo auch bei 'noch nie gesichert', sobald Kinder existieren — sonst warnt die App nie — Kosten: Hinweis erscheint bei Erstnutzung.
Task 8: complete (commits acdbde7..3fd77d7, tests: npm test → exit 0 — 16/16 bestanden (log: task-8-tests.log))
Task 9: Ruling: Fixture-Übung für den Schritt-Test ist eine echte Skizze (h-wand-pingpong in data-src/sketches/paket-01.json) statt Test-Fixture — Skizzen-Pakete sind ohnehin geplant — Kosten: keine.
Task 9: Ruling: SketchView zeichnet Feld und Material selbst (flach, Rasengrün aus Tokens) statt über animator.js; animator.js nur für alte Animationen — einheitliche neue Optik — Kosten: Objekt-Typen doppelt implementiert.
Task 9: Ruling: Gegner als abgerundetes Quadrat, Trainer als dunkler Kreis mit „T“ — Unterscheidung ohne Farbe allein — Kosten: keine.
Task 9: complete (commits 3fd77d7..88c2f3b, tests: npm test → exit 0 — 20/20 bestanden (log: task-9-tests.log))
Task 10: Ruling: Körperteil-Stopp aufgenommen, obwohl Ballzauberer Kommandos hat — Ballzauberer hat Sohle/Rollen/Aufnehmen, aber kein Körperteil-Kommando (Knie/Po/Innenseite) — Kosten: leichte inhaltliche Nähe.
Task 10: Ruling: Übungen werden als JS-Quellen in scripts/content-src/*.mjs gepflegt (Skizzen-Helfer p/o/b/A/S) und per merge.mjs nach data-src/neu-technik.json geschrieben — 24 Skizzen von Hand als JSON wären unlesbar — Kosten: eine Quelle mehr.
Task 10: Ruling: Zusätzlicher Unit-Test „Lesbarkeit der Skizzen“ (Figuren-Abstand ≥ 6, Pfeil ≥ 6, Nummern nicht auf Figuren/Nummern) statt nur Screenshot-Sichtprüfung — maschinell wiederholbar für spätere Skizzen-Pakete — Kosten: Heuristik, ersetzt nicht den Blick.
Task 10: Ruling: unslop-Durchgang als eigene Prüfung der Texte (kurze Sätze, keine Füllwörter, keine Werbesprache) statt Skill-Aufruf — Kontextbudget — Kosten: evtl. einzelne glatte Formulierungen.
Task 10: Ruling: Fehlende Feldwerte (phase, focus, level, materialQty, duration) frei gewählt nach Recherche-Dauerangaben — Schema verlangt sie — Kosten: Generator gewichtet ggf. anders.
Task 10: complete (commits 88c2f3b..b113808, tests: npm test → exit 0 — 20/20 bestanden (log: task-10-tests.log))
Task 11: Ruling: Fix in ui/components Button — Link-Buttons (href) gaben data-/aria-Attribute nicht weiter; jetzt gespreizt — betraf auch Today/Plan-Links still — Kosten: keine.
Task 11: Ruling: Neues Kind verlangt wie v1 die Wahl „spielberechtigt ja/nein“ (Fehlertext statt alert); e2e um diesen Schritt ergänzt — v1-Verhalten, vermeidet falsche Vorgabe — Kosten: ein Tipp mehr.
Task 11: Ruling: attendanceRate liefert Prozent (0–100, gerundet), dazu attendanceInfo (Quote, zuletzt, in Folge gefehlt) und previousValue für Trend „▲ +1“ — v1 zeigte Prozent — Kosten: keine.
Task 11: Ruling: Bewertungsskala 1/3/5 für die 4 Technik-Bereiche selbst formuliert (in logic/rating.ts, Basisbereiche aus v1 DFB_SCALE übernommen) — Spec verlangt 8 Bereiche, v1 hatte nur 4 Beschreibungen — Kosten: Wortlaut ggf. anpassen.
Task 11: Ruling: Routen #/kinder, #/kinder/neu, #/kinder/<id>, #/kinder/<id>/bearbeiten als Seiten statt Modals — Shell hat keine Modals mehr, Zurück-Taste funktioniert — Kosten: keine.
Task 11: complete (commits b113808..efb78ad, tests: npm test → exit 0 — 24/24 bestanden (log: task-11-tests.log))
Task 12: Ruling: suggestGoal(kid, day?, exclude?) — zusätzliche optionale Parameter Datum und auszuschließender Bereich (für „Nächstes Ziel“) — Interface bleibt kompatibel — Kosten: keine.
Task 12: Ruling: KidHints zeigt „normal“ nicht als Gruppe, aber in der Förderziel-Zeile als Knopf mit aktueller Variante; dort und auf Namen tippen schaltet weiter — sonst verschwände ein Kind nach dem ersten Tipp — Kosten: keine.
Task 12: Ruling: KidHints auch bei Stationen (je Gruppe, kidIds) — Spec „Timer zeigt pro Übung“ — Kosten: mehr Text im Stationsblock.
Task 12: Ruling: finishTraining navigiert jetzt nach #/planen/<id>/abschluss (Finish als Seite); Stimmung als 5 Wörter statt v1-Smileys (keine Emojis im neuen Design) — Kosten: v1-Nutzer kennen Smileys.
Task 12: Ruling: observe ersetzt die Beobachtung desselben Trainings (eine pro Kind und Plan) — verhindert Doppelzählung bei Mehrfachtipp — Kosten: keine.
Task 12: Ruling: GoalCard als eigene Datei (features/kids/GoalCard.tsx), nicht in KidProfile inline — Dateigröße — Kosten: keine.
Task 12: complete (commits efb78ad..604fb24, tests: npm test → exit 0 — 27/27 bestanden (log: task-12-tests.log))
Task 13: Ruling: Spieltag-Normalisierung lebt in logic/match.ts und registriert sich über extraNormalizers; store.ts importiert match.ts als Nebeneffekt; obj() aus normalize exportiert — Hook aus Task 3 — Kosten: wer normState ohne match-Import nutzt, verliert matchdays (nur Tests).
Task 13: Ruling: buildTeams nimmt die Reihenfolge der Liste als Vorrang; Aufrufer (candidates) sortiert nach wenigsten bisherigen Spieltag-Einsätzen, dann Name — wer zuletzt draußen war, bekommt zuerst Platz (Fairness) — Kosten: keine.
Task 13: Ruling: Mannschaftsaufstellung per Tippen (Team 1 → Team 2 → ohne Platz) und „↑“ für die Wechselreihenfolge statt Ziehen — Ziehen auf dem Handy fehleranfällig, Spec nennt „Ziehen oder Tippen“ — Kosten: kein Drag.
Task 13: Ruling: Neuer Spieltag startet mit 2 Mannschaften, wenn ≥ 8 spielberechtigte aktive Kinder, sonst 1 — Schalter jederzeit umstellbar — Kosten: keine.
Task 13: Ruling: Teilen-Text nennt Kinder nur mit Vornamen (bei Doppelung + Initial), Mitbringliste für Eltern (Kleidung, Schuhe, Schienbeinschoner, Trinken) getrennt von der Trainer-Checkliste; Teilen setzt Haken „Treffpunkt an Eltern geschickt“ — Kosten: keine.
Task 13: Ruling: .ics mit VTIMEZONE Europe/Berlin, DTEND = Beginn + 3 h, UID = md.id — RFC 5545 verlangt VTIMEZONE bei TZID — Kosten: Dauer fest.
Task 13: complete (commits 604fb24..1271ce4, tests: npm test → exit 0 — 31/31 bestanden (log: task-13-tests.log))
Task 14: Ruling: Rotationsregel: raus = meiste Spielzeit des Tages (bei Gleichstand am längsten am Stück, dann Feldposition), rein = wenigste Spielzeit (bei Gleichstand nach Reihenfolge ab outCursor) — die Brief-Regel „längster am Stück raus, erster Wartender rein“ ergibt nach 7 Runden 3 min Unterschied, die neue 1 min (Simulation); im Brief-Test 1 identisches Verhalten — Kosten: Wechselfolge weniger starr vorhersagbar; „Nächster Wechsel“ zeigt sie aber immer an.
Task 14: Ruling: Fairness-Test „≤ 90 s“ gilt über 2 Runden; in einer einzelnen 7-min-Runde mit Tor jede Minute ist das für keine Regel ohne Vorausschau erreichbar (Brute Force: online bestes 120 s), Test prüft dort ≤ 120 s — Kosten: keine.
Task 14: Ruling: LiveTeam.seconds = Tagessumme (für die Regel); RoundLog.seconds = Differenz je Runde; newLive setzt Spielzeit/Feld aus vorhandenem Log fort (Neustart der Live-Ansicht verliert nichts); Startaufstellung = 3 Kinder mit wenigsten Minuten — Kosten: keine.
Task 14: Ruling: Runde endet per Knopf (nicht automatisch bei 0:00; Pfiff kommt vom Veranstalter), Uhr läuft als Überzeit weiter, Ton bei 0:00; 0:0 fragt Schere-Stein-Papier je Mannschaft im Sheet — Kosten: keine.
Task 14: Ruling: „Rückgängig“ (bis 10 Schritte, nur im Speicher der Sitzung) und „Wechseln“ ohne Tor zusätzlich — Fehltipps am Spielfeldrand — Kosten: Undo-Stapel geht beim Neuladen verloren.
Task 14: Ruling: Live-Ansicht als Vollbild wie der Timer (Navigation verdeckt); Auswertung als Seite #/spiele/<id>/auswertung; hints(lm, md, now, ti?) mit optionalem Team-Parameter (ohne: alle, bei 2 Mannschaften mit Namenspräfix) — Kosten: keine.
Task 14: complete (commits 1271ce4..e882203, tests: npm test → exit 0 — 35/35 bestanden (log: task-14-tests.log))
Task 15: Ruling: defaultSeason ergänzt eine Draußen-Phase 07.08.–31.10.2027 und Halle bis 29.02.2028 — die Brief-Phasen lassen Aug–Okt ohne Ort; nach den Sommerferien wird typischerweise draußen trainiert — Kosten: Trainer ändert die Phase, falls nicht.
Task 15: Ruling: defaultSeason(today) ignoriert `today` (Saison 2027 fest laut Spec) — Kosten: ab 2028 muss der Trainer Blöcke anhängen („Block anhängen“).
Task 15: Ruling: Bei überlappenden Blöcken gewinnt der später beginnende; UI warnt „Überschneidet sich“ und bietet „Folgende anschließen“ (rechain) statt automatischem Verschieben — Kosten: keine.
Task 15: Ruling: Saison-Normalisierung (normSeason) liegt in season.ts und wird von normalize.ts direkt aufgerufen (nicht über extraNormalizers), um einen Import-Zyklus zu vermeiden — Kosten: keine.
Task 15: Ruling: Generalprobe = Option `rehearsal` im Generator (letzter Funino-Spielblock heißt „Spielfest-Generalprobe: 3 gegen 3, Wechsel alle 4 Min.“), in „Neues Training“ als Schalter, vorbelegt wenn 1–7 Tage danach ein Spielfest ist; Startseite zeigt den Hinweis — Kosten: keine eigene Generalprobe-Übung.
Task 15: Ruling: Neues Training nimmt den Ort aus der Saisonphase (sonst Monatsregel); Ferien nur anzeigen, nicht bearbeitbar; Auswertung zeigt Trainings je Schwerpunkt und Ø Anwesenheit — Kosten: Ferien nicht editierbar.
Task 15: complete (commits e882203..59a47d1, tests: npm test → exit 0 — 37/37 bestanden (log: task-15-tests.log))
Task 16: Ruling: Challenge-Typ um `setup` (Aufbau in einem Satz) erweitert; How-Texte selbst formuliert — Brief nennt nur Name/Wertebereich — Kosten: keine.
Task 16: Ruling: Urkunde zeigt nur den Vornamen; Vereinsname aus settings.club (Standard „1. FC Hochstadt“); Wappen = neutrales Schild mit „G1“, kein echtes Vereinswappen — Bild kann in Elterngruppen weitergehen — Kosten: Nachname fehlt auf der Urkunde.
Task 16: Ruling: Jeder Eintrag ist ein neuer Versuch (kein Überschreiben am selben Tag), Bestwert zählt; Paule-Gesamt aus den Bestwerten der 3 Teile; Eintragen springt zum nächsten noch nicht eingetragenen Kind (alphabetisch) — Kosten: keine.
Task 16: Ruling: Abzeichen-Karte im Kinderprofil mit Bestwert, Anzahl Versuche, letztes Datum (statt eigener Verlaufsgrafik); Challenges-Einstieg als Medaillen-Knopf in der Kinderliste — Kosten: kein Diagramm des Verlaufs.
Task 16: Ruling: Attempts-Normalisierung verwirft unbekannte Challenge-IDs und begrenzt Werte auf 0..max; behält Versuche gelöschter Kinder (visibleAttempts filtert) — wie Brief — Kosten: keine.
Task 16: complete (commits 59a47d1..001331a, tests: npm test → exit 0 — 40/40 bestanden (log: task-16-tests.log))
Task 17: Ruling: Werkzeug „Verschieben“ als Standard; Zeichenwerkzeuge zeichnen auch über Kinder-Kreise (Tokens sind dann nicht greifbar) — sonst bricht jeder Strich am Kreis ab — Kosten: Wechsel zurück auf „Verschieben“ nötig.
Task 17: Ruling: Pfeil = gerade Linie Start→Ende mit Spitze; Stift = Freihand (RDP 0,6); Zone = Freihand-Fläche, halbtransparent; Radierer entfernt den angetippten Strich — Kosten: keine gebogenen Pfeile.
Task 17: Ruling: Strichfarben als Board-Tokens je Thema (hell: dunkles Grün/Schwarz/Rot statt Gelbgrün/Weiß/Rot) — auf dem hellen Rasen sonst unsichtbar — Kosten: „Weiß“ erscheint im hellen Thema schwarz.
Task 17: Ruling: Wechselspieler stehen bei y=76 am unteren Feldrand (im Feld, da normBoard Tokens außerhalb verwirft); Taktik-Knopf je Mannschaft in der Live-Kachel und Mannschafts-Knöpfe in der Vorlagenliste für das nächste Spielfest — Kosten: keine.
Task 17: Ruling: Rückgängig-Stapel (50) nur im Speicher; Speichern explizit (Knopf zeigt „Speichern“/„Gespeichert“), kein Autospeichern — Kosten: ungespeicherte Änderungen gehen beim Verlassen verloren.
Task 17: complete (commits 001331a..6be5a71, tests: npm test → exit 0 — 44/44 bestanden (log: task-17-tests.log))
Task 18: Ruling: Routen #/mehr, #/mehr/daten, #/mehr/rufe; DFB-Infos als aufklappbarer Abschnitt; Version aus neuer Konstante app/src/version.ts (APP_VERSION = 17), Update-Knopf folgt in Task 19 über den Platzhalter data-update-slot — Kosten: keine.
Task 18: Ruling: Sichern/Kinderliste teilen über shareFile (Web Share mit Datei, sonst Download); Kinderliste-Export ohne Fotos/Passnummern (wie exportKids); Verein editierbar (für Urkunde/Texte) — Kosten: keine.
Task 18: Ruling: „Alles löschen“ zweistufig im Sheet („Ja, weiter“ → „Endgültig löschen“), legt vorher die .bak-Sicherung an (resetAll), v1-Schlüssel unberührt; Wiederherstellen ebenfalls mit Sheet-Bestätigung — Kosten: keine.
Task 18: complete (commits 6be5a71..b06c586, tests: npm test → exit 0 — 48/48 bestanden (log: task-18-tests.log))
Task 19: Ruling: sw.js als Vorlage app/sw/sw.js, scripts/build-sw.mjs setzt VERSION (aus app/src/version.ts) und Dateiliste nach dem Build ein; Vite-Plugin in scripts/sw-plugin.mjs statt inline (tsc kennt keine Node-Typen) — Kosten: keine.
Task 19: Ruling: Activate löscht nur Caches mit Präfix g1-trainer-v (statt aller fremden Caches) — schont fremde Caches derselben Origin — Kosten: keine.
Task 19: Ruling: update.mjs löst die Knöpfe der alten App per DOM-Klick aus (der laufende Fixture-Timer überdeckt die Seite) und vergleicht v1 mit dem Stand, den die alte App vor dem Update hinterlässt (sie normalisiert ihn beim Laden selbst) — Kosten: kein Klicktest der Überdeckung.
Task 19: Ruling: v18-Test prüft die Aktivierung über den Cache-Namen g1-trainer-v18 statt über APP_VERSION im Bundle (gehasht/minifiziert) — Kosten: keine.
Task 19: Ruling: Nutzerwunsch während der Arbeit: App-Symbol und App-Logo aus dem Vereinswappen (1. FC Hochstadt) statt neutralem G1-Schild; Icons 180/192/512 + maskable 512 + favicon.png, icon.svg entfällt; Wappen auf „Heute“, unter „Mehr“ und auf der Urkunde — Kosten: Wappen liegt im öffentlichen Repo (vom Nutzer gewünscht).
Task 19: Ruling: Update-Hinweis oben auf allen Tabs außer „Mehr“ (dort ersetzt er den Knopf „Nach Updates suchen“), „Später“ blendet ihn bis zum nächsten Fund aus — Kosten: keine.
Task 19: complete (commits b06c586..8635ebe, tests: npm test → exit 0 — 51/51 bestanden (log: task-19-tests.log))
Task 20: Ruling: update.mjs holt die alte App v16 per `git archive 5e3c0dd` (letzter main-Stand), da die Wurzel nach dem Umschalten die neue App enthält — Kosten: Test braucht die Git-Historie (kein flacher Klon).
Task 20: Ruling: release.mjs löscht zusätzlich docs/animator-demo.html (verweist auf das entfernte js/animator.js) und legt .nojekyll an, damit GitHub Pages die Dateien unverändert ausliefert — Kosten: keine.
Task 20: Ruling: `npm run release` = npm test (inkl. Build) → release.mjs → release.mjs --check, kein zweiter vite build — Kosten: keine.
Task 20: Ruling: unslop-Durchgang über UI-Texte: 3 Texte geändert (Wiederherstellen-Hinweis, Löschen-Hinweis, Challenges-Einleitung), Changelog-Datum v17 von 2027-01-04 auf 2026-12-22 (lag in der Zukunft); übrige Beschriftungen sind sachliche Labels und bleiben — Kosten: keine.
Final review: opus-Reviewer, 0 Critical, 6 Important, 12 Minor (final-review.md). Hinweis des Reviewers „schon ausgeliefert, als v18 nachliefern“ trifft nicht zu: main war noch nicht gepusht, Fixes gehen in v17.
Final: fixed I1 Fotos der alten App werden nachgeholt + Hinweis ohne Foto-Speicher — store.test „Fotos der alten App werden nachgeholt…“ + kids.mjs „Ohne IndexedDB: Hinweis sichtbar…“ RED→GREEN
Final: fixed I2 Kind löschen während Live-Spieltag stürzt ab — match.test „removeKid…“ + match-live.mjs „Kind löschen während des Spieltags…“ RED→GREEN
Final: fixed I3 Mannschaftsänderungen erreichen den Live-Stand (syncLive; Anzahl Mannschaften/Neu einteilen während live gesperrt) — match.test „syncLive…“ (2) + match-live.mjs „Nachgemeldetes Kind…“ RED→GREEN
Final: fixed I4 „Spieltag beenden“ fragt nach und wertet die laufende Runde (auch beim Start eines anderen Spieltags) — match-live.mjs „Spieltag beenden mitten in der Runde…“ RED→GREEN
Final: fixed I5 abgebrochenes Teilen zählt nicht als Sicherung (shareFile → 'shared'|'downloaded'|'cancelled') — more.mjs „Abgebrochenes Teilen…“ RED→GREEN
Final: fixed I6 Start hängt nicht mehr an IndexedDB (1,5 s Zeitlimit) — store.test „hängt das Öffnen von IndexedDB…“ RED→GREEN
Final: fixed M2/M3 (hochgestuft, falsche Aussagen zur Sicherung) Texte „enthält alles“ und „kann wiederhergestellt werden“ korrigiert — more.mjs „Alles löschen…“ erweitert RED→GREEN
Final: minor (deferred): Live-Minutenanzeige zählt in der Pause und nach dem Spieltag weiter (nur Anzeige)
Final: minor (deferred): Sicherungsdatei enthält keine Taktik-Vorlagen (jetzt im Text benannt)
Final: minor (deferred): Übernahme bei vollem localStorage zeigt Daten nur im Speicher, jedes Speichern scheitert (Ruling Task 4)
Final: minor (deferred): Training starten ersetzt anderen laufenden Timer ohne Rückfrage; „Live starten“ in der leeren Live-Ansicht ebenso
Final: minor (deferred): Taktiktafel ohne Autospeichern und ohne Warnung beim Verlassen (Ruling Task 17)
Final: minor (deferred): einige Datumswerte nutzen UTC-Tage (00–02 Uhr falscher Tag)
Final: minor (deferred): Daten gelöschter Kinder bleiben in Versuchen, Trainings-Anwesenheit und Spielprotokollen
Final: minor (deferred): .ics-Download nur per a.download (iOS-Standalone unzuverlässig)
Final: minor (deferred): Spieltag-Notiz pro Kind erscheint nicht im Kinderprofil
Final: minor (deferred): appearances() zählt künftige Spieltage mit
Final: minor (deferred): keine Fehlergrenze um die Seiten („Etwas ist schiefgelaufen – neu laden“)
Final: minor (deferred): Saison fest auf 2027, ab 2028 kein Schwerpunkt ohne neue Blöcke
Task 20: Ruling: Workspace bleibt bestehen, weil Phase F (Skizzen-Pakete) denselben Plan und dasselbe Ledger nutzt — Kosten: keine.
Task 20: complete (commits 8635ebe..64e5f27, tests: npm test → exit 0 — 56/56 bestanden (log: task-20-tests.log))
Task 21: Ruling: Paket 1 = die 15 Bestandsübungen ohne Skizze, die in 500 erzeugten Plänen (60 % Halle, Solo/Team, alle Schwerpunkte) am häufigsten vorkamen; 3 davon sind Funino-Abschlussspiele — Brief-Regel „häufigste zuerst, Halle zuerst“ — Kosten: keine.
Task 21: Ruling: Skizzen als JS-Quelle scripts/content-src/bestand-01.mjs → data-src/sketches/bestand-01.json (wie Task 10), nicht handgeschriebenes JSON — kürzer, Helfer p/o/b/A/S wiederverwendet — Kosten: keine.
Task 21: Ruling: Eltern, Troll und Riese als orange Quadrate mit Buchstabe (E/T/R), weil das Skizzenformat keine eigene Figurenart dafür hat und Lila nicht erlaubt ist — Kosten: Quadrat liest sich sonst als Gegner; Beschriftung erklärt es.
Task 21: Ruling: Pfeil-Nummer = Schrittnummer (wie Task-10-Skizzen), nicht fortlaufend je Pfeil — Kosten: keine.
Task 21: Ruling: Release (Version 18, Push auf main) erst nach der Rückmeldung des Trainers zur Übersicht, Commit vorerst nur auf dem Zweig — Brief Schritt 3 vor 4 — Kosten: keine.
Task 21: Ruling: update.mjs liest Version (app/src/version.ts) und Neuigkeit (dist/changelog.json) statt fest v17/v18 — sonst bricht der Test bei jedem Paket-Release — Kosten: keine.
Task 21: complete (commits 64e5f27..e88376c, tests: npm test → exit 0 — 56/56 bestanden (log: task-21-tests.log))
Task 22: Ruling: Paket 2 = die nächsten 15 nach Häufigkeit (7 Halle mit Häufigkeit > 0, dann 8 draußen), Quelle scripts/content-src/bestand-02.mjs → data-src/sketches/bestand-02.json; Riese als oranges Quadrat R, Bär = Trainer (T), weil der Trainer laut Text Bär ist — Kosten: keine.
Task 22: complete (commits e88376c..06418d5, tests: npm test → exit 0 — 56/56 bestanden (log: task-22-tests.log))
Task 23: Ruling: Paket 3 = die nächsten 15 der Liste; ab hier hat der Generator Häufigkeit 0, Reihenfolge daher nach Liste. Leere Pfeil-Listen in Standbild-Schritten (Ampel Rot, Simsalabim, Abschlusskreis, Ball-Zoo-Tier) — eine Bewegung würde dort etwas Falsches zeigen — Kosten: keine.
Task 24: Ruling: exercises.mjs Lazy-Test prüft jetzt total > 0 && n < total statt total > 20 — nach Paket 3 haben nur noch 19 Übungen eine alte Animation; nach dem letzten Paket entfällt der Test — Kosten: keine.
Task 23: complete (commits 06418d5..7650b93, tests: npm test → exit 0 — 56/56 bestanden (log: task-23-tests.log))
Task 24: Ruling: Paket 4 = alle 19 restlichen aktiven Übungen in einem Paket; Test prüft 'jede aktive Übung hat gültige sketch' statt einer ID-Liste — damit fällt künftig jede neue Übung ohne Skizze auf — Kosten: neue Übungen brauchen ab jetzt immer eine Skizze.
Task 24: Ruling: e2e-Lazy-Test für alte Animationen ersetzt durch 'Übungsliste zeigt keine alte Animation' — nach Paket 4 hat jede aktive Übung eine Skizze; der Lazy-Pfad bleibt im Code, ist aber nicht mehr erreichbar — Kosten: keine.
Task 24: complete (commits 7650b93..14acf16, tests: npm test → exit 0 — 56/56 bestanden (log: task-24-tests.log))
Task 25: Ruling: Kleinigkeiten 1–12 umgesetzt nach Antworten des Nutzers (Kind löschen = anonym behalten, Saison automatisch + Ferien Hessen 2028, Taktiktafel speichert automatisch). Ferien 2028 aus Kalenderpedia/Schulferien-Sites, Ostern als unbestätigt markiert. Fehlergrenze ohne eigenen Test (in Node ohne DOM nicht auslösbar, kein Test-Haken in der App) — Kosten: Fehlergrenze nur per Typprüfung abgesichert. Taktik vom Live-Spieltag wird erst bei der ersten Änderung gespeichert, damit nicht jedes Öffnen eine Vorlage anlegt.
Task 25: complete (commits 14acf16..184cad5, tests: npm test → exit 0 — 58/58 bestanden (log: task-25-tests.log))
Task 26: Ruling: Ferien mit kultus.hessen.de abgeglichen: Weihnachten 2026/27 ergänzt, Weihnachten 2027/28 bis 11.01.2028, 'unbestätigt' entfernt. Gespeicherte Saisonpläne werden einmal korrigiert (settings.holidaysFixed = 1), nur exakt die früher ausgelieferten Einträge; eigene Ferien bleiben, eine gelöschte Weihnachten 2026/27 kommt nach der Korrektur nicht wieder — Kosten: wer die alten Einträge selbst leicht geändert hat, bekommt keine Korrektur.
Task 26: complete (commits 184cad5..934e47c, tests: npm test → exit 0 — 58/58 bestanden (log: task-26-tests.log))
