import type { LegacyObject } from '../sketch';
import type { Draft } from '.';

/** Funino: Schusszonen beschriftet, Tore gehören schon zum Feld */
export const FUNINO: LegacyObject[] = [
  { type: 'goal', x: 3, y: 14, rot: 90, w: 8 }, { type: 'goal', x: 3, y: 50, rot: 90, w: 8 }, { type: 'goal', x: 97, y: 14, rot: -90, w: 8 }, { type: 'goal', x: 97, y: 50, rot: -90, w: 8 },
  { type: 'line', x1: 14, y1: 2, x2: 14, y2: 62, dash: true }, { type: 'line', x1: 86, y1: 2, x2: 86, y2: 62, dash: true },
];
const ZONE: LegacyObject[] = [{ type: 'label', x: 91.5, y: 32, text: 'Schusszone', rot: 90 }, { type: 'label', x: 8.5, y: 32, text: 'Schusszone', rot: 90 }];

export const MUSTER: Record<string, Draft> = {
  'd-slalom-schuss': {
    objects: [
      { type: 'line', x1: 10, y1: 6, x2: 10, y2: 58, dash: true }, { type: 'cone', x: 10, y: 6 }, { type: 'cone', x: 10, y: 58 },
      { type: 'pole', x: 30, y: 15 }, { type: 'pole', x: 42, y: 25 }, { type: 'pole', x: 52, y: 15 }, { type: 'pole', x: 34, y: 38 }, { type: 'pole', x: 48, y: 46 }, { type: 'pole', x: 60, y: 30 }, { type: 'pole', x: 60, y: 54 },
      { type: 'goal', x: 97, y: 18, rot: -90, w: 8 }, { type: 'goal', x: 97, y: 46, rot: -90, w: 8 }, { type: 'label', x: 5, y: 32, text: 'Start', rot: 90 },
    ],
    focus: 'a a a', balls: 'ab 17,18, db 17,44',
    kids: {
      'a red 14,18 ab': '>22,12>30,9>36,18>37.5,27>42,31>46.5,26>47,17>51,9.5>58,11>68,18 |2 wait:.7 shot:98.6,18 wait:.7 cheer |3 take:ab >88,9>76,6>50,5>26,7>15,17 face:30,17',
      'd blue 14,44 db': '>24,36>34,32>41,41>48,52>55,48>61,47>70,46 | wait:1.1 shot:98.6,46 wait:.6 cheer | take:db >88,56>76,59>50,60>26,58>15,45 face:30,45',
    },
  },
  'f-zwei-gegen-zwei': {
    objects: ZONE, focus: 'd d e', balls: 'b 35,27, wb 49,68',
    kids: {
      'a red 32,26 b': 'wait:.2 5>39,28 ?frei face:72,49 |2 wait:.7 pass:71,48 9>52,18>66,16 | 10>52,24 face:88,40',
      'd red 40,47': 'wait:.4 >54,54>70,50 face:40,28 say@3:Hier! wait:1.2 !frei | get:b wait:.3 >80,50>88,50 shot:98.6,50 wait:.7 !tor cheer | 11>70,50>54,46 face:88,40',
      'e blue 54,25 @32,26': 'wait:.4 5>47,25 | wait:1.2 9.5>62,33>78,42 ?tor |3 take:b face:92,40 say@1.6:Weiter_geht’s! >91,38>82,34>68,34 wait:.4',
      'f blue 50,40 @32,26': 'wait:.8 5>47,33 | wait:1.3 9.5>62,40>76,57 ?tor | wait:.6 >74,60>60,58>48,57 face:68,34',
      'w1 yellow 46,67 @46,30': '', 'w2 green 54,67 @54,30': '',
    },
  },
  'h-haifischbecken': {
    objects: [[16, 12], [84, 12], [16, 52], [84, 52], [50, 32]].map(([x, y]) => ({ type: 'mat', x, y, w: 16, h: 10 })),
    captions: ['Die Fische starten auf den Inseln, höchstens 3 auf einer Insel', '„Fischlein, Fischlein, schwimmt!“: Alle müssen die Insel wechseln', 'Wer im Meer abgeschlagen wird, tauscht mit dem Hai das Leibchen'],
    bibLabel: 'Hai', focus: 'h h i',
    kids: {
      'h white 50,14 + @50,60': '10>38,22>38,38>47,45 face:50,64 step:2 say@2.6:Fischlein,_Fischlein,_schwimmt! wait:1 !los ?letzter wait:.5 step:3 tag:i wait:.5 bib:0 wait:.6 9>70,48>80,50 face:50,40',
      'a red 12,12': '?los wait:.9 >28,20>46,30 face:50,60', 'd blue 20,12': '?los >24,32>14,53 face:50,40',
      'e yellow 80,12': '?los >70,20>54,30 face:50,60', 'f green 88,12': '?los wait:.3 >92,32>88,52 face:50,40',
      'g green 12,52': '?los wait:.1 >10,32>12,12 face:50,40',
      'i purple 20,52': '?los wait:2 !letzter 8.5>32,57>44,60>60,56 ?gefangen:i wait:.9 bib:1 say@2.4:Jetzt_bin_ich_der_Hai! cheer wait:1',
      'j red 84,52': '?los wait:.2 >79,34>88,13 face:50,40', 'k blue 46,32': '?los wait:.2 >36,18>20,11 face:50,40', 'l yellow 54,32': '?los wait:.3 >66,14>79,11 face:50,40',
    },
  },
};
export { ZONE };
