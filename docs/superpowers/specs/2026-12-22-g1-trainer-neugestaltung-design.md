# G1 Trainer – Neugestaltung (Design)

Stand: 22.12.2026 · Grundlage: Gespräch mit dem Trainer (G1, 1. FC Hochstadt) und drei Recherchen in `docs/recherche/`.

## 1. Absicht und Warum

Der Trainer betreut die G1 (Jahrgang 2020, ca. 8 Kinder, Bambini) meist **allein**. Ab Januar 2027 spielt die Mannschaft im Spielbetrieb **Funino 3 gegen 3 auf 4 Minitore** (HFV, Kreis Hanau). Bis ca. März wird in der **Halle** trainiert (60 min), danach wieder **draußen** (90 min).

Die heutige App (Vanilla-JS-PWA, ~3.800 Zeilen) funktioniert, aber laut Trainer:
- wirkt sie **billig, altmodisch und „KI-mäßig“** (Lila-Verlauf, Farben),
- sind die **Trainings in der Halle teilweise zu aufwendig** (Aufbau),
- sind die **Animationen teils schwer verständlich** (Endlosschleife ohne Erklärung),
- kann sie **keine Spiele/Turniere** aufnehmen.

Er wünscht sich zusätzlich gezielte Verbesserung von **Schusstechnik, Ballannahme, Überblick im Spiel und Lauf mit dem Ball** sowie eine schnellere, **individuelle Förderung** einzelner Kinder.

Ziel: Aus dem Trainings-Planer wird ein **professioneller Saison-Begleiter** – Training, Spieltag, Entwicklung jedes Kindes – der in der Halle in 3 Sekunden ablesbar ist.

## 2. Ziele, Nicht-Ziele, Anti-Ziele

**Ziele**
1. Komplett neue Oberfläche in **Design-Richtung C** (siehe §5), professionell, ruhig, ohne Verläufe/Glow.
2. **Startseite „Heute“**: nächstes Training oder nächster Spieltag auf einen Blick (Schwerpunkt, Aufbauzeit, Material, Kinder, Start).
3. **Technik-Schwerpunkte** Schuss · Annahme · Überblick · Lauf mit dem Ball: beim Planen wählbar; ~24 neue, kurze Übungen (international recherchiert).
4. **Hallentauglich**: jede Übung hat eine Aufbauzeit; in der Halle bevorzugt die App schnelle Aufbauten.
5. **Verständliche Skizzen**: Übungen werden in **2–3 nummerierten Schritten** mit Pfeilen gezeigt (statt einer Endlosschleife).
6. **Spieltag-Modus** nach HFV-/Hanau-Regeln (Spielfest, Teams, Rotation, Spielzeit pro Kind, Feldwechsel ohne Tabelle).
7. **Saisonplan** mit 3–4-Wochen-Blöcken je Schwerpunkt, Hallen-/Draußen-Phasen, Spielfest-Terminen, Hessen-Ferien.
8. **Individuelle Förderung** (nur im Training, **keine Eltern-Hausaufgaben**): ein Förderziel pro Kind, Variante je Kind im Timer, 1-Tipp-Beobachtung.
9. **Kinder-Challenges** mit Abzeichen (Bronze/Silber/Gold, angelehnt an das DFB-Paule-Schnupper-Abzeichen), eigener Fortschritt, keine Rangliste.
10. **Draußen** gleichwertig: 90-min-Vorlagen, Rasen-Übungen, helle Variante bei Sonne.

**Nicht-Ziele**
- Kein Server, kein Konto, keine Synchronisation zwischen Geräten (Export/Import bleibt).
- Keine Eltern-Zu-/Absagen, kein Live-Turnierplan für Eltern.
- Kein Android-/iOS-Store-App, kein Homescreen-Widget.
- G2 kommt nicht zurück (App ist nur für die G1).

