/* Abläufe der Trainingsübungen für die 3D-Ansicht. Drei Muster, noch nicht in der App eingebunden. */
import type { Play } from '../features/pitch/play';
import type { LegacyObject } from './sketch';

const MINI: LegacyObject[] = [
  { type: 'goal', x: 3, y: 14, rot: 90, w: 8 }, { type: 'goal', x: 3, y: 50, rot: 90, w: 8 },
  { type: 'goal', x: 97, y: 14, rot: -90, w: 8 }, { type: 'goal', x: 97, y: 50, rot: -90, w: 8 },
  { type: 'line', x1: 14, y1: 2, x2: 14, y2: 62, dash: true }, { type: 'line', x1: 86, y1: 2, x2: 86, y2: 62, dash: true },
  { type: 'label', x: 91.5, y: 32, text: 'Schusszone', rot: 90 }, { type: 'label', x: 8.5, y: 32, text: 'Schusszone', rot: 90 },
];

export const PLAYS: Play[] = [
  {
    id: 'd-slalom-schuss', field: 'rasen',
    objects: [
      { type: 'line', x1: 10, y1: 6, x2: 10, y2: 58, dash: true }, { type: 'cone', x: 10, y: 6 }, { type: 'cone', x: 10, y: 58 },
      { type: 'pole', x: 30, y: 15 }, { type: 'pole', x: 42, y: 25 }, { type: 'pole', x: 52, y: 15 }, { type: 'pole', x: 34, y: 38 }, { type: 'pole', x: 48, y: 46 }, { type: 'pole', x: 60, y: 30 }, { type: 'pole', x: 60, y: 54 },
      { type: 'goal', x: 97, y: 18, rot: -90, w: 8 }, { type: 'goal', x: 97, y: 46, rot: -90, w: 8 }, { type: 'label', x: 5, y: 32, text: 'Start', rot: 90 },
    ],
    captions: ['Alle dribbeln gleichzeitig durch den Wald und umkurven mindestens 3 Stangen', 'Aus dem Wald heraus sofort auf ein Minitor schießen', 'Ball holen und außen zurück zum Start dribbeln'],
    focus: ['a', 'a', 'a'],
    balls: [{ id: 'ab', at: [17, 18] }, { id: 'db', at: [17, 44] }],
    kids: [
      { id: 'a', name: 'Rot', color: 'red', at: [14, 18], ball: 'ab', cmds: [['wait', 0.8], ['run', [[22, 12], [30, 9], [36, 18], [37.5, 27], [42, 31], [46.5, 26], [47, 17], [51, 9.5], [58, 11], [68, 18]]], ['sync'], ['step', 1], ['wait', 0.7], ['kick', [98.6, 18], 'shot'], ['wait', 0.7], ['cheer'], ['sync'], ['step', 2], ['take', 'ab'], ['run', [[88, 9], [76, 6], [50, 5], [26, 7], [15, 17]]], ['face', [30, 17]]] },
      { id: 'd', name: 'Blau', color: 'blue', at: [14, 44], ball: 'db', cmds: [['wait', 0.8], ['run', [[24, 36], [34, 32], [41, 41], [48, 52], [55, 48], [61, 47], [70, 46]]], ['sync'], ['wait', 1.1], ['kick', [98.6, 46], 'shot'], ['wait', 0.6], ['cheer'], ['sync'], ['take', 'db'], ['run', [[88, 56], [76, 59], [50, 60], [26, 58], [15, 45]]], ['face', [30, 45]]] },
    ],
  },
  {
    id: 'f-zwei-gegen-zwei', field: 'funino', objects: MINI,
    captions: ['Wer keinen Ball hat, läuft sich frei und ruft „Hier!“', 'Pass zum freien Freund, Tor nur aus der Schusszone', 'Nach dem Tor startet Blau mit Ball an der eigenen Grundlinie'],
    focus: ['d', 'd', 'e'],
    balls: [{ id: 'b', at: [35, 27] }, { id: 'wb', at: [49, 68] }],
    kids: [
      { id: 'a', name: 'Rot mit Ball', color: 'red', at: [32, 26], ball: 'b', cmds: [['wait', 1], ['run', [[39, 28]], 5], ['until', 'frei'], ['face', [72, 49]], ['sync'], ['step', 1], ['wait', 0.7], ['kick', [71, 48], 'pass'], ['run', [[52, 18], [66, 16]], 9], ['sync'], ['run', [[52, 24]], 10], ['face', [88, 40]]] },
      { id: 'd', name: 'Rot läuft sich frei', color: 'red', at: [40, 47], cmds: [['wait', 1.2], ['run', [[54, 54], [70, 50]]], ['face', [40, 28]], ['say', 'Hier!', 3], ['wait', 1.2], ['signal', 'frei'], ['sync'], ['receive', 'b'], ['wait', 0.3], ['run', [[80, 50], [88, 50]]], ['kick', [98.6, 50], 'shot'], ['wait', 0.7], ['signal', 'tor'], ['cheer'], ['sync'], ['run', [[70, 50], [54, 46]], 11], ['face', [88, 40]]] },
      { id: 'e', name: 'Blau', color: 'blue', at: [54, 25], face: [32, 26], cmds: [['wait', 1.2], ['run', [[47, 25]], 5], ['sync'], ['wait', 1.2], ['run', [[62, 33], [78, 42]], 9.5], ['until', 'tor'], ['sync'], ['step', 2], ['take', 'b'], ['face', [92, 40]], ['say', 'Weiter geht’s!', 1.6], ['run', [[91, 38], [82, 34], [68, 34]]], ['wait', 0.4]] },
      { id: 'f', name: 'Blau', color: 'blue', at: [50, 40], face: [32, 26], cmds: [['wait', 1.6], ['run', [[47, 33]], 5], ['sync'], ['wait', 1.3], ['run', [[62, 40], [76, 57]], 9.5], ['until', 'tor'], ['sync'], ['wait', 0.6], ['run', [[74, 60], [60, 58], [48, 57]]], ['face', [68, 34]]] },
      { id: 'w1', name: 'Wartet', color: 'yellow', at: [46, 67], face: [46, 30], cmds: [['sync'], ['sync']] },
      { id: 'w2', name: 'Wartet', color: 'green', at: [54, 67], face: [54, 30], cmds: [['sync'], ['sync']] },
    ],
  },
  {
    id: 'h-haifischbecken', field: 'halle',
    objects: [[16, 12], [84, 12], [16, 52], [84, 52], [50, 32]].map(([x, y]) => ({ type: 'mat', x, y, w: 16, h: 10 })),
    captions: ['Die Fische starten auf den Inseln, höchstens 3 auf einer Insel', '„Fischlein, Fischlein, schwimmt!“: Alle müssen die Insel wechseln', 'Wer im Meer abgeschlagen wird, tauscht mit dem Hai das Leibchen'],
    focus: ['h', 'h', 'i'], bibLabel: 'Hai',
    balls: [],
    kids: [
      { id: 'h', name: 'Hai', color: 'white', bib: true, at: [50, 14], face: [50, 60], cmds: [['wait', 0.4], ['run', [[38, 22], [38, 38], [47, 45]], 10], ['face', [50, 64]], ['step', 1], ['say', 'Fischlein, Fischlein, schwimmt!', 2.6], ['wait', 1], ['signal', 'los'], ['until', 'letzter'], ['wait', 0.5], ['step', 2], ['chase', 'i'], ['wait', 0.5], ['bib', false], ['wait', 0.6], ['run', [[70, 48], [80, 50]], 9], ['face', [50, 40]]] },
      { id: 'a', name: 'Fisch', color: 'red', at: [12, 12], cmds: [['until', 'los'], ['wait', 0.9], ['run', [[28, 20], [46, 30]]], ['face', [50, 60]]] },
      { id: 'd', name: 'Fisch', color: 'blue', at: [20, 12], cmds: [['until', 'los'], ['run', [[24, 32], [14, 53]]], ['face', [50, 40]]] },
      { id: 'e', name: 'Fisch', color: 'yellow', at: [80, 12], cmds: [['until', 'los'], ['run', [[70, 20], [54, 30]]], ['face', [50, 60]]] },
      { id: 'f', name: 'Fisch', color: 'green', at: [88, 12], cmds: [['until', 'los'], ['wait', 0.3], ['run', [[92, 32], [88, 52]]], ['face', [50, 40]]] },
      { id: 'g', name: 'Fisch', color: 'green', at: [12, 52], cmds: [['until', 'los'], ['wait', 0.1], ['run', [[10, 32], [12, 12]]], ['face', [50, 40]]] },
      { id: 'i', name: 'Letzter Fisch', color: 'purple', at: [20, 52], cmds: [['until', 'los'], ['wait', 2], ['signal', 'letzter'], ['run', [[32, 57], [44, 60], [60, 56]], 8.5], ['until', 'gefangen:i'], ['wait', 0.9], ['bib', true], ['say', 'Jetzt bin ich der Hai!', 2.4], ['cheer'], ['wait', 1]] },
      { id: 'j', name: 'Fisch', color: 'red', at: [84, 52], cmds: [['until', 'los'], ['wait', 0.2], ['run', [[79, 34], [88, 13]]], ['face', [50, 40]]] },
      { id: 'k', name: 'Fisch', color: 'blue', at: [46, 32], cmds: [['until', 'los'], ['wait', 0.2], ['run', [[36, 18], [20, 11]]], ['face', [50, 40]]] },
      { id: 'l', name: 'Fisch', color: 'yellow', at: [54, 32], cmds: [['until', 'los'], ['wait', 0.3], ['run', [[66, 14], [79, 11]]], ['face', [50, 40]]] },
    ],
  },
];
export const playFor = (id: string) => PLAYS.find((p) => p.id === id);
