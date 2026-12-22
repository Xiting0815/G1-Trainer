// Skizzen-Paket 4: die letzten 19 aktiven Übungen ohne Skizze
// Schreibt data-src/sketches/bestand-04.json; convert-content.mjs mischt sie ein.
import { writeFileSync } from 'node:fs';
import { p, o, b, c, A, cone, goal, zone, line, label, S } from './build1.mjs';
const hoop = (x, y, r = 3) => ({ type: 'hoop', x, y, r });
const pole = (x, y) => ({ type: 'pole', x, y });
const bench = (x, y, w = 24, rot = 0) => ({ type: 'bench', x, y, w, rot });
const mat = (x, y, w = 14, h = 8) => ({ type: 'mat', x, y, w, h });
const box = (x, y) => ({ type: 'box', x, y, w: 8, h: 6 });
const corners = (x1, y1, x2, y2, color) => [cone(x1, y1, color), cone(x2, y1, color), cone(x1, y2, color), cone(x2, y2, color)];
const tank = (x, y, dx, dy, color) => [cone(x, y, color), cone(x + dx, y, color), cone(x, y + dy, color)];
const lanes = (...ys) => ys.flatMap((y) => [line(14, y, 86, y), cone(30, y), cone(50, y), cone(70, y)]);

const out = {
  'h-feuer-wasser-blitz': S('halle', [bench(28, 8), bench(72, 8), mat(28, 54, 18, 8), mat(72, 54, 18, 8)],
    ['Alle laufen kreuz und quer, bei „Blitz!“ sofort klein in die Hocke', [c(92, 32), p('a', 'red', 20, 24), p('d', 'blue', 44, 20), p('e', 'yellow', 60, 40), p('f', 'green', 78, 24), p('g', 'orange', 34, 42)],
      [A('run', [23, 25], [36, 32], 1), A('run', [75, 26], [62, 22], 1), A('run', [63, 41], [76, 44])]],
    ['„Feuer!“: schnell auf eine Matte setzen', [c(92, 32), p('a', 'red', 26, 36), p('d', 'blue', 50, 30), p('e', 'yellow', 70, 36), p('g', 'orange', 12, 42)],
      [A('run', [26, 39], [26, 51], 2), A('run', [70, 39], [72, 51], 2), A('run', [52, 33], [64, 51]), A('run', [14, 45], [20, 52])]],
    ['„Wasser!“: auf eine Bank steigen, höchstens 4 Kinder pro Bank', [c(92, 32), p('a', 'red', 24, 28), p('d', 'blue', 54, 26), p('e', 'yellow', 78, 30)],
      [A('run', [24, 25], [26, 11], 3), A('run', [56, 23], [66, 11], 3), A('run', [78, 27], [76, 11])]]),

  'h-haifischbecken': S('halle', [mat(16, 12), mat(84, 12), mat(16, 52), mat(84, 52), mat(50, 32)],
    ['Die Fische starten auf den Inseln, höchstens 3 auf einer Insel', [o('h', 'orange', 50, 18, 'H'), p('a', 'red', 12, 12), p('d', 'red', 20, 12), p('e', 'blue', 80, 12), p('f', 'blue', 88, 12),
      p('g', 'yellow', 12, 52), p('i', 'yellow', 20, 52), p('j', 'green', 84, 52), p('k', 'green', 47, 32), p('l', 'orange', 53, 32)],
      []],
    ['„Fischlein, Fischlein, schwimmt!“: alle müssen die Insel wechseln', [o('h', 'orange', 50, 12, 'H'), p('a', 'red', 28, 20), p('e', 'blue', 72, 20), p('g', 'yellow', 28, 44), p('j', 'green', 72, 44)],
      [A('run', [31, 22], [43, 29], 2), A('run', [69, 22], [57, 29], 2), A('run', [26, 47], [20, 51]), A('run', [74, 41], [82, 15], null, [86, 30])]],
    ['Der Hai schlägt im Meer ab, auf den Inseln ist man sicher', [o('h', 'orange', 40, 42, 'H'), p('a', 'red', 62, 44), p('e', 'blue', 84, 12), p('g', 'yellow', 16, 52), p('j', 'green', 84, 52), p('k', 'red', 50, 32)],
      [A('run', [43, 43], [58, 44], 3), A('run', [65, 45], [78, 50])]]),

  'h-farben-tankstelle': S('halle', [...tank(6, 6, 6, 6, 'red'), ...tank(94, 6, -6, 6, 'blue'), ...tank(6, 58, 6, -6, 'yellow'), ...tank(94, 58, -6, -6, 'green')],
    ['Alle Autos fahren mit dem Ball frei in der Mitte herum', [c(50, 58), p('a', 'red', 30, 20), b('ab', 33, 21), p('d', 'blue', 66, 18), b('db', 63, 19), p('e', 'yellow', 34, 42), b('eb', 37, 41), p('f', 'green', 70, 40), b('fb', 67, 39)],
      [A('dribble', [34, 23], [44, 30], 1), A('dribble', [62, 21], [56, 32], 1), A('dribble', [38, 40], [50, 38]), A('dribble', [66, 39], [76, 30])]],
    ['Trainer ruft „Gelb!“: alle dribbeln zur gelben Tankstelle', [c(50, 58), p('a', 'red', 40, 28), b('ab', 38, 31), p('d', 'blue', 58, 30), b('db', 55, 33), p('e', 'yellow', 22, 36), b('eb', 21, 39), p('f', 'green', 64, 42), b('fb', 61, 44)],
      [A('dribble', [37, 32], [18, 48], 2), A('dribble', [54, 34], [22, 54], 2, [38, 50]), A('dribble', [21, 42], [14, 50]), A('dribble', [60, 45], [26, 58], null, [44, 60])]],
    ['Sohle auf den Ball am Hütchen, dann „Tank voll!“ und zurück in die Mitte', [c(50, 58), p('a', 'red', 16, 44), b('ab', 18, 47), p('e', 'yellow', 24, 52), b('eb', 21, 54), p('d', 'blue', 30, 46), b('db', 33, 44)],
      [A('dribble', [34, 43], [48, 32], 3)]]),

  'h-fuchsschwanz-jagd': S('halle', [...corners(14, 8, 86, 56)],
    ['Die Füchse dribbeln, das Leibchen steckt hinten locker in der Hose', [o('j1', 'orange', 50, 20, 'J'), o('j2', 'orange', 50, 44, 'J'), p('a', 'red', 26, 18), b('ab', 29, 19), p('d', 'blue', 72, 16), b('db', 69, 17), p('e', 'yellow', 28, 46), b('eb', 31, 45), p('f', 'green', 74, 46), b('fb', 71, 45)],
      [A('dribble', [30, 21], [38, 30], 1), A('dribble', [68, 19], [62, 30], 1), A('dribble', [32, 44], [40, 36])]],
    ['Zwei Jäger versuchen, Schwänze zu ziehen', [o('j1', 'orange', 34, 24, 'J'), o('j2', 'orange', 60, 42, 'J'), p('a', 'red', 44, 30), b('ab', 47, 31), p('d', 'blue', 72, 22), b('db', 69, 23), p('e', 'yellow', 24, 46), b('eb', 27, 45), p('f', 'green', 74, 46), b('fb', 77, 45)],
      [A('run', [36, 26], [41, 30], null), A('run', [63, 43], [71, 46], 2), A('dribble', [48, 32], [58, 34], 2)]],
    ['Schwanz verloren? Aufheben, wieder einstecken und weiterdribbeln', [o('j1', 'orange', 30, 20, 'J'), o('j2', 'orange', 66, 34, 'J'), p('a', 'red', 56, 30), b('ab', 59, 31), p('f', 'green', 78, 46), b('fb', 75, 45), p('e', 'yellow', 24, 46), b('eb', 27, 45)],
      [A('dribble', [74, 44], [64, 48], 3)]]),

  'h-linien-stadt': S('halle', [line(10, 16, 90, 16, false), line(10, 48, 90, 48, false), line(28, 6, 28, 58, false), line(72, 6, 72, 58, false), cone(28, 16, 'red'), cone(72, 48, 'red')],
    ['Alle dribbeln ihren Ball eine Linie entlang', [p('a', 'red', 44, 16), b('ab', 47, 16), p('d', 'blue', 28, 32), b('db', 28, 35), p('e', 'yellow', 56, 48), b('eb', 53, 48), p('f', 'green', 72, 26), b('fb', 72, 23)],
      [A('dribble', [48, 16], [64, 16], 1), A('dribble', [28, 36], [28, 44], 1), A('dribble', [52, 48], [36, 48], 1), A('dribble', [72, 22], [72, 10])]],
    ['An der Kreuzung abbiegen, an der roten Ampel stoppen und bis 3 zählen', [p('a', 'red', 62, 16), b('ab', 65, 16), p('d', 'blue', 22, 16), b('db', 25, 16), p('e', 'yellow', 40, 48), b('eb', 37, 48)],
      [A('dribble', [66, 17], [72, 30], 2, [72, 16]), A('dribble', [36, 48], [28, 38], 2, [28, 48])]],
    ['Gegenverkehr: vorsichtig ausweichen und „Tüüüt!“ hupen', [p('a', 'red', 40, 16), b('ab', 43, 16), p('d', 'blue', 62, 16), b('db', 59, 16)],
      [A('dribble', [44, 17], [56, 26], 3, [50, 24]), A('dribble', [58, 15], [46, 8], 3, [52, 8])]]),

  'h-garage-einparken': S('halle', [hoop(20, 14), hoop(50, 12), hoop(80, 16), hoop(32, 34), hoop(66, 32), hoop(18, 52), hoop(48, 52), hoop(82, 50)],
    ['Alle dribbeln kreuz und quer zwischen den Reifen', [p('a', 'red', 34, 18), b('ab', 37, 19), p('d', 'blue', 64, 18), b('db', 61, 19), p('e', 'yellow', 30, 46), b('eb', 33, 45), p('f', 'green', 70, 44), b('fb', 67, 43)],
      [A('dribble', [38, 21], [48, 28], 1), A('dribble', [60, 21], [56, 30], 1), A('dribble', [34, 43], [42, 40]), A('dribble', [66, 42], [74, 36])]],
    ['„Feierabend!“: in einen Reifen dribbeln und mit der Sohle stoppen', [p('a', 'red', 40, 22), b('ab', 38, 25), p('d', 'blue', 58, 20), b('db', 60, 23), p('e', 'yellow', 38, 44), b('eb', 41, 46), p('f', 'green', 76, 36), b('fb', 78, 39)],
      [A('dribble', [37, 26], [33, 32], null), A('dribble', [61, 24], [65, 30], 2), A('dribble', [42, 47], [47, 51], 2), A('dribble', [79, 40], [81, 47])]],
    ['„Guten Morgen!“: aus der Garage fahren und weiterdribbeln', [p('a', 'red', 28, 34), b('ab', 32, 34), p('d', 'blue', 62, 32), b('db', 66, 32), p('e', 'yellow', 44, 52), b('eb', 48, 52)],
      [A('dribble', [36, 34], [46, 40], 3), A('dribble', [70, 32], [80, 26], 3), A('dribble', [52, 52], [62, 46])]]),

  'h-dschungel-expedition': S('halle', [cone(8, 12, 'green'), bench(28, 12, 22), mat(56, 12, 14, 8), box(84, 24), hoop(74, 46), hoop(64, 46), hoop(54, 46), hoop(44, 46), cone(32, 50), cone(24, 44), cone(16, 50), label(8, 5, 'Start')],
    ['Start am grünen Hütchen: über die Bank balancieren, auf der Matte seitwärts rollen', [p('a', 'red', 10, 18), p('d', 'blue', 26, 12), p('e', 'yellow', 56, 12)],
      [A('run', [13, 18], [17, 13], null), A('run', [30, 12], [44, 12], 1), A('run', [60, 12], [66, 12], 1)]],
    ['Über den Kasten klettern, dann beidbeinig von Reifen zu Reifen hüpfen', [p('e', 'yellow', 76, 14), p('f', 'green', 84, 34), p('g', 'orange', 70, 46)],
      [A('run', [78, 16], [82, 22], 2), A('run', [84, 37], [78, 44], 2), A('run', [67, 46], [47, 46], 2, [57, 40])]],
    ['Mit Ball durch den Slalom dribbeln, Ball zurücklegen, nächste Runde', [p('g', 'orange', 40, 50), b('gb', 37, 50), p('a', 'red', 10, 26)],
      [A('dribble', [36, 51], [12, 46], 3, [24, 56]), A('run', [10, 23], [10, 16])]]),

  'h-ball-abenteuerpfad': S('halle', [cone(6, 24, 'green'), pole(16, 24), pole(24, 24), pole(32, 24), pole(40, 24), bench(56, 24, 14), hoop(72, 24), goal(96, 24, -90, 10)],
    ['Slalom durch die Stangen, dann den Ball unter der Bank durchspielen', [p('a', 'red', 8, 30), b('ab', 11, 30), p('d', 'blue', 44, 30), b('db', 46, 26)],
      [A('dribble', [12, 30], [38, 30], 1, [24, 18]), A('pass', [48, 25], [64, 24], 1), A('run', [46, 32], [62, 30], null, [56, 38])]],
    ['Im Reifen mit der Sohle stoppen, dann ins Minitor schießen', [p('d', 'blue', 62, 30), b('db', 71, 24), p('e', 'yellow', 80, 18), b('eb', 83, 20)],
      [A('dribble', [63, 27], [70, 24], null), A('shot', [85, 21], [94, 24], 2)]],
    ['Ball holen und außen herum zum Start dribbeln, sofort die nächste Runde', [p('e', 'yellow', 88, 40), b('eb', 85, 41)],
      [A('dribble', [82, 42], [10, 36], 3, [46, 58])]]),

  'h-kegelbahn': S('halle', [bench(50, 5, 60), cone(26, 14), cone(34, 14), cone(42, 14), cone(50, 14), cone(58, 14), cone(66, 14), cone(74, 14), line(10, 40, 90, 40)],
    ['Alle stehen mit Ball an der Abschusslinie, auf „Kegel frei!“ schießen alle', [p('a', 'red', 24, 48), b('ab', 26, 44), p('d', 'blue', 42, 48), b('db', 44, 44), p('e', 'yellow', 60, 48), b('eb', 62, 44), p('f', 'green', 78, 48), b('fb', 76, 44)],
      [A('shot', [26, 42], [33, 17], 1), A('shot', [44, 42], [49, 17], 1), A('shot', [62, 42], [65, 17], 1)]],
    ['Der Ball prallt an der Bande ab: holen, zurückdribbeln, wieder schießen', [p('a', 'red', 30, 24), b('ab', 32, 27), p('d', 'blue', 46, 48), b('db', 48, 44), p('e', 'yellow', 66, 24), b('eb', 64, 27)],
      [A('dribble', [32, 30], [26, 42], 2), A('dribble', [64, 30], [70, 42], 2)]],
    ['Alle Kegel liegen: „Stopp!“, Sohle auf den Ball, dann gemeinsam aufstellen', [p('a', 'red', 24, 48), b('ab', 24, 44), p('d', 'blue', 42, 48), b('db', 42, 44), p('e', 'yellow', 60, 48), b('eb', 60, 44), p('f', 'green', 78, 48), b('fb', 78, 44)],
      []]),

  'h-zirkus-bambini': S('halle', [zone(4, 4, 40, 24, 'blue'), zone(56, 4, 40, 24, 'red'), zone(4, 36, 40, 24, 'yellow'), zone(56, 36, 40, 24, 'green'), bench(24, 14, 26), mat(68, 14, 10, 8), mat(84, 14, 10, 8), ...corners(14, 42, 34, 54), hoop(66, 48), hoop(76, 48), hoop(86, 48)],
    ['Seiltänzer balancieren über die Bank, Akrobaten rollen über die Matten', [p('a', 'red', 12, 14), p('d', 'red', 12, 22), p('e', 'blue', 62, 22), p('f', 'blue', 76, 22)],
      [A('run', [15, 14], [34, 14], 1), A('run', [64, 14], [72, 14], 1)]],
    ['Jongleure dribbeln um die Hütchen, Dompteure stoppen in jedem Reifen', [p('g', 'yellow', 24, 42), b('gb', 27, 43), p('h', 'yellow', 24, 54), b('hb', 21, 53), p('i', 'green', 60, 54), b('ib', 63, 53)],
      [A('dribble', [28, 44], [36, 48], 2, [36, 42]), A('dribble', [64, 52], [74, 48], 2, [70, 56])]],
    ['Pfiff: alle Gruppen wechseln im Uhrzeigersinn zur nächsten Station', [p('a', 'red', 36, 20), p('e', 'blue', 88, 24), p('g', 'yellow', 10, 40), p('i', 'green', 60, 40)],
      [A('run', [39, 20], [56, 20], 3), A('run', [88, 27], [88, 40], 3), A('run', [57, 42], [44, 46]), A('run', [10, 37], [10, 26])]]),

  'h-schatzkisten-tore': S('halle', [goal(50, 4, 0, 10), goal(96, 32, -90, 10), goal(50, 60, 0, 10), goal(4, 32, 90, 10), cone(45, 16), cone(55, 16), cone(84, 27), cone(84, 37), cone(45, 48), cone(55, 48), cone(16, 27), cone(16, 37)],
    ['Alle dribbeln frei in der Mitte', [p('a', 'red', 34, 24), b('ab', 37, 25), p('d', 'blue', 66, 24), b('db', 63, 25), p('e', 'yellow', 34, 40), b('eb', 37, 39), p('f', 'green', 66, 40), b('fb', 63, 39)],
      [A('dribble', [38, 27], [46, 32], 1), A('dribble', [62, 27], [56, 32], 1), A('dribble', [38, 37], [46, 34])]],
    ['Eine Schatzkiste aussuchen und von der Hütchenlinie schießen', [p('a', 'red', 50, 22), b('ab', 50, 18), p('d', 'blue', 80, 32), b('db', 84, 32), p('e', 'yellow', 50, 44), b('eb', 50, 47), p('f', 'green', 22, 32), b('fb', 18, 32)],
      [A('shot', [50, 17], [50, 7], 2), A('shot', [86, 32], [94, 32], 2), A('shot', [50, 49], [50, 58]), A('shot', [16, 32], [7, 32])]],
    ['Ball holen und zur nächsten Kiste, jedes Kind zählt laut seine Münzen', [p('a', 'red', 56, 10), b('ab', 59, 11), p('d', 'blue', 88, 40), b('db', 85, 42)],
      [A('dribble', [60, 13], [80, 24], 3), A('dribble', [84, 45], [58, 50], 3, [76, 54])]]),

  'h-bankmauer-bumm': S('halle', [bench(5, 32, 26, 90), bench(95, 32, 26, 90)],
    ['2 gegen 2: jedes Team will die Bank der anderen treffen', [p('a', 'red', 34, 22), b('ab', 37, 23), p('d', 'red', 30, 44), o('e', 'blue', 62, 22), o('f', 'blue', 58, 42)],
      [A('dribble', [38, 24], [50, 30], 1), A('pass', [33, 42], [48, 36])]],
    ['Treffer = Punkt, der Ball prallt zurück und es geht einfach weiter', [p('a', 'red', 70, 26), b('ab', 73, 27), p('d', 'red', 56, 44), o('e', 'blue', 80, 40), o('f', 'blue', 50, 24)],
      [A('shot', [75, 28], [92, 30], 2), A('pass', [91, 34], [82, 46])]],
    ['Ball im Aus: das andere Team dribbelt ihn wieder ein', [o('e', 'blue', 70, 60), b('eb', 67, 60), o('f', 'blue', 58, 44), p('a', 'red', 50, 30), p('d', 'red', 36, 44)],
      [A('dribble', [66, 58], [56, 52], 3)]]),

  'h-fliegender-teppich': S('halle', [mat(8, 20, 10, 12), mat(8, 44, 10, 12), mat(92, 20, 10, 12), mat(92, 44, 10, 12)],
    ['2 gegen 2: Ball auf eine gegnerische Matte dribbeln und mit der Sohle stoppen', [p('a', 'red', 62, 22), b('ab', 65, 23), p('d', 'red', 52, 42), o('e', 'blue', 76, 30), o('f', 'blue', 70, 48)],
      [A('dribble', [66, 21], [88, 18], 1, [80, 12]), A('run', [55, 43], [64, 38])]],
    ['Punkt! Das andere Team startet mit dem Ball an seiner eigenen Matte', [o('e', 'blue', 86, 34), b('eb', 86, 44), o('f', 'blue', 76, 26), p('a', 'red', 80, 16), p('d', 'red', 60, 40)],
      [A('dribble', [83, 45], [68, 50], 2)]],
    ['Die Punktesieger „fliegen“ mit ausgebreiteten Armen zurück', [p('a', 'red', 70, 16), p('d', 'red', 62, 36), o('e', 'blue', 76, 48), b('eb', 73, 49), o('f', 'blue', 84, 30)],
      [A('run', [67, 16], [44, 20], 3, [56, 10]), A('run', [59, 36], [40, 40], 3, [50, 30])]]),

  'v-zimmer-aufraeumen': S('halle', [...corners(10, 6, 90, 58), bench(50, 17, 18, 90), bench(50, 47, 18, 90)],
    ['Auf „Los!“ schießen alle die Bälle flach durch die Lücken ins andere Zimmer', [p('a', 'red', 26, 16), b('ab', 30, 17), p('d', 'red', 22, 34), b('db', 26, 33), p('e', 'red', 28, 50), b('eb', 32, 49),
      p('f', 'blue', 74, 16), p('g', 'blue', 78, 34), b('gb', 74, 33), p('h', 'blue', 72, 50)],
      [A('pass', [27, 33], [60, 32], 1), A('pass', [73, 33], [40, 30], 1), A('pass', [31, 17], [44, 28])]],
    ['Niemand klettert über die Bank: zurückgekommene Bälle sofort wieder rüberschießen', [p('a', 'red', 30, 24), b('ab', 34, 26), p('d', 'red', 22, 40), p('e', 'red', 30, 52), p('f', 'blue', 74, 16), p('g', 'blue', 74, 38), b('gb', 70, 38), p('h', 'blue', 72, 52)],
      [A('pass', [35, 27], [62, 34], 2), A('pass', [69, 38], [38, 30], 2)]]),

  'v-vier-ecken': S('halle', [zone(6, 4, 14, 12, 'red'), zone(80, 4, 14, 12, 'blue'), zone(6, 48, 14, 12, 'yellow'), zone(80, 48, 14, 12, 'green')],
    ['Alle Mäuse dribbeln kreuz und quer in der Mitte', [c(50, 58), p('a', 'red', 36, 22), b('ab', 39, 23), p('d', 'blue', 62, 20), b('db', 59, 21), p('e', 'yellow', 38, 42), b('eb', 41, 41), p('f', 'green', 64, 42), b('fb', 61, 41)],
      [A('dribble', [40, 26], [48, 32], 1), A('dribble', [58, 24], [52, 34], 1), A('dribble', [42, 39], [30, 32])]],
    ['„Miau!“: in ein Mauseloch dribbeln und den Ball darin stoppen', [c(50, 58), p('a', 'red', 30, 20), b('ab', 27, 18), p('d', 'blue', 70, 22), b('db', 73, 20), p('e', 'yellow', 30, 42), b('eb', 27, 44), p('f', 'green', 70, 42), b('fb', 73, 44)],
      [A('dribble', [26, 17], [16, 11], 2), A('dribble', [74, 19], [84, 11], 2), A('dribble', [26, 45], [16, 53], 2), A('dribble', [74, 45], [84, 53], 2)]],
    ['Höchstens so viele Mäuse pro Loch, wie der Trainer Finger zeigt. Voll? Weiter!', [c(50, 58), p('a', 'red', 10, 8), p('d', 'red', 16, 12), p('e', 'yellow', 28, 18), b('eb', 25, 18)],
      [A('dribble', [24, 20], [14, 50], 3, [30, 38])]]),

  'v-zonen-funino': S('funino', [...lanes(32), label(50, 3, 'Bahn oben'), label(50, 61, 'Bahn unten')],
    ['Jedes Kind hat eine Bahn, der Gegner dort ist sein direkter Gegenspieler', [p('a', 'red', 36, 18), b('ab', 39, 19), p('d', 'red', 36, 46), o('e', 'blue', 60, 16), o('f', 'blue', 60, 48)],
      [A('dribble', [40, 20], [52, 24], 1)]],
    ['Die Kinder bleiben in ihrer Bahn, der Ball darf überall hin', [p('a', 'red', 52, 20), b('ab', 55, 21), p('d', 'red', 58, 44), o('e', 'blue', 70, 14), o('f', 'blue', 70, 50)],
      [A('pass', [56, 23], [62, 42], 2)]],
    ['Tore zählen aus der Schusszone, dann dribbelt das andere Team an', [p('a', 'red', 66, 22), p('d', 'red', 82, 46), b('db', 85, 47), o('e', 'blue', 78, 16), o('f', 'blue', 80, 56)],
      [A('shot', [86, 48], [96, 50], 3)]]),

  'v-breit-mach-funino': S('funino', [...lanes(32)],
    ['2 gegen 2 auf vier Tore, Schuss nur aus der Schusszone', [p('a', 'red', 60, 18), b('ab', 63, 19), p('d', 'red', 52, 46), o('e', 'blue', 74, 22), o('f', 'blue', 72, 44)],
      [A('dribble', [64, 19], [88, 14], 1, [78, 8]), A('shot', [89, 14], [96, 14])]],
    ['Ball vorher auf der anderen Seite? Dann zählt das Tor doppelt', [p('a', 'red', 58, 18), b('ab', 61, 20), p('d', 'red', 80, 48), o('e', 'blue', 70, 26), o('f', 'blue', 70, 52)],
      [A('pass', [62, 22], [78, 45], 2), A('shot', [84, 49], [96, 50], 2)]],
    ['Der Seitenwechsel darf auch per Dribbling sein: „Zauberball!“', [p('a', 'red', 62, 40), b('ab', 65, 38), p('d', 'red', 50, 50), o('e', 'blue', 76, 44), o('f', 'blue', 74, 54)],
      [A('dribble', [66, 36], [82, 20], 3), A('shot', [86, 18], [96, 14])]]),

  'v-haufen-pfiff': S('funino', [],
    ['Ganz normales Funino 3 gegen 3 auf die vier Tore', [c(50, 58), p('a', 'red', 40, 26), b('ab', 43, 27), p('d', 'red', 30, 46), p('e', 'red', 54, 12), o('f', 'blue', 54, 34), o('g', 'blue', 66, 18), o('h', 'blue', 64, 50)],
      [A('dribble', [44, 27], [52, 22], 1), A('pass', [42, 30], [33, 43])]],
    ['4 oder mehr Kinder am Ball? Pfiff „Eiszapfen!“, alle frieren ein', [c(50, 58), p('a', 'red', 34, 26), p('d', 'red', 46, 26), o('f', 'blue', 34, 36), o('g', 'blue', 46, 36), b('ball', 40, 31), p('e', 'red', 70, 50), o('h', 'blue', 66, 14)],
      []],
    ['Wer steht ganz allein? Der Trainer rollt diesem Kind einen neuen Ball zu', [c(50, 58), b('nb', 53, 57), p('a', 'red', 34, 26), p('d', 'red', 46, 26), o('f', 'blue', 34, 36), o('g', 'blue', 46, 36), p('e', 'red', 70, 50), o('h', 'blue', 66, 14)],
      [A('pass', [55, 56], [67, 51], 3)]]),

  'v-drei-strassen': S('funino', [...lanes(22, 42), label(50, 3, 'Sonne'), label(50, 61, 'Mond')],
    ['Jedes Kind sucht sich eine Straße, jede Straße ist besetzt', [p('a', 'red', 40, 12), p('d', 'red', 40, 32), b('db', 43, 33), p('e', 'red', 40, 52), o('f', 'blue', 62, 12), o('g', 'blue', 62, 32), o('h', 'blue', 62, 52)],
      [A('dribble', [44, 34], [52, 36], 1)]],
    ['Die Kinder bleiben in ihrer Straße, der Ball darf überall hin', [p('a', 'red', 56, 12), p('d', 'red', 46, 32), b('db', 49, 33), p('e', 'red', 58, 52), o('f', 'blue', 70, 14), o('g', 'blue', 64, 30), o('h', 'blue', 72, 50)],
      [A('pass', [50, 35], [56, 50], 2), A('pass', [57, 49], [68, 36], null)]],
    ['Die Mittelstraße darf auf beide Tore schießen, die anderen nur auf ihr eigenes', [p('a', 'red', 74, 10), p('d', 'red', 82, 32), b('db', 85, 32), p('e', 'red', 76, 54), o('f', 'blue', 88, 18), o('g', 'blue', 70, 30), o('h', 'blue', 90, 46)],
      [A('shot', [87, 30], [96, 15], 3), A('shot', [87, 34], [96, 49], 3)]]),
};

writeFileSync(new URL('../../data-src/sketches/bestand-04.json', import.meta.url), JSON.stringify(out, null, 1) + '\n');
console.log(Object.keys(out).length);