**Anti-Ziele** (wäre ein Misserfolg, auch wenn es technisch läuft)
- Datenverlust beim Umstieg (Kinder, Verlauf, Fotos, Passnummern, Bewertungen).
- In der Halle schlechter bedienbar als heute (Timer, Display-an, Neuladen-Festigkeit).
- Ergebnis-/Tabellen-Denken bei Bambini (Spieltag zeigt keine Tabelle, keine Ranglisten zwischen Kindern).
- Wieder „KI-Look“: Verläufe, Glow, Emoji-Flut, Lila-Flächen.
- Kinderdaten im öffentlichen Repository.

## 3. Rahmenbedingungen

- **Nutzung**: Handy (Hauptgerät) und Tablet, im Hochformat; in der Halle mit Kindern drumherum, wenige Sekunden Blickzeit.
- **Offline-first**: muss in der Halle ohne Netz funktionieren; Daten nur lokal (heute `localStorage` Key `g1trainer.v1`, Fotos `g1trainer.v1.photos`).
- **Hosting**: GitHub Pages, `https://xiting0815.github.io/G1-Trainer/` – **gleicher Origin muss bleiben**, sonst sind die lokalen Daten weg.
- **Öffentliches Repo**: keine Namen, Passnummern, Fotos im Code/Commits.
- **Fachlich**: DFB-Kinderfußball-Prinzipien (Spielen statt Drill, kein Anstellen, keine Strafen, viele Ballkontakte, Spielgeschichten); Spieltag nach **HFV-Durchführungsbestimmungen 2026/27 + Kreis Hanau** (Details `docs/recherche/spieltag-hfv.md`).
- **Material** des Trainers: Hütchen, Bälle (1/Kind), 4 Minitore, Leibchen, Reifen, Stangen; Halle zusätzlich Langbänke, Matten, kleine Kästen.
- Vorhandene **Inhalte bleiben**: ~65 aktive Übungen (inkl. Funino-Lernweg, Verteilen), Rufe (Begrüßung „Eins, zwei, drei – Hochstadt ist dabei!“, Abschluss „1, 2, 3, 4 – Lila, Weiß, das sind wir! …“), DFB-Konzept.

## 4. Ansätze

| Ansatz | Was | Abwägung |
|---|---|---|
| 1. Umbau im Bestand | neue UI auf vorhandenem Vanilla-JS-Code | geringstes Risiko, Daten/Timer/Tests bleiben; Code wird aber weiter wachsen |
| **2. Neuaufbau mit Framework (gewählt)** | komponentenbasierte App mit Build-Schritt, Logik und Inhalte werden übernommen/portiert | sauberer, moderner Unterbau für die vielen neuen Bereiche; mehr Aufwand, Build/Deploy nötig, Tests neu |
| 3. Nur neues Design | Reskin der alten Struktur | schnell, erfüllt aber „nicht billig/altmodisch“ nicht |

**Gewählt: Ansatz 2** (Entscheidung des Trainers). Damit verbunden:
- **Übernehmen statt neu erfinden**: Fachlogik (Generator, Datenbereinigung/Normalisierung, Sicherungen, Fotos, Timer mit Wanduhr + Speicherung, Display-an inkl. iOS-Fallback, Update-Hinweis) und alle Übungsdaten werden portiert, nicht neu ausgedacht. Die bestehenden Tests (`tests/`) beschreiben das Soll-Verhalten und werden in die neue Testsuite übertragen.
- **Datenmigration** von `g1trainer.v1` ist Pflicht (siehe §7).

## 5. Gestaltung (entschieden)

