// Skizzen-Paket 3: die nächsten 15 Bestandsübungen ohne Skizze
// Schreibt data-src/sketches/bestand-03.json; convert-content.mjs mischt sie ein.
import { writeFileSync } from 'node:fs';
import { p, o, b, c, A, cone, goal, zone, line, label, S } from './build1.mjs';
const hoop = (x, y, r = 3) => ({ type: 'hoop', x, y, r });
const pole = (x, y) => ({ type: 'pole', x, y });
const bench = (x, y, w = 24, rot = 0) => ({ type: 'bench', x, y, w, rot });
const mat = (x, y, w = 14, h = 8) => ({ type: 'mat', x, y, w, h });
const box = (x, y) => ({ type: 'box', x, y, w: 8, h: 6 });
const gate = (x, y1, y2, color = 'orange') => [cone(x, y1, color), cone(x, y2, color)];
const corners = (x1, y1, x2, y2) => [cone(x1, y1), cone(x2, y1), cone(x1, y2), cone(x2, y2)];
const rect = (x1, y1, x2, y2) => [line(x1, y1, x2, y1, false), line(x2, y1, x2, y2, false), line(x2, y2, x1, y2, false), line(x1, y2, x1, y1, false)];

const out = {
  'v-zimmer-aufraeumen-draussen': S('rasen', [...corners(6, 4, 94, 60), cone(50, 4), cone(50, 18), cone(50, 46), cone(50, 60), pole(50, 11), pole(50, 32), pole(50, 53), line(50, 4, 50, 60)],
    ['Auf „Los!“ schießen alle die Bälle flach ins andere Zimmer', [p('a', 'red', 24, 14), b('ab', 28, 15), p('d', 'red', 20, 34), b('db', 24, 34), p('e', 'red', 26, 52), b('eb', 30, 51),
      p('f', 'blue', 76, 16), b('fb', 72, 17), p('g', 'blue', 80, 36), b('gb', 76, 36), p('h', 'blue', 74, 52), b('hb', 70, 51)],
      [A('pass', [29, 15], [44, 22], 1), A('pass', [25, 35], [44, 42], 1), A('pass', [71, 17], [56, 26], 1), A('pass', [69, 51], [56, 44], 1)]],
    ['Niemand läuft über die Linie: Bälle stoppen und gleich wieder rüber', [p('a', 'red', 36, 22), b('ab', 39, 24), p('d', 'red', 20, 34), p('e', 'red', 38, 46), b('eb', 41, 44),
      p('f', 'blue', 64, 20), b('fb', 61, 22), p('g', 'blue', 80, 36), p('h', 'blue', 66, 50)],
      [A('pass', [40, 25], [70, 34], 2), A('pass', [60, 23], [30, 30], 2), A('pass', [42, 44], [72, 56])]]),

  'x-ball-zoo': S('halle', [...corners(14, 6, 86, 58)],
    ['„Känguru!“: Ball mit beiden Händen prellen und dabei hüpfen', [p('a', 'red', 26, 18), b('ab', 26, 22), p('d', 'blue', 60, 16), b('db', 60, 20), p('e', 'yellow', 30, 44), b('eb', 30, 48), p('f', 'green', 68, 42), b('fb', 68, 46)],
      [A('run', [29, 18], [44, 18], 1, [36, 10]), A('run', [63, 16], [78, 18], 1, [70, 8]), A('run', [33, 44], [48, 44], 1, [40, 36])]],
    ['„Elefant!“: Ball ganz langsam mit dem Fuß vor sich herschieben', [p('a', 'red', 26, 18), b('ab', 29, 19), p('d', 'blue', 60, 16), b('db', 63, 17), p('e', 'yellow', 30, 44), b('eb', 33, 45), p('f', 'green', 68, 42), b('fb', 65, 43)],
      [A('dribble', [30, 20], [42, 24], 2), A('dribble', [64, 18], [76, 22], 2), A('dribble', [34, 46], [46, 50], 2), A('dribble', [64, 44], [52, 50], 2)]],
    ['Die Kinder erfinden ein Tier und zeigen es allen', [c(50, 46), p('a', 'red', 50, 30), b('ab', 53, 31), p('d', 'blue', 32, 20), p('e', 'yellow', 68, 20), p('f', 'green', 30, 40), p('g', 'orange', 70, 40)],
      []]),

  'd-ampel-dribbling': S('rasen', [...corners(10, 4, 90, 50), cone(44, 60, 'green'), cone(50, 60, 'yellow'), cone(56, 60, 'red')],
    ['Grün: normal dribbeln, kreuz und quer', [c(50, 54), p('a', 'red', 22, 14), b('ab', 25, 15), p('d', 'blue', 72, 12), b('db', 69, 13), p('e', 'yellow', 26, 38), b('eb', 29, 37), p('f', 'green', 70, 38), b('fb', 67, 37)],
      [A('dribble', [26, 16], [46, 26], 1), A('dribble', [68, 14], [56, 30], 1), A('dribble', [30, 36], [48, 40]), A('dribble', [66, 38], [78, 26])]],
    ['Gelb: ganz langsam fahren', [c(50, 54), p('a', 'red', 46, 24), b('ab', 49, 25), p('d', 'blue', 58, 28), b('db', 55, 29), p('e', 'yellow', 48, 40), b('eb', 51, 40), p('f', 'green', 78, 26), b('fb', 75, 27)],
      [A('dribble', [50, 26], [56, 20], 2), A('dribble', [52, 41], [60, 42], 2)]],
    ['Rot: Sohle auf den Ball und stehen bleiben', [c(50, 54), p('a', 'red', 54, 18), b('ab', 56, 21), p('d', 'blue', 36, 26), b('db', 38, 29), p('e', 'yellow', 62, 40), b('eb', 64, 43), p('f', 'green', 80, 26), b('fb', 82, 29)],
      []]),

  'd-tunnel-fangen': S('rasen', [...corners(14, 4, 86, 60)],
    ['Die Fänger versuchen, die anderen abzuschlagen', [o('f', 'orange', 40, 30, 'F'), p('a', 'red', 56, 22), p('d', 'blue', 28, 16), p('e', 'yellow', 60, 46), p('g', 'green', 30, 48)],
      [A('run', [43, 28], [53, 23], 1), A('run', [59, 20], [72, 12]), A('run', [31, 14], [22, 10])]],
    ['Abgeschlagen: mit gegrätschten Beinen stehen bleiben', [o('f', 'orange', 62, 18, 'F'), p('a', 'red', 68, 12), p('d', 'blue', 22, 12), p('e', 'yellow', 60, 46), p('g', 'green', 30, 48)],
      [A('run', [64, 21], [74, 34], 2)]],
    ['Ein freies Kind krabbelt durch die Beine, schon ist es wieder frei', [o('f', 'orange', 74, 40, 'F'), p('a', 'red', 68, 12), p('d', 'blue', 50, 20), p('e', 'yellow', 60, 46), p('g', 'green', 30, 48)],
      [A('run', [52, 18], [72, 8], 3, [60, 10])]]),

  'd-autofahrt-stadt': S('rasen', [...rect(6, 4, 94, 60), zone(24, 18, 52, 28, 'green'), ...corners(6, 4, 94, 60), ...corners(24, 18, 76, 46), label(50, 33, 'Häuser')],
    ['Alle fahren mit dem Ball im Uhrzeigersinn auf der Straße', [p('a', 'red', 20, 11), b('ab', 23, 11), p('d', 'blue', 86, 20), b('db', 86, 23), p('e', 'yellow', 74, 53), b('eb', 71, 53), p('f', 'green', 14, 44), b('fb', 14, 41)],
      [A('dribble', [24, 11], [62, 11], 1), A('dribble', [86, 24], [86, 44], 1), A('dribble', [70, 53], [34, 53], 1), A('dribble', [14, 40], [14, 24], 1)]],
    ['„Kurve!“: an der nächsten Ecke eng um das Hütchen drehen', [p('a', 'red', 70, 11), b('ab', 73, 11), p('e', 'yellow', 30, 53), b('eb', 27, 53)],
      [A('dribble', [74, 11], [86, 22], 2, [90, 8]), A('dribble', [26, 53], [14, 42], 2, [10, 56])]],
    ['„Umdrehen!“: Richtung wechseln, Achtung Gegenverkehr', [p('a', 'red', 50, 11), b('ab', 47, 11), p('d', 'blue', 86, 34), b('db', 86, 31), p('e', 'yellow', 50, 53), b('eb', 53, 53)],
      [A('dribble', [46, 11], [26, 11], 3), A('dribble', [86, 30], [86, 16], 3), A('dribble', [54, 53], [74, 53], 3)]]),

  'd-huetchentore-sammeln': S('rasen', [...gate(18, 12, 20), ...gate(42, 8, 16), ...gate(66, 12, 20), ...gate(86, 26, 34), ...gate(30, 32, 40), ...gate(56, 30, 38), ...gate(20, 48, 56), ...gate(46, 50, 58), ...gate(74, 46, 54)],
    ['Alle dribbeln durch möglichst viele verschiedene Tore', [p('a', 'red', 8, 16), b('ab', 11, 16), p('d', 'blue', 52, 12), b('db', 49, 12), p('e', 'yellow', 22, 36), b('eb', 25, 36), p('f', 'green', 62, 50), b('fb', 65, 50)],
      [A('dribble', [12, 16], [26, 16], 1), A('dribble', [48, 12], [34, 12], 1), A('dribble', [26, 36], [38, 36], 1), A('dribble', [66, 50], [82, 50], 1)]],
    ['Jedes Tor ist eine Münze, aber nie zweimal nacheinander dasselbe', [p('a', 'red', 28, 18), b('ab', 31, 19), p('d', 'blue', 30, 10), p('e', 'yellow', 42, 34), p('f', 'green', 86, 50)],
      [A('dribble', [32, 20], [52, 34], 2), A('dribble', [60, 34], [80, 30], 2, [70, 40])]]),

  'd-baelle-klauer': S('rasen', [...corners(14, 4, 86, 60)],
    ['Die Mäuse dribbeln und schützen ihren Ball', [o('k', 'orange', 50, 32, 'K'), p('a', 'red', 28, 16), b('ab', 31, 17), p('d', 'blue', 70, 14), b('db', 67, 15), p('e', 'yellow', 30, 48), b('eb', 33, 47), p('f', 'green', 70, 48), b('fb', 67, 47)],
      [A('dribble', [32, 18], [42, 26], 1), A('dribble', [66, 16], [76, 26], 1), A('run', [53, 34], [62, 44], 1)]],
    ['Die Katze spitzelt einen Ball aus dem Feld', [o('k', 'orange', 62, 42, 'K'), p('a', 'red', 42, 26), b('ab', 45, 27), p('d', 'blue', 76, 26), b('db', 79, 27), p('e', 'yellow', 30, 48), b('eb', 33, 47), p('f', 'green', 70, 48), b('fb', 66, 45)],
      [A('pass', [66, 46], [92, 56], 2)]],
    ['Ball rausgerollt? Holen und sofort wieder ins Feld dribbeln', [o('k', 'orange', 50, 34, 'K'), p('a', 'red', 42, 26), b('ab', 45, 27), p('f', 'green', 90, 50), b('fb', 92, 56), p('e', 'yellow', 30, 48), b('eb', 33, 47)],
      [A('dribble', [91, 55], [74, 50], 3)]]),

  'd-eichhoernchen': S('rasen', [zone(4, 4, 14, 12, 'red'), zone(82, 4, 14, 12, 'blue'), zone(4, 48, 14, 12, 'yellow'), zone(82, 48, 14, 12, 'green')],
    ['Auf „Los!“ läuft jedes Kind zum Nussbaum in der Mitte', [p('a', 'red', 22, 14), p('d', 'blue', 78, 14), p('e', 'yellow', 22, 50), p('f', 'green', 78, 50),
      b('n1', 48, 30), b('n2', 52, 30), b('n3', 50, 34), b('n4', 46, 34), b('n5', 54, 34)],
      [A('run', [25, 16], [42, 27], 1), A('run', [75, 16], [58, 27], 1), A('run', [25, 48], [42, 37], 1), A('run', [75, 48], [58, 37], 1)]],
    ['Eine Nuss holen und in die eigene Höhle dribbeln, dann die nächste', [p('a', 'red', 42, 26), b('ab', 40, 24), p('d', 'blue', 58, 26), b('db', 60, 24), p('e', 'yellow', 42, 38), b('eb', 40, 40), p('f', 'green', 58, 38), b('fb', 60, 40), b('n3', 50, 34)],
      [A('dribble', [39, 23], [18, 12], 2), A('dribble', [61, 23], [82, 12], 2), A('dribble', [39, 41], [18, 52], 2), A('dribble', [61, 41], [82, 52], 2)]]),

  'd-2gegen2-minitore': S('rasen', [line(50, 2, 50, 62, false), goal(26, 4, 0, 10), goal(26, 60, 0, 10), goal(74, 4, 0, 10), goal(74, 60, 0, 10), label(10, 61, 'Feld 1'), label(90, 61, 'Feld 2')],
    ['Ein Team startet mit Ball an der eigenen Grundlinie', [p('a', 'red', 22, 54), b('ab', 25, 52), p('d', 'red', 36, 50), o('e', 'blue', 20, 28), o('f', 'blue', 34, 22),
      p('g', 'yellow', 70, 12), b('gb', 73, 14), p('h', 'yellow', 84, 16), o('i', 'green', 66, 40), o('j', 'green', 82, 42)],
      [A('dribble', [26, 51], [28, 36], 1), A('dribble', [74, 15], [76, 30], 1)]],
    ['Beide Teams wollen ins gegnerische Minitor treffen', [p('a', 'red', 28, 18), b('ab', 27, 15), p('d', 'red', 38, 28), o('e', 'blue', 18, 22), o('f', 'blue', 34, 36),
      p('g', 'yellow', 76, 44), b('gb', 75, 47), p('h', 'yellow', 86, 36), o('i', 'green', 64, 34), o('j', 'green', 84, 52)],
      [A('shot', [27, 14], [26, 6], 2), A('shot', [75, 48], [74, 58], 2)]],
    ['Nach 3 Minuten wechseln die Teams aufs andere Feld, neuer Gegner', [p('a', 'red', 24, 30), p('d', 'red', 36, 38), o('e', 'blue', 16, 20), o('f', 'blue', 34, 16),
      p('g', 'yellow', 70, 30), p('h', 'yellow', 82, 38), o('i', 'green', 66, 48), o('j', 'green', 82, 50)],
      [A('run', [27, 32], [62, 30], 3, [44, 44]), A('run', [67, 28], [30, 26], 3, [50, 16])]]),

  'x-abenteuerspielplatz': S('halle', [bench(24, 12), bench(76, 52), mat(74, 14), mat(40, 34, 8, 12), box(50, 34), mat(60, 34, 8, 12), hoop(18, 42), hoop(26, 50), hoop(34, 56)],
    ['Alle probieren frei aus: balancieren, krabbeln, hüpfen', [p('a', 'red', 10, 12), p('d', 'blue', 12, 36), p('e', 'yellow', 66, 14), p('f', 'green', 88, 52)],
      [A('run', [13, 12], [36, 12], 1), A('run', [14, 39], [34, 54], 1, [18, 52]), A('run', [69, 14], [82, 14], 1), A('run', [85, 52], [66, 52])]],
    ['Der Trainer ruft Aufgaben: „Wer kommt über die Bank?“', [c(50, 22), p('a', 'red', 36, 12), p('d', 'blue', 34, 54), p('e', 'yellow', 30, 34), p('f', 'green', 66, 52)],
      [A('run', [33, 34], [66, 34], 2, [50, 26])]],
    ['Später trägt jedes Kind einen Ball in den Händen mit', [c(50, 22), p('a', 'red', 10, 12), b('ab', 13, 14), p('d', 'blue', 12, 36), b('db', 15, 38), p('e', 'yellow', 30, 34), b('eb', 33, 36)],
      [A('run', [13, 11], [36, 11], 3), A('run', [15, 35], [32, 52], 3, [20, 48]), A('run', [33, 33], [66, 33], 3, [50, 25])]]),

  'x-ball-massage': S('halle', [mat(30, 18, 18, 7), mat(70, 18, 18, 7), mat(30, 46, 18, 7), mat(70, 46, 18, 7)],
    ['Ball langsam über Rücken, Arme und Beine rollen, nie über den Kopf', [c(50, 32), p('l1', 'red', 22, 18), p('k1', 'red', 30, 10), b('b1', 32, 16), p('l2', 'blue', 62, 18), p('k2', 'blue', 70, 10), b('b2', 72, 16),
      p('l3', 'yellow', 22, 46), p('k3', 'yellow', 30, 54), b('b3', 32, 48), p('l4', 'green', 62, 46), p('k4', 'green', 70, 54), b('b4', 72, 48)],
      [A('pass', [32, 18], [40, 18], 1), A('pass', [72, 18], [80, 18], 1)]],
    ['Nach ca. 1 Minute tauschen die Kinder', [c(50, 32), p('l1', 'red', 22, 18), p('k1', 'red', 30, 10), p('l2', 'blue', 62, 18), p('k2', 'blue', 70, 10), p('l3', 'yellow', 22, 46), p('k3', 'yellow', 30, 54), p('l4', 'green', 62, 46), p('k4', 'green', 70, 54)],
      [A('run', [20, 15], [26, 8], 2), A('run', [33, 11], [38, 16], 2)]],
    ['Abschlusskreis: „Was war heute toll?“ und Vereinsruf', [c(50, 32), p('a', 'red', 50, 22), p('d', 'blue', 60, 28), p('e', 'yellow', 58, 40), p('f', 'green', 42, 40), p('g', 'orange', 40, 28)],
      []]),

  'f-zauberzone': S('funino', [zone(2, 2, 12, 60, 'yellow'), zone(86, 2, 12, 60, 'yellow'), label(8, 61, 'Zauber'), label(92, 61, 'Zauber')],
    ['Tore zählen nur aus der Zauberzone', [p('a', 'red', 74, 20), b('ab', 77, 21), p('d', 'red', 52, 44), o('e', 'blue', 70, 34), o('f', 'blue', 64, 52), p('w1', 'yellow', 40, 60), p('w2', 'green', 46, 60)],
      [A('dribble', [78, 21], [88, 18], 1), A('shot', [89, 17], [96, 14], 1)]],
    ['In die Zone kommt man durch Dribbeln oder einen Pass zum Freund', [p('a', 'red', 62, 22), b('ab', 65, 24), p('d', 'red', 88, 46), o('e', 'blue', 72, 30), o('f', 'blue', 76, 52), p('w1', 'yellow', 40, 60), p('w2', 'green', 46, 60)],
      [A('pass', [66, 25], [86, 44], 2), A('shot', [90, 47], [96, 50])]],
    ['Schuss von außerhalb zählt nicht: Blau startet an der Grundlinie', [o('e', 'blue', 94, 32), b('eb', 91, 32), o('f', 'blue', 90, 48), p('a', 'red', 66, 22), p('d', 'red', 70, 44), p('w1', 'yellow', 40, 60), p('w2', 'green', 46, 60)],
      [A('dribble', [90, 32], [70, 32], 3)]]),

  'f-eindribbeln': S('funino', [],
    ['Ball im Seitenaus: auf die Linie legen und hineindribbeln', [p('a', 'red', 40, 60), b('ab', 43, 61), p('d', 'red', 30, 34), o('e', 'blue', 52, 40), o('f', 'blue', 64, 26)],
      [A('dribble', [44, 60], [52, 50], 1)]],
    ['Oder einem Freund zupassen, ein Einwurf gibt es nicht', [p('a', 'red', 40, 60), b('ab', 43, 61), p('d', 'red', 30, 40), o('e', 'blue', 54, 44), o('f', 'blue', 64, 26)],
      [A('pass', [42, 59], [32, 43], 2)]],
    ['Die Gegner gehen drei Riesenschritte zurück', [p('a', 'red', 40, 60), b('ab', 43, 61), p('d', 'red', 30, 40), o('e', 'blue', 46, 52), o('f', 'blue', 64, 26)],
      [A('run', [48, 50], [56, 38], 3)]]),

  'f-tor-wechsel-neustart': S('funino', [cone(38, 62, 'yellow'), cone(62, 62, 'yellow')],
    ['3 gegen 3, Tore zählen nur aus der Schusszone', [p('a', 'red', 86, 20), b('ab', 89, 19), p('d', 'red', 70, 34), p('e', 'red', 64, 50), o('f', 'blue', 80, 34), o('g', 'blue', 76, 50), o('h', 'blue', 66, 18), p('w', 'red', 44, 57, 'W'), o('v', 'blue', 56, 57, 'W')],
      [A('shot', [90, 18], [96, 14], 1)]],
    ['Rot läuft zurück, Blau startet mit Ball an der eigenen Grundlinie', [p('a', 'red', 80, 18), p('d', 'red', 70, 34), p('e', 'red', 64, 50), o('f', 'blue', 94, 32), b('fb', 91, 32), o('g', 'blue', 84, 50), o('h', 'blue', 88, 10), p('w', 'red', 44, 57, 'W'), o('v', 'blue', 56, 57, 'W')],
      [A('run', [77, 19], [56, 22], 2), A('dribble', [90, 32], [76, 30], 2)]],
    ['Gleichzeitig wechseln: Wechselkind rein, wer am längsten drin war, raus', [p('a', 'red', 56, 22), p('d', 'red', 28, 44), p('e', 'red', 40, 30), o('f', 'blue', 76, 30), o('g', 'blue', 70, 48), o('h', 'blue', 82, 14), p('w', 'red', 44, 57, 'W'), o('v', 'blue', 56, 57, 'W')],
      [A('run', [46, 54], [54, 42], 3), A('run', [30, 47], [40, 58], 3)]]),

  'h-ballzauberer': S('halle', [zone(12, 6, 76, 52, 'blue'), ...corners(12, 6, 88, 58)],
    ['Alle dribbeln frei durch das Zauberfeld, ohne zusammenzustoßen', [p('a', 'red', 24, 16), b('ab', 27, 17), p('d', 'blue', 72, 14), b('db', 69, 15), p('e', 'yellow', 28, 46), b('eb', 31, 45), p('f', 'green', 72, 46), b('fb', 69, 45), c(50, 54)],
      [A('dribble', [28, 18], [44, 26], 1), A('dribble', [68, 16], [58, 28], 1), A('dribble', [32, 44], [46, 38]), A('dribble', [68, 44], [78, 34])]],
    ['„Simsalabim!“: Fuß auf den Ball, alle frieren ein', [p('a', 'red', 44, 22), b('ab', 46, 25), p('d', 'blue', 58, 26), b('db', 60, 29), p('e', 'yellow', 40, 40), b('eb', 42, 43), p('f', 'green', 76, 34), b('fb', 78, 37), c(50, 54)],
      []],
    ['„Hokuspokus!“: Ball mit der Sohle vor- und zurückrollen', [p('a', 'red', 40, 22), b('ab', 43, 23), p('d', 'blue', 64, 22), b('db', 67, 23), p('e', 'yellow', 40, 42), b('eb', 43, 43), p('f', 'green', 64, 42), b('fb', 67, 43), c(50, 54)],
      [A('dribble', [44, 26], [52, 26], 3), A('dribble', [68, 26], [76, 26], 3), A('dribble', [44, 46], [52, 46], 3)]]),
};

writeFileSync(new URL('../../data-src/sketches/bestand-03.json', import.meta.url), JSON.stringify(out, null, 1) + '\n');
console.log(Object.keys(out).length);
