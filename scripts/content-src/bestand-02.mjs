// Skizzen-Paket 2: die nächsten 15 Bestandsübungen nach Häufigkeit (erst Halle, dann draußen)
// Schreibt data-src/sketches/bestand-02.json; convert-content.mjs mischt sie ein.
import { writeFileSync } from 'node:fs';
import { p, o, b, c, A, cone, goal, zone, line, label, S } from './build1.mjs';
const hoop = (x, y, r = 3) => ({ type: 'hoop', x, y, r });
const pole = (x, y) => ({ type: 'pole', x, y });
const bench = (x, y, w = 24) => ({ type: 'bench', x, y, w, rot: 0 });
const gate = (x, y1, y2, color = 'orange') => [cone(x, y1, color), cone(x, y2, color)];

const out = {
  'h-riese-rumpelbumm': S('halle', [goal(97, 14, -90, 8), goal(97, 32, -90, 8), goal(97, 50, -90, 8), cone(76, 6), cone(76, 19), cone(76, 32), cone(76, 45), cone(76, 58), line(8, 4, 8, 60), label(8, 61, 'Start')],
    ['Alle Zwerge dribbeln gleichzeitig Richtung Schloss', [p('a', 'red', 12, 12), b('ab', 15, 13), p('d', 'blue', 12, 26), b('db', 15, 27), p('e', 'yellow', 12, 40), b('eb', 15, 41), p('f', 'green', 12, 54), b('fb', 15, 55), o('r', 'orange', 88, 32, 'R')],
      [A('dribble', [16, 13], [44, 16], 1), A('dribble', [16, 27], [44, 28], 1), A('dribble', [16, 41], [44, 40], 1), A('dribble', [16, 55], [44, 52], 1)]],
    ['Hinter der Hütchenlinie schießen, der Riese wehrt mit den Füßen ab', [p('a', 'red', 68, 12), b('ab', 72, 13), p('d', 'blue', 66, 26), p('e', 'yellow', 68, 44), b('eb', 72, 45), p('f', 'green', 62, 56), o('r', 'orange', 88, 32, 'R')],
      [A('shot', [73, 13], [95, 14], 2), A('shot', [73, 46], [95, 50], 2), A('run', [86, 35], [88, 44])]],
    ['Ball holen, zurück zur Startlinie dribbeln und gleich wieder los', [p('a', 'red', 90, 6), b('ab', 87, 7), p('e', 'yellow', 90, 58), b('eb', 87, 57), o('r', 'orange', 88, 32, 'R')],
      [A('dribble', [86, 7], [14, 10], 3, [50, 2]), A('dribble', [86, 57], [14, 54], 3, [50, 62])]]),

  'v-bienenstock': S('halle', [hoop(44, 27), hoop(56, 27), hoop(44, 37), hoop(56, 37),
    ...gate(25, 8, 16, 'red'), ...gate(50, 4, 12, 'yellow'), ...gate(75, 8, 16, 'blue'), ...gate(25, 48, 56, 'blue'), ...gate(50, 52, 60, 'red'), ...gate(75, 48, 56, 'yellow')],
    ['„Summ, summ!“: Alle dribbeln aus dem Stock durch eine Blume', [p('a', 'red', 38, 22), b('ab', 36, 20), p('d', 'blue', 62, 22), b('db', 64, 20), p('e', 'yellow', 38, 42), b('eb', 36, 44), p('f', 'green', 62, 42), b('fb', 64, 44)],
      [A('dribble', [35, 19], [22, 12], 1), A('dribble', [65, 19], [78, 12], 1), A('dribble', [35, 45], [22, 52], 1), A('dribble', [64, 45], [52, 56], 1, [62, 54])]],
    ['Höchstens 2 Bienen an einer Blume, sonst zu einer anderen', [p('a', 'red', 80, 8), p('d', 'blue', 80, 18), p('f', 'green', 66, 28), b('fb', 64, 26), p('e', 'yellow', 30, 52)],
      [A('dribble', [63, 25], [53, 10], 2)]],
    ['Zurück in den Stock, Ball im Reifen stoppen, dann zur nächsten Blume', [p('a', 'red', 20, 12), b('ab', 22, 14), p('e', 'yellow', 20, 52), b('eb', 22, 50), p('f', 'green', 50, 16)],
      [A('dribble', [23, 15], [42, 26], 3), A('dribble', [23, 49], [42, 38], 3)]]),

  'h-flipper-bande': S('halle', [bench(25, 6), bench(75, 6), bench(25, 58), bench(75, 58), cone(15, 24), cone(35, 24), cone(65, 24), cone(85, 24), cone(15, 40), cone(35, 40), cone(65, 40), cone(85, 40)],
    ['Kind A spielt den Ball schräg gegen die Bank', [p('a', 'red', 15, 20, 'A'), b('ab', 17, 17), p('d', 'red', 35, 20, 'B'), p('e', 'blue', 65, 20, 'A'), p('f', 'blue', 85, 20, 'B'), p('g', 'yellow', 15, 44, 'A'), p('h', 'yellow', 35, 44, 'B'), p('i', 'green', 65, 44, 'A'), p('j', 'green', 85, 44, 'B')],
      [A('pass', [18, 16], [25, 8], 1)]],
    ['Der Ball prallt ab und rollt zu Kind B', [p('a', 'red', 15, 20, 'A'), p('d', 'red', 35, 20, 'B'), b('db', 33, 17), p('e', 'blue', 65, 20, 'A'), p('f', 'blue', 85, 20, 'B'), p('g', 'yellow', 15, 44, 'A'), p('h', 'yellow', 35, 44, 'B'), p('i', 'green', 65, 44, 'A'), p('j', 'green', 85, 44, 'B')],
      [A('pass', [25, 8], [32, 16], 2)]],
    ['B stoppt mit der Sohle und spielt schräg zurück an die Bank', [p('a', 'red', 15, 20, 'A'), b('ab', 17, 17), p('d', 'red', 35, 20, 'B'), p('e', 'blue', 65, 20, 'A'), p('f', 'blue', 85, 20, 'B'), p('g', 'yellow', 15, 44, 'A'), p('h', 'yellow', 35, 44, 'B'), p('i', 'green', 65, 44, 'A'), p('j', 'green', 85, 44, 'B')],
      [A('pass', [32, 16], [26, 8], 3), A('pass', [24, 8], [18, 16], 3)]]),

  'h-koenig-der-halle': S('halle', [zone(26, 8, 48, 48, 'yellow'), cone(26, 8), cone(74, 8), cone(26, 56), cone(74, 56)],
    ['Alle dribbeln im Königreich und schützen ihren Ball', [p('a', 'red', 36, 18), b('ab', 39, 19), p('d', 'blue', 60, 20), b('db', 57, 21), p('e', 'yellow', 38, 44), b('eb', 41, 44), p('f', 'green', 62, 44), b('fb', 59, 45)],
      [A('dribble', [40, 20], [48, 28], 1), A('dribble', [56, 22], [64, 30], 1), A('dribble', [42, 45], [50, 50], 1)]],
    ['Gleichzeitig andere Bälle aus dem Feld spielen', [p('a', 'red', 48, 30), p('d', 'blue', 60, 24), b('db', 52, 31), p('e', 'yellow', 38, 44), b('eb', 41, 44), p('f', 'green', 62, 44), b('fb', 59, 45)],
      [A('pass', [53, 32], [84, 38], 2)]],
    ['Krone draußen? Holen und sofort wieder hinein dribbeln', [p('a', 'red', 48, 30), b('ab', 51, 31), p('d', 'blue', 84, 34), b('db', 84, 38), p('e', 'yellow', 38, 44), p('f', 'green', 62, 44)],
      [A('dribble', [82, 40], [66, 50], 3)]]),

  'x-linien-duell': S('halle', [zone(6, 6, 40, 22, 'blue'), zone(54, 6, 40, 22, 'blue'), zone(6, 36, 40, 22, 'blue'), zone(54, 36, 40, 22, 'blue'),
    label(26, 4, 'Feld 1'), label(74, 4, 'Feld 2'), label(26, 61, 'Feld 3'), label(74, 61, 'Feld 4')],
    ['Punkt: über die Linie des anderen dribbeln und mit der Sohle stoppen', [p('a', 'red', 9, 17), b('ab', 12, 18), o('d', 'blue', 42, 12), p('e', 'yellow', 91, 17), b('eb', 88, 18), o('f', 'green', 58, 22), p('g', 'red', 12, 47), o('h', 'blue', 40, 47), p('i', 'yellow', 88, 47), o('j', 'green', 60, 47)],
      [A('dribble', [13, 18], [46, 20], 1), A('dribble', [87, 18], [54, 14], 1)]],
    ['Danach startet das andere Kind mit dem Ball von seiner Linie', [p('a', 'red', 30, 13), o('d', 'blue', 43, 20), b('db', 40, 20), p('e', 'yellow', 70, 22), o('f', 'green', 57, 14), b('fb', 60, 14), p('g', 'red', 12, 47), o('h', 'blue', 40, 47), p('i', 'yellow', 88, 47), o('j', 'green', 60, 47)],
      [A('dribble', [39, 21], [8, 22], 2, [22, 26]), A('dribble', [61, 14], [92, 12], 2, [78, 8])]],
    ['Pfiff nach 90 Sekunden: Wer mehr Punkte hat, rückt ein Feld weiter', [p('a', 'red', 30, 16), o('d', 'blue', 16, 20), p('e', 'yellow', 70, 20), o('f', 'green', 84, 14), p('g', 'red', 20, 47), o('h', 'blue', 32, 47), p('i', 'yellow', 70, 47), o('j', 'green', 84, 47)],
      [A('run', [33, 15], [60, 10], 3), A('run', [68, 23], [36, 40], 3)]]),

  'x-baerenjagd': S('rasen', [cone(50, 12), cone(50, 52), line(50, 12, 50, 52), line(8, 6, 8, 58, false), line(92, 6, 92, 58, false), label(8, 61, 'Start'), label(92, 61, 'Honig')],
    ['Alle dribbeln von der Startlinie durch das Bärentor', [p('a', 'red', 12, 14), b('ab', 15, 15), p('d', 'blue', 12, 28), b('db', 15, 29), p('e', 'yellow', 12, 42), b('eb', 15, 43), p('f', 'green', 12, 54), b('fb', 15, 54), c(52, 32)],
      [A('dribble', [16, 15], [40, 20], 1), A('dribble', [16, 29], [40, 30], 1), A('dribble', [16, 43], [40, 40], 1)]],
    ['Der Bär spielt Bälle weg, nur mit den Füßen und nur im Tor', [p('a', 'red', 62, 18), b('ab', 65, 19), p('d', 'blue', 44, 30), b('db', 46, 34), p('e', 'yellow', 42, 44), b('eb', 45, 45), p('f', 'green', 30, 54), c(54, 30)],
      [A('dribble', [66, 19], [88, 16], 2), A('run', [52, 32], [48, 38]), A('dribble', [46, 46], [70, 48], 2)]],
    ['Geschafft? Außen herum zurück zur Startlinie und gleich wieder los', [p('a', 'red', 88, 14), b('ab', 86, 12), p('e', 'yellow', 88, 50), b('eb', 86, 52), c(50, 32)],
      [A('dribble', [85, 11], [12, 10], 3, [50, 0]), A('dribble', [85, 53], [12, 56], 3, [50, 64])]]),

  'f-zwei-gegen-zwei': S('funino', [],
    ['Wer keinen Ball hat, läuft sich frei und ruft „Hier!“', [p('a', 'red', 38, 28), b('ab', 41, 29), p('d', 'red', 40, 48), o('e', 'blue', 56, 26), o('f', 'blue', 52, 44), p('w1', 'yellow', 44, 60), p('w2', 'green', 56, 60)],
      [A('run', [43, 48], [66, 50], 1, [56, 56])]],
    ['Pass zum freien Freund, Tor nur aus der Schusszone', [p('a', 'red', 40, 28), p('d', 'red', 72, 50), b('db', 75, 49), o('e', 'blue', 60, 30), o('f', 'blue', 60, 54), p('w1', 'yellow', 44, 60), p('w2', 'green', 56, 60)],
      [A('pass', [43, 30], [70, 48], 2), A('dribble', [76, 49], [87, 50]), A('shot', [88, 50], [96, 50])]],
    ['Nach dem Tor startet Blau mit Ball an der eigenen Grundlinie', [o('e', 'blue', 94, 26), b('eb', 91, 27), o('f', 'blue', 92, 42), p('a', 'red', 60, 24), p('d', 'red', 70, 44), p('w1', 'yellow', 44, 60), p('w2', 'green', 56, 60)],
      [A('dribble', [90, 27], [70, 30], 3)]]),

  'd-slalom-schuss': S('rasen', [line(10, 6, 10, 58), pole(30, 15), pole(42, 25), pole(52, 15), pole(34, 38), pole(48, 46), pole(60, 30), pole(58, 54), goal(97, 18, -90, 8), goal(97, 46, -90, 8), label(10, 61, 'Start'), label(45, 5, 'Abwehr-Wald')],
    ['Alle dribbeln durch den Wald und umkurven mindestens 3 Stangen', [p('a', 'red', 14, 18), b('ab', 17, 19), p('d', 'blue', 14, 44), b('db', 17, 45)],
      [A('dribble', [18, 20], [46, 20], 1, [30, 30]), A('dribble', [18, 46], [42, 36], 1, [30, 52])]],
    ['Aus dem Wald heraus sofort auf ein Minitor schießen', [p('a', 'red', 68, 20), b('ab', 71, 20), p('d', 'blue', 70, 42), b('db', 73, 43)],
      [A('shot', [72, 20], [95, 18], 2), A('shot', [74, 43], [95, 46], 2)]],
    ['Ball holen und außen zurück zum Start dribbeln', [p('a', 'red', 92, 10), b('ab', 89, 9), p('d', 'blue', 92, 56), b('db', 89, 57)],
      [A('dribble', [88, 8], [14, 10], 3, [50, 10]), A('dribble', [88, 58], [14, 54], 3, [50, 64])]]),

  'd-farben-tor': S('rasen', [zone(36, 20, 28, 24, 'yellow'), goal(3, 12, 90, 8), goal(3, 52, 90, 8), goal(97, 12, -90, 8), goal(97, 52, -90, 8),
    cone(8, 6, 'red'), cone(8, 18, 'red'), cone(92, 46, 'red'), cone(92, 58, 'red'), cone(92, 6, 'blue'), cone(92, 18, 'blue'), cone(8, 46, 'blue'), cone(8, 58, 'blue')],
    ['Alle dribbeln im mittleren Feld', [p('a', 'yellow', 40, 24), b('ab', 43, 25), p('d', 'green', 58, 26), b('db', 55, 27), p('e', 'orange', 42, 40), b('eb', 45, 39), p('f', 'blue', 58, 40), b('fb', 55, 39), c(50, 58)],
      [A('dribble', [44, 26], [50, 34], 1), A('dribble', [54, 28], [60, 34], 1)]],
    ['Trainer ruft „Rot!“: Zu einem roten Tor dribbeln und schießen', [p('a', 'yellow', 22, 18), b('ab', 19, 16), p('d', 'green', 78, 46), b('db', 81, 48), p('e', 'orange', 30, 30), b('eb', 27, 28), p('f', 'blue', 72, 38), b('fb', 75, 40), c(50, 58)],
      [A('shot', [18, 15], [5, 12], 2), A('shot', [82, 49], [95, 52], 2), A('dribble', [26, 27], [14, 18])]],
    ['Ball holen und zurück in die Mitte, nächster Alarm', [p('a', 'yellow', 8, 26), b('ab', 11, 26), p('d', 'green', 92, 38), b('db', 89, 38), c(50, 58)],
      [A('dribble', [12, 27], [38, 30], 3), A('dribble', [88, 37], [62, 34], 3)]]),

  'd-fussball-golf': S('rasen', [cone(8, 58), label(8, 61, 'Start'), cone(30, 40), cone(30, 50), label(26, 45, '1'), cone(46, 18), cone(54, 22), label(54, 16, '2'), cone(70, 34), cone(72, 44), label(76, 39, '3'), goal(96, 12, -90, 8)],
    ['Ball Richtung Tor 1 passen und hinterherlaufen', [p('a', 'red', 10, 50), b('ab', 13, 49), p('d', 'blue', 12, 36)],
      [A('pass', [14, 48], [38, 44], 1), A('run', [12, 53], [32, 56])]],
    ['Der Reihe nach durch alle Tore, jeder Schuss wird gezählt', [p('a', 'red', 40, 48), b('ab', 41, 44), p('d', 'blue', 24, 30)],
      [A('pass', [42, 42], [52, 12], 2), A('pass', [56, 16], [74, 44], 2)]],
    ['Zum Schluss ins Minitor, dann Rekord jagen', [p('a', 'red', 80, 44), b('ab', 79, 40), p('d', 'blue', 46, 34)],
      [A('shot', [80, 38], [94, 14], 3)]]),

  'd-wm-turnier': S('rasen', [line(50, 2, 50, 62, false), goal(26, 4, 0, 10), goal(26, 60, 0, 10), goal(74, 4, 0, 10), goal(74, 60, 0, 10), label(10, 59, 'Feld 1'), label(90, 59, 'Feld 2')],
    ['Alle Felder spielen gleichzeitig 2 gegen 2, je 3–4 Minuten', [p('a1', 'red', 20, 42, 'A'), b('ab', 22, 39), p('a2', 'red', 34, 48, 'A'), p('b1', 'blue', 22, 22, 'B'), p('b2', 'blue', 34, 28, 'B'),
      p('c1', 'yellow', 70, 22, 'C'), b('cb', 72, 25), p('c2', 'yellow', 84, 18, 'C'), p('d1', 'green', 66, 42, 'D'), p('d2', 'green', 80, 46, 'D')],
      [A('dribble', [22, 38], [26, 12], 1, [12, 24]), A('dribble', [72, 26], [74, 54], 1, [86, 40])]],
    ['Nach jedem Spiel neues Feld und neuer Gegner: A–C und B–D', [p('a1', 'red', 20, 42, 'A'), p('a2', 'red', 34, 48, 'A'), p('b1', 'blue', 22, 22, 'B'), p('b2', 'blue', 34, 28, 'B'),
      p('c1', 'yellow', 70, 22, 'C'), p('c2', 'yellow', 84, 18, 'C'), p('d1', 'green', 66, 42, 'D'), p('d2', 'green', 80, 46, 'D')],
      [A('run', [25, 21], [64, 28], 2, [44, 10]), A('run', [67, 24], [30, 34], 2, [50, 40])]]),

  'd-wettlauf-duell': S('rasen', [goal(3, 32, 90, 10), goal(97, 32, -90, 10), line(50, 4, 50, 60)],
    ['Der Trainer rollt den Ball Richtung eines Tores', [c(50, 26), b('cb', 54, 28), p('a', 'red', 44, 36), p('d', 'blue', 56, 36), p('w1', 'yellow', 40, 58), p('w2', 'green', 46, 58), p('w3', 'orange', 56, 58)],
      [A('pass', [55, 28], [74, 24], 1)]],
    ['Beide sprinten los, wer zuerst am Ball ist, greift an', [c(50, 26), b('cb', 74, 24), p('a', 'red', 44, 36), p('d', 'blue', 56, 36), p('w1', 'yellow', 40, 58), p('w2', 'green', 46, 58), p('w3', 'orange', 56, 58)],
      [A('run', [46, 34], [72, 26], 2), A('run', [58, 38], [80, 34], 2)]],
    ['1 gegen 1: Rot greift dieses Tor an, Blau verteidigt es', [c(50, 26), p('a', 'red', 66, 20), b('ab', 69, 21), p('d', 'blue', 84, 36), p('w1', 'yellow', 40, 58), p('w2', 'green', 46, 58), p('w3', 'orange', 56, 58)],
      [A('dribble', [70, 21], [84, 26], 3), A('shot', [85, 27], [96, 31])]]),

  'd-dribbeltore-3gegen3': S('rasen', [...gate(30, 14, 22), ...gate(72, 14, 22), ...gate(50, 28, 36), ...gate(28, 42, 50), ...gate(70, 42, 50), cone(6, 4), cone(94, 4), cone(6, 60), cone(94, 60)],
    ['2 gegen 2: Punkt für jedes Tor, durch das man dribbelt', [p('a', 'red', 16, 18), b('ab', 19, 18), p('d', 'red', 20, 40), o('e', 'blue', 46, 18), o('f', 'blue', 44, 44)],
      [A('dribble', [20, 18], [40, 18], 1)]],
    ['Von beiden Seiten erlaubt, aber nicht zweimal durch dasselbe Tor', [p('a', 'red', 40, 20), b('ab', 43, 21), p('d', 'red', 22, 30), o('e', 'blue', 60, 16), o('f', 'blue', 40, 44)],
      [A('dribble', [44, 22], [40, 32], 2, [62, 30])]],
    ['Ballverlust: Blau dribbelt zu einem anderen Tor', [o('e', 'blue', 54, 44), b('eb', 57, 45), o('f', 'blue', 80, 24), p('a', 'red', 40, 34), p('d', 'red', 50, 56)],
      [A('dribble', [58, 46], [80, 46], 3)]]),

  'd-linienfussball': S('rasen', [line(8, 4, 8, 60, false), line(92, 4, 92, 60, false), cone(8, 4), cone(8, 22), cone(8, 42), cone(8, 60), cone(92, 4), cone(92, 22), cone(92, 42), cone(92, 60)],
    ['2 gegen 2 ohne Tore: Rot will hinter die rechte Linie', [p('a', 'red', 40, 24), b('ab', 43, 25), p('d', 'red', 42, 46), o('e', 'blue', 62, 26), o('f', 'blue', 64, 42)],
      [A('dribble', [44, 24], [74, 14], 1, [58, 10])]],
    ['Über die Linie dribbeln und mit der Sohle stoppen', [p('a', 'red', 76, 14), b('ab', 79, 15), p('d', 'red', 66, 48), o('e', 'blue', 74, 24), o('f', 'blue', 78, 40)],
      [A('dribble', [80, 15], [97, 19], 2)]],
    ['Dann startet Blau mit Ball an der eigenen Grundlinie', [o('e', 'blue', 94, 40), b('eb', 91, 41), o('f', 'blue', 94, 22), p('a', 'red', 74, 24), p('d', 'red', 68, 44)],
      [A('dribble', [90, 41], [64, 34], 3)]]),

  'd-torschuss-kanone': S('rasen', [goal(97, 18, -90, 8), goal(97, 46, -90, 8), line(12, 6, 12, 58, false), line(66, 6, 66, 58), label(12, 61, 'Start'), label(66, 61, 'Schusslinie')],
    ['Alle dribbeln von der Startlinie bis zur Schusslinie', [p('a', 'red', 10, 12), b('ab', 14, 13), p('d', 'blue', 10, 26), b('db', 14, 27), p('e', 'yellow', 10, 40), b('eb', 14, 41), p('f', 'green', 10, 54), b('fb', 14, 54)],
      [A('dribble', [15, 13], [58, 14], 1), A('dribble', [15, 27], [58, 26], 1), A('dribble', [15, 41], [58, 40], 1), A('dribble', [15, 54], [58, 52], 1)]],
    ['Jedes Kind schießt auf ein Minitor: „Bumm!“', [p('a', 'red', 62, 12), b('ab', 66, 13), p('d', 'blue', 60, 26), b('db', 64, 27), p('e', 'yellow', 60, 40), b('eb', 64, 41), p('f', 'green', 62, 54), b('fb', 66, 53)],
      [A('shot', [67, 13], [95, 17], 2), A('shot', [65, 27], [95, 20]), A('shot', [65, 41], [95, 44]), A('shot', [67, 53], [95, 47], 2)]],
    ['Ball holen, außen zurück zum Start und gleich wieder los', [p('a', 'red', 90, 10), b('ab', 87, 9), p('f', 'green', 90, 56), b('fb', 87, 57)],
      [A('dribble', [86, 8], [16, 10], 3, [50, 0]), A('dribble', [86, 58], [16, 54], 3, [50, 64])]]),
};

writeFileSync(new URL('../../data-src/sketches/bestand-02.json', import.meta.url), JSON.stringify(out, null, 1) + '\n');
console.log(Object.keys(out).length);
