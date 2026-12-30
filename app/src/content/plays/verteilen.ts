import type { Draft } from '.';
import { ZONE } from './muster';
export const VERTEILEN: Record<string, Draft> = {
  'v-zimmer-aufraeumen': {
    focus: 'd a', balls: 'ab 28,20, db 25,33, eb 30,46, gb 75,31, hb 72,47',
    captions: ['Auf „Los!“ schießen alle die Bälle flach durch die Lücken ins andere Zimmer', 'Niemand klettert über die Bank: zurückgekommene Bälle sofort wieder rüberschießen'],
    kids: {
      'tr coach 50,66 ^ @50,30': 'say@1.6:Los! |2 wait:4 say@2:Einfrieren!',
      'a red 25,19 ab': 'wait:.6 >30,26 shot:70,36 wait:.6 | take:gb >36,30 shot:72,34 wait:1', 'd red 22,33 db': 'wait:.6 shot:66,31 wait:.6 | 7>30,38', 'e red 27,47 eb': 'wait:.8 >34,40 shot:46.5,43>38,46 wait:.6 | take:eb >36,37 shot:68,28 wait:1',
      'f blue 76,16': '7>78,22 | 7>74,22', 'g blue 78,30 gb': 'wait:.9 shot:36,24 wait:.6 | take:db >66,32 shot:28,34 wait:1', 'h blue 75,48 hb': 'wait:1.2 >66,40 shot:30,31 wait:.6 | take:ab >70,36 wait:.5 shot:26,44 wait:1',
    },
  },
  'v-zimmer-aufraeumen-draussen': {
    focus: 'a a', balls: 'ab 26,14, db 23,38, eb 28,52, fb 74,17, gb 77,37, hb 72,51',
    kids: {
      'tr coach 50,67 ^ @50,30': 'say@1.6:Los! |2 wait:3.5 say@2:Einfrieren!',
      'a red 23,14 ab': 'wait:.6 shot:78,24 wait:.6 | take:fb pose:sole wait:.3 pose: face:70,24 shot:76,22 wait:1', 'd red 20,38 db': 'wait:.9 shot:70,40 wait:.6 | take:gb face:70,40 shot:78,42 wait:1', 'e red 25,53 eb': 'wait:.7 shot:80,49 wait:.6 | take:hb face:70,48 shot:80,56 wait:1',
      'f blue 77,16 fb': 'wait:.8 shot:32,22 wait:.6 | take:ab face:30,24 wait:.8 shot:24,18 wait:.5', 'g blue 80,36 gb': 'wait:.7 shot:30,29 wait:.6 | take:db face:30,40 wait:1 shot:26,40 wait:.5', 'h blue 75,52 hb': 'wait:1 shot:34,44 wait:.6 | take:eb face:30,50 wait:1.2 shot:24,54 wait:.5',
    },
  },
  'v-vier-ecken': {
    focus: 'a a e', balls: 'ab 38,22, db 60,20, eb 40,41, fb 62,42, gb 48,32',
    kids: {
      'tr coach 50,58 ^ @50,20': 'wait:2.4 |2 say@2.4:Miau! |3 say@2.6:Höchstens_2_pro_Loch!',
      'a red 35,21 ab': '7>44,18>50,22 | >30,16>16,8 | pose:sole', 'd blue 63,19 db': '7>66,28>60,34 | >74,22>86,10 | pose:sole', 'g purple 51,32 gb': '7>42,28>36,32 | wait:.3 >26,20>10,12 | pose:sole',
      'e yellow 37,42 eb': '7>36,36>42,34 | wait:.9 8>28,24>23,18 say@1.6:Voll! | face:20,40 >20,34>13,54 pose:sole wait:.4 cheer', 'f green 65,43 fb': '7>56,46>50,42 | >72,48>86,54 | pose:sole',
    },
  },
  'v-leuchttuerme': {
    focus: 's1 s1 l1', balls: 'ab 36,33, db 65,35',
    captions: ['Ein Schiff passt flach zu einem Leuchtturm im Reifen', 'Das Schiff läuft sofort in einen freien Reifen', 'Der alte Leuchtturm ist jetzt ein Schiff und dribbelt los'],
    kids: {
      'l1 yellow 22,50 @38,31': 'pose:arms ?los pose: get:ab pose:sole wait:.5 |2 |3 pose: >28,42>44,38 pose: face:50,50', 'l2 yellow 78,14 @60,30': 'pose:arms', 'l3 yellow 50,54 @50,20': 'pose:arms wait:1 | |',
      's1 red 38,30 ab @22,50': 'wait:.8 !los pass:24.5,47.5 wait:.8 | >44,20>50,10 face:50,40 pose:arms say@1.8:Ich_leuchte! wait:1.4 |', 's2 red 64,32 db': '6>70,38 | 6>62,42>56,38 | 6>66,32>70,24',
    },
  },
  'v-bienenstock': {
    focus: 'a f a', balls: 'ab 42,25, db 58,25, eb 42,39, fb 58,39',
    kids: {
      'a red 45,27 ab @30,14': 'say@1.8:Summ,_summ! >34,16>26,12>18,12 |2 6>14,20>16,28 |3 >28,26>42,27 pose:sole say@1.6:Nektar! wait:1 pose: >46,18>50,8>58,6', 'd blue 55,27 db @70,14': '>66,16>74,12>82,12 | 6>86,20>82,26 | >70,28>58,27 pose:sole wait:1 pose: >64,42>75,52>82,54',
      'e yellow 45,37 eb @30,48': '>34,48>26,52>18,52 | 6>12,44>18,38 | >30,38>42,37 pose:sole wait:1.2 pose: >44,48>50,56>56,58', 'f green 55,37 fb @74,20': 'wait:.6 >64,24>68,18 face:76,12 say@1.6:Besetzt! wait:.4 | wait:.4 >60,18>50,8>40,7 | wait:.6 >38,20>44,24',
    },
  },
  'v-zonen-funino': {
    focus: 'a a d', balls: 'b 38,18',
    kids: {
      'a red 35,18 b': '>44,12>54,17 |2 face:62,42 wait:.3 pass:63,44 8>64,14 |3 8>70,20 wait:.4 cheer', 'd red 36,46': '>48,50>60,46 | get:b wait:.3 >68,40>78,43 | >88,48 shot:98.6,50 wait:.5 cheer',
      'e blue 62,17': '7>60,20 | 7>72,18 | 7>78,20', 'f blue 62,50': '7>70,50 | 7>74,54 | 8>80,56',
    },
  },
  'v-breit-mach-funino': {
    objects: [{ type: 'line', x1: 14, y1: 32, x2: 86, y2: 32, dash: true }, ...ZONE], focus: 'a d a', balls: 'b 58,18',
    kids: {
      'a red 55,18 b': '>70,8>89,14 shot:98.6,14 say@1.4:Ein_Punkt! wait:.8 |2 take:b >82,20>70,22 face:80,46 pass:80,46 wait:1.4 |3 9>74,34>64,38 get:b wait:.2 >68,26>82,16>89,14 shot:98.6,14 say@2:Zauberball! wait:.4 cheer', 'd red 50,46': '8>62,48 | 8>78,48 ?quer get:b >89,50 shot:98.6,50 say@1.6:Zwei_Punkte! wait:1 | take:b >86,44>78,42 face:66,38 pass:66,38 wait:1.2',
      'e blue 72,20': '7>78,20 | 7>74,28 !quer | 7>78,34 wait:.8 7>80,28', 'f blue 68,42': '7>70,40 | 7>70,46 | 7>72,50',
    },
  },
  'v-haufen-pfiff': {
    focus: 'a a e', balls: 'b 42,28, n 52,60',
    kids: {
      'tr coach 50,63 ^ n @50,20': 'wait:2.6 |2 say@2.4:Eiszapfen! wait:2.4 |3 say@2:Wer_steht_allein? wait:2.2 face:69,50 pass:68,50 wait:.3 say@1.6:Auftauen!',
      'a red 39,28 b': '6>46,24>42,31 | wait:1.6 | face:70,50 pose:point ?weiter pose: 8>50,36', 'd red 28,44': '7>36,38 | | face:70,50 pose:point ?weiter pose: 8>46,46', 'e red 58,14': '8>70,30>71,50 face:50,40 | | pose:arms wait:1.6 pose: get:n !weiter >86,50 shot:98.6,50 wait:.4 cheer',
      'f blue 54,36': '7>46,37 | | face:70,50 pose:point ?weiter pose: 8>60,44', 'g blue 60,20': '7>47,28 | | face:70,50 pose:point ?weiter pose: 8>62,36', 'h blue 74,42': '7>72,18 | | wait:1',
    },
  },
  'v-drei-strassen': {
    focus: 'd d d', balls: 'b 38,32',
    kids: {
      'a red 38,12': '7>50,12 |2 7>60,12 |3 8>76,12', 'd red 35,32 b': '7>48,33 | face:56,50 pass:57,50 7>66,36 get:b wait:.3 | >80,30>87,30 shot:98.6,15.5 wait:.6 cheer', 'e red 38,52': '7>54,52 | get:b wait:.2 face:68,37 pass:67,38 wait:1.2 | 8>74,54',
      'f blue 62,12': '7>64,14 | 7>72,14 | 7>84,18', 'g blue 62,32': '7>58,29 | 7>72,28 | 7>76,35', 'h blue 64,52': '7>66,50 | 7>72,48 | 7>84,48',
    },
  },
};
