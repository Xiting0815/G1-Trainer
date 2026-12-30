# Einzeltraining je Kind: Ballgefühl und Koordination (freigegeben am 30.12.2026, mit Animationen statt Standbildern)

## Warum
Marc möchte einzelne Kinder im Training gezielt fördern. Ballgefühl gibt es bisher nur als Gruppenspiel. Vorbild ist ein Video mit zehn Übungen, die ein Kind allein mit Ball fast auf der Stelle macht (instagram.com/reel/DewzPFagpZR).

## Von Marc entschieden
- Geübt wird im Training, fest eingebaut. Nichts für zuhause (gilt weiter aus der Neugestaltung).
- Ballgefühl ist Förderziel. Heute ist es bewertbar, aber nicht als Ziel wählbar, also ergänzen.
- Die Stufe des Kindes bestimmt, was vorgeschlagen wird.
- 12 Ballgefühl-Übungen, dazu Übungen für Koordination.
- Zeichnungen müssen ohne Erklärung verständlich sein. Video-Link zusätzlich.

## Vorschläge (von Marc zu bestätigen)
- Neuer Abschnitt „Einzeltraining“, 5 Minuten, direkt nach „Begrüßung & Ruf“, in allen vier Vorlagen. Die Gesamtdauer bleibt gleich, die Zeit kommt von Stationen, Funino und Abschlussspiel. Im Plan abschaltbar.
- Pro Training ein Bereich, Ballgefühl oder Koordination. Vorschlag: der Bereich, in dem mehr anwesende Kinder Förderung brauchen. Umschaltbar.
- Drei Gruppen nach Note im Bereich: 1–2 = Stufe 1, 3 = Stufe 2, 4–5 = Stufe 3, ohne Note = Stufe 1. Kind per Tipp in andere Stufe schiebbar.
- Je Gruppe zwei Übungen, etwa 30 s üben, kurz pausieren, wiederholen.
- Koordination wird ebenfalls Förderziel. Beide zählen beim automatischen Vorschlag mit.
- Nach 3× „klappt“ bei einem dieser Ziele schlägt die App vor, die Note um 1 zu erhöhen. So rückt das Kind in die nächste Stufe.
- Kinderprofil: passende Übungen der Stufe mit Zeichnung, zum Üben mit einem einzelnen Kind.

## Übungen
| Stufe | Ballgefühl | Koordination |
|---|---|---|
| 1 | Ball streicheln, Hund ausführen, Sohlentipper, Pinguin | Storch mit Ball, Hasenhüpfer über die Linie, Hochwerfen und fangen |
| 2 | Ball seitlich rollen, Zurückziehen, Innen-Außen, Croqueta | Hampelmann, Einbeinhüpfer, Ball in der Acht durch die Beine |
| 3 | V mit der Innenseite, V mit der Außenseite, L hinter dem Standbein, U vor und zurück | Überkreuz-Hüpfer (Hand ans andere Knie), Werfen-Klatschen-Fangen, Storch rollt den Ball |

Ballgefühl: zehn aus dem Video, dazu Ball streicheln und Hund ausführen. Auswahl der Koordination und alle Stufen sind eigene Einschätzung.

## Zeichnungen
Animation in Schleife mit drei Schritten, jeder Schritt einzeln anhaltbar. Kind schaut den Trainer an. Rechter Schuh rot mit R, linker blau mit L. Gelb: Berührpunkt und Weg des Balls. Die Figur wird aus Posen berechnet, dadurch sehen alle Übungen gleich aus und „Abspielen“ kann die Bewegung zeigen. Funktioniert offline. Links nur, wenn das Video geprüft ist.

## Ansätze
1. Eigener Abschnitt im Training mit Stufengruppen (empfohlen): alle üben passend, ein Trainer schafft es allein.
2. Einzelne Kinder während der Stationen herausnehmen: gezielter, geht nur zu zweit.
3. Übungen nur in der Bibliothek: wenig Arbeit, wird im Training leicht vergessen.

## Nicht-Ziele
Keine Hausaufgaben, keine Rangliste, kein Zählen von 100 Kontakten.

## Technik
- `Goal.area` erweitern, `normGoal` und Zurufe anpassen. Die Saisonblöcke behalten die vier Technik-Bereiche.
- Einzeltraining getrennt von `exercises.json`, damit der Generator die Übungen nicht als Stationen wählt.
- Alte Pläne ohne den Abschnitt bleiben unverändert gültig.
- Abstimmung mit der Förderziel-Anzeige im Plan: Kinder, deren Ziel der Bereich des Einzeltrainings ist, gelten dort als versorgt.
- Veröffentlichung als Version 25, vorher zeigen.