**Richtung C „Dunkel, Hallenmodus“** (Entwurf: https://claude.ai/artifact/4jg8LxUjt2opFp3H68zoiW):
- Dunkler, flacher Grund (#15171A), Karten etwas heller (#22262B), Text #F3F3F0 / gedämpft #9DA3AA.
- **Ein** Signal-Akzent Gelb (#E9FF70, dunkle Schrift darauf) für „jetzt/als Nächstes/Hauptaktion“; **Rasengrün** (#1F3A2A) nur für Spielfeld-Skizzen.
- Vereinsfarbe Lila nur im Wappen/Logo, nicht als Fläche.
- **Helle Variante** mit gleicher Logik, folgt automatisch der System-Einstellung (für Sonne draußen); manuell umschaltbar unter „Mehr“.
- Typografie: Archivo (Überschriften, Zahlen, kräftig) + Inter (Text), Fallback System-Schrift; große Zahlen im Timer.
- Keine Verläufe, kein Glow, keine Schatten-Orgien, Emojis nur sparsam als funktionale Symbole (oder durch eine einheitliche Icon-Linie ersetzt).
- Navigation unten (Handy) / links (Tablet): **Heute · Planen · Kinder · Spiele · Mehr**.

## 6. Funktionsumfang (entschieden)

### 6.1 Heute (Startseite)
Zeigt je nach Lage: laufendes Training (Fortsetzen), nächstes Training (morgen/heute: Ort, Dauer, Schwerpunkt aus Saisonplan, **Aufbau ca. X min**, Material-Mitnehmliste, erwartete Kinder, Knopf „Training öffnen/starten“), nächster Spieltag (Datum, Ort, Treffpunkt, Teams), offene Punkte (z. B. „3 Kinder nicht bewertet“, Sicherung fällig).

### 6.2 Planen & Training
- Wie heute: Training mit Datum, Halle 60 / draußen 90, **allein** (Station + Funino lernen + Funino spielen) oder **zu zweit** (3 Stationen im Wechsel, Gruppen A/B/C), freies Training & Aufbau zu Beginn, Begrüßungs-/Abschlussruf, strenger Material-Filter, Funino-Lernweg, Tauschen, Material-Liste, Aufbau-Checkliste, Anwesenheit, Abschluss mit Kurzbewertung.
- **Neu: Schwerpunkt** = einer der 4 Technik-Bereiche (oder „automatisch aus Saisonplan“). Die Station kommt aus diesem Bereich; Funino-Lernschritte passend gewichtet. Der bestehende Schwerpunkt „Verteilen statt Haufen“ geht im Bereich **Überblick** auf.
- **Neu: Aufbauzeit** pro Übung (Minuten). In der Halle (und allein) bevorzugt der Generator Übungen mit kurzem Aufbau und **Material-Wiederverwendung** (Station nutzt möglichst das Funino-Feld/die 4 Minitore mit). Ziel: Gesamtaufbau in der Halle ≤ 5 min.
- **Timer**: alle heutigen Eigenschaften bleiben (Wanduhr, Neuladen-fest, Ton + Vorwarnung, Display-an inkl. iOS-Video-Fallback, Anwesenheit/neues Kind im Timer, Übung tauschen, Restzeit-Gedächtnis, Mini-Uhr). Neu: **Förder-Hinweise** pro Übung („Lias: Sohle drauf!“, „leichtere Variante: Ben, Ida“); Sideline-Optik mit sehr großen Bedienelementen.

### 6.3 Übungen & Skizzen
- Bibliothek mit Filter-Chips: Technik-Bereich, Halle/draußen, Aufbauzeit, Phase/Rolle (Station, Funino lernen, Funino spielen), Favoriten.
- **Übungskarte mit Steckbrief**: Technik-Bereich, Aufbau-Minuten, Kinderzahl, Dauer, Material als Chips; dann Skizze, Kurzinfo, Ablauf, Coaching-Rufe; Geschichte/Tipps/leichter-schwerer eingeklappt.
- **Neue Skizzen**: 2–3 nummerierte Schritte („Schritt 1/2/3“), jeder Schritt mit Positionen, Pfeilen (Pass durchgezogen, Dribbling gestrichelt/wellig, Laufweg gepunktet, Schuss dick) und kurzer Beschriftung; Abspielen nur innerhalb des gewählten Schritts. **Alle aktiven Übungen** bekommen Schritt-Skizzen (Bestands-Animationen dienen als Vorlage).
- **Neue Übungen**: je Technik-Bereich ca. 6 (≈ 24), kurz, „allein mit bis zu 12 Kindern an einer Station, jedes Kind mit Ball, kein Anstellen“, Doppelungen mit Bestand vermeiden. Kandidaten und Quellen: `docs/recherche/uebungen-international.md`.

### 6.4 Kinder & individuelle Förderung
- Kinderliste/Profil wie heute (Foto lokal, Jahrgang, spielberechtigt, Passnummer lokal, aktiv/inaktiv, Notizen, Anwesenheitsquote).
- **Bewertung erweitert** um die 4 Technik-Bereiche (Schuss, Annahme, Überblick, Lauf mit Ball), zusätzlich zu den bisherigen 4 Bereichen (Ballgefühl, Koordination, Laufen, Sozial). Verlauf bleibt.
- **Förderziel**: genau **ein** aktives Ziel pro Kind (Bereich + konkreter Zuruf), von der App aus der schwächsten Bewertung vorgeschlagen, änderbar; Status offen/erreicht.
- **Im Training**: Timer zeigt pro Übung, welches Kind welche Variante (leichter/normal/schwerer) macht und seinen Zuruf; zu zweit können Gruppen nach Förderziel gebildet werden.
- **1-Tipp-Beobachtung**: im Timer/Abschluss pro Kind „👍 klappt“ / „übt noch“ zum Förderziel; mehrere „klappt“ → Vorschlag „Ziel erreicht, nächstes Ziel?“.
- **Keine** Übungen für zuhause, kein Elterntext zur Förderung.

### 6.5 Spiele (Spieltag-Modus)
Nach `docs/recherche/spieltag-hfv.md` (HFV 2026/27, Kreis Hanau als Standard):
- **Spieltag anlegen**: Datum, Ort/Halle, Veranstalter, Treffzeit, Mitbringliste (2 Minitore pro Team, Bälle Gr. 3, Leibchen, Hütchen, Trinken), Spielberechtigung/Pass-Check pro Kind.
- **Teams bilden** aus Zusagen/Anwesenheit: 4–5 Kinder je Team (3 + 1–2 Rotation), Warnung bei > 5 und bei ungerader Teamzahl; ein Kind nur in einem Team pro Tag.
- **Live-Ansicht**: Rundentimer (≤ 7 min Spiel, ~3 min Pause, ≤ 7 Runden), **Rotations-Assistent** (feste Reihenfolge, Knopf „Tor“ → nächster Wechsel; 3 min ohne Tor → Wechsel-Hinweis; 3-Tore-Regel-Hinweis), **Feldnummer** je Runde (auf/ab/bleibt, intern Sieg/Niederlage, Unentschieden: letztes Tor bzw. Schere-Stein-Papier) – **keine Tabelle**.
- **Spielzeit pro Kind** (Minuten auf dem Feld) und Saisonübersicht „Einsätze/Spielminuten“ mit Ampel für Fairness.
- Nach dem Spieltag: kurze Notiz pro Team/Kind; erscheint im Verlauf.
- Teilen: fertiger Text (Treffpunkt, Mitbringliste, Fair-Play-Hinweise für Eltern) per Teilen-Menü; optional Termin als .ics.

### 6.6 Saisonplan
- Zeitachse der Saison: Hallen-/Draußen-Phasen (änderbar), Spielfest-Termine, Hessen-Ferien 2027 vorbelegt (Ostern 22.03.–02.04., Sommer 28.06.–06.08., Herbst 04.10.–16.10. unbestätigt, Weihnachten ab 23.12.).
- **Blöcke à 3–4 Wochen** mit einem Technik-Schwerpunkt (Akzent, kein Monothema); „Planen“ übernimmt den Schwerpunkt der aktuellen Woche automatisch. Vorschlag einer Standard-Reihenfolge, vom Trainer änderbar.
- Vor jedem Spieltag schlägt der Plan eine „Spielfest-Generalprobe“ (Funino 3 gegen 3 mit Rotation) vor.
- Auswertung: Trainings je Schwerpunkt, Anwesenheitsquote.

### 6.7 Challenges & Abzeichen
- Vorlagen angelehnt an DFB-Paule-Schnupper (Dribbel-Parcours bestanden ja/nein; 10 Wandpässe; 5 Schüsse aufs Minitor, Punkte) plus eigene kurze Challenges je Technik-Bereich (z. B. „Sohle-Stopp 5×“, „Slalom ohne Ballverlust“).
- Pro Kind: Versuche mit Datum, Bestwert, Verlauf; Stufen Bronze/Silber/Gold, **mindestens 1 Punkt = Bronze**; keine Rangliste zwischen Kindern.
- Urkunde als Bild zum Teilen (lokal erzeugt).

### 6.8 Mehr
Rufe bearbeiten, Standard-Material, fester Trainingstag, Hell/Dunkel, Daten (Sicherung teilen, Kinderliste teilen ohne Fotos/Passnummern, Import, automatische Sicherung/Wiederherstellen, alles löschen), App-Version + Update-Hinweis mit „Was ist neu“, DFB-Infos.

### 6.9 Taktiktafel (Wunsch des Trainers)
Für das Tablet am Spieltag (auch im Training), um den Kindern ihre Position zu zeigen:
- **Funino-Feld** (4 Minitore, Schusszonen) im Querformat, groß und kontrastreich; Hoch- und Querformat möglich.
- **Kinder-Kreise**: aus der Kinderliste bzw. der Mannschaft des Spieltags wählbar; zeigen das **Foto** (ohne Foto: Initialen + Vorname). Per Finger frei verschiebbar. Dazu neutrale Gegner-Kreise (andere Farbe) und ein Ball.
- **Zeichnen**: Freihand-Stift in 2–3 Farben, dazu Pfeil-Werkzeug (Laufweg/Angriffsrichtung) und Markierung von Bereichen („hier angreifen“); Rückgängig, Radierer, „Zeichnung löschen“ (Kreise bleiben).
- **Vorlagen speichern**: z. B. „Aufstellung Mannschaft 1“, schnell wieder aufrufbar; aus dem Spieltag direkt mit der Mannschaft vorbelegt.
- Vollbild-Ansicht ohne Bedienelemente zum Zeigen; nur lokal gespeichert (Fotos verlassen das Gerät nicht).
- Erreichbar unter **Spiele** und aus der Spieltag-Live-Ansicht.

## 7. Daten und Umstieg

- Die neue App läuft unter **derselben Adresse**, liest beim ersten Start die vorhandenen Daten (`g1trainer.v1`, `g1trainer.v1.photos`, `g1trainer.v1.bak`) und migriert sie in ihr neues Format – **ohne Verlust**: Kinder (inkl. Bewertungs-Historie, Notizen, Passnummer, Fotos, aktiv/inaktiv, spielberechtigt), Verlauf, geplante Trainings (ggf. als „alter Ablauf“ übernommen oder neu vorgeschlagen), Favoriten, Einstellungen (Rufe, Material, Trainingstag), laufender Timer-Stand.
- Vor der Migration wird eine **Sicherung** angelegt; scheitert sie, bricht die Migration ab und die Daten bleiben unverändert.
- Export/Import alter Dateien (`g1-backup`, `g1-kinderliste`) muss weiter funktionieren.
- Alle geladenen/importierten Daten werden weiterhin bereinigt (Schutz gegen präparierte Dateien, wie heute in `js/store.js`).

## 8. Was dem Bauenden überlassen ist

- Konkretes Framework, Sprache (JS/TypeScript), Bibliotheken, Ordnerstruktur, Build-Werkzeug, Speicher-Technik (localStorage vs. IndexedDB), Service-Worker-Umsetzung – solange: offline-fähig, gleiche Adresse, Update-Hinweis mit „Was ist neu“ und Aktivieren-Knopf, Datenmigration.
- Deploy-Weg auf GitHub Pages (z. B. GitHub Action). **Falls dafür eine Einstellung im Repository geändert werden muss, vorher dem Trainer genau sagen, welche.**
- Datenformat der Schritt-Skizzen und wie Bestands-Animationen in Schritte umgewandelt werden.
- Genaue Zuordnung bestehender Übungen zu den 4 Technik-Bereichen.
- Gewichte im Generator, Standard-Reihenfolge der Saisonblöcke.
- Testsuite-Aufbau (Unit + Browser-Tests); bestehende 20 Testfälle als Mindestumfang übertragen.

## 9. Entscheidungen nach der Bauprüfung

**Vom Trainer entschieden**
- **Veröffentlichung auf einmal**: Die alte App bleibt online, bis die neue mit allen Bereichen (§6.1–6.9) fertig ist; dann wird umgeschaltet. Ausnahme: Skizzen (nächster Punkt).
- **Skizzen schrittweise**: Die neue App darf erscheinen, auch wenn noch nicht alle Übungen Schritt-Skizzen haben. Übungen ohne neue Skizze zeigen die bisherige Animation. Skizzen kommen danach in Paketen; der Trainer sieht jedes Paket kurz durch. Die ~24 neuen Übungen haben zum Start eine Skizze.
- **Spieltag – Mannschaften per Schalter**: Eine Mannschaft hat **5 Kinder (3 auf dem Feld, 2 Wechsel)**. Beim Spieltag wählt der Trainer per Schalter **1 oder 2 Mannschaften**. Bei 2 Mannschaften zeigt die Live-Ansicht beide nebeneinander/untereinander (je eigener Tor-Knopf, nächster Wechsel, Feldnummer, Spielzeit); bei 1 Mannschaft eine große Ansicht. Mehr Kinder als Plätze → Hinweis; weniger als 5 → Mannschaft mit 4 (1 Wechsel) erlaubt.
- **Variante je Kind automatisch**: leichter/normal/schwerer leitet die App aus der Bewertung des Kindes im Technik-Bereich der Übung ab (unbewertet = normal); im Timer per Tipp änderbar (gilt für dieses Training). Zusätzlich steht der Zuruf aus dem Förderziel.

**Vom Bauenden entschieden (Builder-Calls)**
- Challenges: Paule-Vorlagen werten wie das DFB-Abzeichen als **Gesamtpunktzahl** (1–10 Bronze, 11–20 Silber, 21–30 Gold); eigene Challenges haben **je Challenge** Stufen-Schwellen. Urkunde zeigt entsprechend ein Gesamtabzeichen bzw. die erreichten Einzelabzeichen.
- Die neue App schreibt unter einem **neuen Speicher-Schlüssel** und lässt `g1trainer.v1` unverändert stehen (Rückweg möglich).
- Bewertungsskala der 4 neuen Bereiche wie die bestehende (1–5, „unbewertet“ möglich); alte Schwerpunkt-Werte und geplante Trainings werden sinnvoll übertragen.
- Spielzeit pro Kind wird aus Rundentimer + Wechsel-Tipps berechnet.
- Standard-Phasen: Halle bis Ende Februar, draußen ab März (änderbar).

## 10. Offene Punkte beim Trainer/Verband (nicht blockierend)
- Hallen-Durchführungsbestimmungen Kreis Hanau 2026/27 und Hallentermine (online nicht gefunden).
- Ballgröße Halle (Kreis: Futsal Gr. 4 ~310 g vs. DFB-Flyer Gr. 3).
- Wie viele Teams der Verein je Spielfest melden darf.
