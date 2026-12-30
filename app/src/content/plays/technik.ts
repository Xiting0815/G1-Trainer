import type { Draft } from '.';
import { ZONE } from './muster';
export const TECHNIK: Record<string, Draft> = {
  't-loeschwasser': {
    focus: 'a a a', balls: 'ab 26,22.5, cb 74,22.5, db 34,41.5, eb 66,41.5',
    kids: {
      'tr coach 50,32 ^ @50,60': 'say@2:Wasser_marsch!',
      'a red 26,25 ab': 'wait:.9 shot:29,3 wait:1 |2 take:ab >44,10>50,26>62,39.5 face:66,58 |3 wait:.4 shot:69,61.4 say@1.6:Gelöscht! cheer', 'c blue 74,25 cb': 'wait:1 shot:71,3 wait:1 | take:cb >84,12>84,40>77,39.5 face:72,58 | wait:.7 shot:71.5,61.4',
      'd yellow 34,39 db': 'wait:.9 shot:31,61.4 wait:1 | take:db >44,54>42,30>34,24.5 face:31,4 | wait:.5 shot:31,3 cheer', 'e green 66,39 eb': 'wait:1.1 shot:69,61.4 wait:1 | wait:1.4 take:eb >54,52>52,34>57,25>66,24.5 face:69,4 | wait:.8 shot:69,3',
    },
  },
  't-stangentor': {
    focus: 'a a', balls: 'ab 17,32, cb 61,16, db 78,48',
    kids: {
      'a red 14,32 ab': 'wait:.3 pose:sole wait:.5 pose: shot@24:37,32 >24,42>34,42>37,35 take:ab |2 face:50,32 pass:57,32 >46,22>54,22 take:ab pose:sole say@1.6:Zwei_Tore!', 'c blue 63,14 cb': '7>62,20>63,30 face:70,32 | shot@24:77,32 >66,22>74,22 take:cb', 'd yellow 80,50 db': '7>84,42 | wait:2.4 7>82,50>62,52',
    },
  },
  't-super-mario': {
    objects: ZONE, focus: 'a a', balls: 'ab 24,20, cb 76,44, db 52,30',
    kids: {
      'a red 27,20 ab': '>12,15 shot:1.4,14 say@1.4:Eins! wait:.8 |2 take:ab >20,32>12,46 shot:1.4,50 say@1.4:Zwei! wait:.5 cheer', 'c blue 73,44 cb': '>88,49 shot:98.6,50 wait:.8 | take:cb >80,38>50,38', 'd yellow 49,30 db': '>70,22>78,18 | >89,15 shot:98.6,14 say@1.4:Eins!',
    },
  },
  't-raketenstart': {
    focus: 'c c', balls: 'ab 25,42, cb 50,42, db 75,42',
    captions: ['Ball fallen lassen und mit dem Spann hochschießen', 'Rakete landet: fangen und Punkt zählen, dann Fuß wechseln'],
    kids: {
      'a red 25,40 ab @25,60': 'pose:hold wait:.5 punt:22 |2 say@1.2:Eins! wait:1 punt:24 say@1.2:Zwei! wait:.6', 'c blue 50,40 cb @50,60': 'pose:hold wait:.8 punt:26 | say@1.2:Eins! wait:.8 punt:26 say@1.2:Zwei! wait:.6', 'd yellow 75,40 db @75,60': 'pose:hold wait:1 punt:20 | say@1.2:Eins! wait:1.1 punt:22 say@1.2:Zwei! wait:.6',
    },
  },
  't-halbzeit-schusslinie': {
    objects: ZONE, focus: 'a d', balls: 'ab 30,18, cb 70,46, db 30,46',
    kids: {
      'a red 33,18 ab': '>12,15 shot:1.4,14 wait:.7 |2 take:ab >20,22>28,22 face:36,42 wait:.4 pass:35,43 wait:.5', 'd red 33,46 db': '>12,49 shot:1.4,50 wait:.7 | >22,48>36,45 get:ab >24,52>12,51 shot:1.4,49 say@2:Zählt_doppelt! wait:.4 cheer',
      'c blue 67,46 cb': '>88,49 shot:98.6,50 wait:.7 | 11>60,34>34,30', 'e blue 60,24': '7>50,26 | 9>28,36 7>28,44',
    },
  },
  't-kanonenkugel': {
    focus: 'a a', balls: 'b 38,22',
    kids: {
      'a red 41,22 b': '>30,18>20,18 |2 >11,16 pose:sole say@1.8:In_Ruhe! wait:1 pose: face:2,14 shot:1.4,14 wait:.6 cheer', 'd red 44,44': '8>32,46 | 8>28,46', 'c blue 28,28': '7>22,24 | 7>17.5,19 wait:1', 'e blue 34,38': '7>28,36 | 7>22,34',
    },
  },
  't-pingpong-bank': {
    tipped: true, focus: 'a a a', balls: 'ab 22,31, cb 38,31, db 70,31', objects: [30, 70].flatMap((b) => [{ type: 'bench', x: b, y: 8, w: 24, rot: 0 }, { type: 'cone', x: b - 8, y: 32.5, color: 'orange' }]),
    kids: {
      'a red 22,38 ab @22,10': 'wait:.4 pass:22,9.6>22,34 |2 get:ab pose:sole say@1.4:Stopp! wait:.8 |3 pose: 7>16,34>17,28>26,28>27,38>22,39',
      'c blue 38,38 cb @38,10': 'wait:.8 pass:38,9.6>38,34 | get:cb pose:sole wait:.8 | pose: wait:.3 7>44,34>43,28>34,28>33,38>38,39',
      'd yellow 70,38 db @70,10': 'wait:1 pass:70,9.6>70,34 | get:db pose:sole say@1.4:Stopp! wait:.8 | pose: wait:.2 7>75,34>75,28>66,28>65,38>70,39',
    },
  },
  't-ball-in-kasten': {
    focus: 'b b', balls: 'ab 41,31, cb 59,41',
    kids: {
      'a red 38,31 ab': 'wait:1 5>42,29 |2 face:84,14 pass:83,15 wait:1 say@1.4:Punkt!', 'b red 50,22': 'wait:.3 >64,16>86,13 face:44,30 | get:ab pose:sole wait:.6 cheer', 'c blue 62,41 cb': 'wait:1 5>58,42 | wait:.4 face:16,50 pass:16,49 wait:1', 'd blue 60,32': 'wait:.5 >40,50>13,50 face:56,42 | get:cb pose:sole wait:.6 cheer',
    },
  },
  't-weltraum-invasoren': {
    focus: 'a i', balls: 'ab 28,18, cb 68,18', captions: ['Paare passen sich über den Weltraum zu', 'Der Invasor will abfangen: Annahme weg vom Gegner'],
    kids: {
      'a red 28,15 ab @28,48': 'wait:.4 pass:28,47 wait:.8 7>36,15 |2', 'b red 28,50 @28,18': 'get:ab pose:sole wait:.5 pose: | face:60,50 >40,52 face:36,16 pass:36,18 wait:.8', 'c yellow 68,15 cb @68,48': 'wait:.8 pass:68,47 wait:.8 | 7>76,15 face:76,48 get:cb', 'd yellow 68,50 @68,18': 'get:cb pose:sole wait:.5 pose: | face:84,50 >78,52 face:76,16 pass:76,18 wait:.8',
      'i blue 9,32 #Invasor @40,32': 'wait:1 | 8>26,34>28,34 wait:.6 8>33,32',
    },
  },
  't-tor-pass-jagd': {
    focus: 'a b', balls: 'ab 14,18, cb 56,26',
    kids: {
      'a red 11,18 ab': 'wait:.4 pass:27,18 wait:.8 |2 >20,28>36,40>39,44 face:52,44 get:ab pose:sole say@1.6:Zwei! ', 'b red 30,18 @12,18': 'get:ab wait:.2 | >42,24>56,38>53,44 face:40,44 pass:42,44 wait:.5',
      'c blue 53,26 cb': 'wait:.8 pass:67,26 wait:.8 | >62,36>74,42>78,46 face:90,46 get:cb pose:sole', 'd blue 70,26 @54,26': 'get:cb wait:.2 | >82,32>92,40>91,46 face:78,46 pass:81,46 wait:.5',
    },
  },
  't-rette-tinkerbell': {
    focus: 'a b', balls: 'ab 31,20, cb 69,20',
    kids: {
      'a red 28,20 ab @44,42': 'wait:.4 pass:42,42 say@1.6:Schräg:_5! wait:.8 9>40,20 face:43,42 |2 wait:.6 9>28,40 cheer', 'b red 44,45 @30,20': 'get:ab pose:sole wait:.5 pose: | say@1.8:10_Punkte! >26,48>12,50 shot:1.4,50 wait:.5 cheer',
      'c blue 72,20 cb @56,20': 'wait:.8 pass:59,20 say@1.6:Gerade:_3! wait:.8 9>70,42 face:57,24 | get:cb pose:sole', 'd blue 56,20 @72,20': 'get:cb pose:sole wait:.4 pose: | face:70,42 wait:.6 pass:68,40 wait:.8',
    },
  },
  't-koerperteil-stopp': {
    focus: 'a a', balls: 'ab 24,20, bb 68,17, db 50,44', captions: ['Alle dribbeln kreuz und quer', '„Sohle!“, „Knie!“ oder „Po!“: alle stoppen den Ball sofort damit'],
    kids: {
      'tr coach 86,50 ^ @50,32': 'wait:3 |2 say@1.8:Sohle! wait:2.6 say@1.8:Knie! wait:2.8 say@1.8:Po! wait:2.8',
      'a red 21,20 ab': '9>32,28>44,24 | pose:sole wait:2.4 pose: wait:.4 pose:kneel wait:2.2 pose: wait:.4 pose:sit wait:2', 'b blue 71,16 bb': '9>60,24>62,34 | wait:.2 pose:sole wait:2.4 pose: wait:.4 pose:kneel wait:2.2 pose: wait:.4 pose:sit', 'd yellow 47,44 db': '9>38,50>28,46 | wait:.1 pose:sole wait:2.4 pose: wait:.4 pose:kneel wait:2.2 pose: wait:.4 pose:sit',
    },
  },
  't-farb-signal': {
    focus: 'a a', balls: 'ab 36,31, bb 62,33, db 28,22', captions: ['Alle dribbeln, Augen beim Trainer', 'Trainer zeigt Blau: zum blauen Hütchen und einmal drumherum'],
    kids: {
      'tr coach 50,59 ^ @50,20': 'wait:2.4 pose:arms |2 wait:3 pose:',
      'a red 33,30 ab': '8>42,34>48,32 | >38,42>31,45>25,49>30,55>35,50>38,42', 'b purple 59,32 bb': '8>66,28>72,32 | >76,42>77,49>72,53>67,48>71,42', 'd yellow 25,21 db': '8>34,20>38,26 | wait:1 8>28,36>22,44',
    },
  },
  't-offene-tore': {
    focus: 'a b', balls: 'ab 13,19, bb 54,33, db 40,45', captions: ['Durch gelbe Tore dribbeln', 'Rotes Tor? Mit der Sohle umdrehen und ein gelbes suchen'],
    kids: {
      'a red 10,19 ab': '>20,19>30,20 say@1.2:Eins! |2 >48,14>68,17 pose:sole say@1.2:Zu! wait:.7 pose: >66,28>58,33>50,33', 'b blue 51,33 bb': '>60,33>70,34 say@1.2:Eins! | >80,45 pose:sole say@1.2:Zu! wait:.7 pose: >70,52>54,46>42,45', 'd yellow 37,45 db': '>46,45>55,45 | wait:.6 >66,54>84,56',
    },
  },
  't-tunnelkinder': {
    focus: 'a a', balls: 'ab 20,20, db 46,31',
    kids: {
      't1 blue 32,20 @16,20': 'pose:tunnel', 't2 blue 64,18 @46,20': 'pose:tunnel', 't3 blue 46,43 @46,28': 'pose:tunnel', 't4 blue 78,42 @62,48': 'pose:tunnel',
      'a red 17,20 ab': 'wait:.4 pass:44,20 wait:.6 |2 >28,12>42,17 take:ab face:64,18 pass:76,17 >58,28>70,23 take:ab', 'd yellow 46,28 db': 'wait:.8 pass:46,55 wait:.6 | >54,40>49,52 take:db >60,52 face:78,42 pass:90,36 >72,54>86,42 take:db',
    },
  },
  't-pirateninseln': {
    objects: [...ZONE, ...[[40, 20], [46, 28], [34, 28], [60, 38], [66, 46], [54, 46]].map(([x, y]) => ({ type: 'cone', x, y, color: 'orange' }))], focus: 'a a', balls: 'ab 31,18, bb 69,40',
    kids: {
      'a red 28,18 ab': '>40,14>50,24>48,33>36,33>30,27>32,17 |2 face:90,14 say@1.6:Oben_ist_frei! >50,10>74,14>89,14 shot:98.6,14 wait:.5 cheer', 'b blue 72,41 bb': '>60,33>50,42>50,51>62,52>71,48>70,38 | >56,31>28,40>12,48 shot:1.4,50 wait:.5 cheer', 'x yellow 92,51 @60,46': '',
    },
  },
  't-arm-zeigt-tor': {
    focus: 'a a', balls: 'b 38,25', captions: ['Arm zeigt nach links: Rot greift links an', 'Arm wechselt nach rechts: sofort umdrehen'],
    kids: {
      'tr coach 50,66 ^ @50,30': 'face:10,66 pose:point say@1.8:Links! |2 pose: face:90,66 pose:point say@2:Rechts!', 'a red 41,25 b': 'wait:.8 >30,20>24,20 | wait:.5 face:48,42 pass:47,42 9>50,24>66,20', 'd red 48,44': 'wait:.8 8>38,48 | 8>46,43 get:b >66,50>88,49 shot:98.6,50 wait:.5 cheer',
      'c blue 28,30': '7>20,26 | 8>34,30', 'e blue 36,38': '7>32,40 | wait:.8 8>52,36>62,42',
    },
  },
  't-letztes-tor-zu': {
    focus: 'a d', balls: 'b 32,20', captions: ['Tor oben links ist zu (Schloss-Hütchen)', 'Also: Pass quer und aufs freie Tor unten'],
    objects: [{ type: 'cone', x: 6, y: 14, color: 'red' }, { type: 'label', x: 9, y: 22, text: 'zu' }],
    kids: {
      'a red 35,20 b': '8>24,18 say@1.4:Das_ist_zu! wait:.8 |2 face:20,44 pass:19,44 wait:1', 'd red 38,46': '8>20,46 | get:b >11,49 shot:1.4,50 wait:.5 cheer', 'c blue 22,26': '7>17,20 | 8>16,30', 'e blue 30,38': '7>28,32 | 8>24,40',
    },
  },
  't-leibchen-werfer': {
    focus: 'f a', balls: 'l 36,33.5 1.3, ab 54,28, bb 28,18, db 72,46', captions: ['Fänger wirft das Leibchen auf einen Ball', 'Getroffen: 5 Sohlenroller am Ort, dann weiter'],
    kids: {
      'f orange 34,34 l #Fänger @54,28': 'pose:throw wait:1.2 shot@30:53,28 wait:.8 pose: |2 7>40,38', 'a red 51,26 ab': 'pose:sole wait:2 say@1.6:Getroffen! | wait:.3 pose: wait:.4 pose:sole say@1.8:1,_2,_3,_4,_5! wait:.4 pose: wait:.4 pose:sole wait:.4 pose: wait:.4 pose:sole wait:.4 pose: >64,20>76,22', 'b blue 25,17 bb': '8>18,24>16,36 | 8>20,46>30,50', 'd yellow 69,46 db': '8>80,42>84,32 | 8>84,44>74,52',
    },
  },
  't-drei-leben': {
    focus: 'a b', balls: 'ab 38,22, bb 52,34, db 60,44', captions: ['Ball schützen und anderen wegspitzeln', 'Ball draußen = ein Leben weg, holen und weiter'],
    kids: {
      'a red 35,21 ab': '6>42,24>44,30 face:50,26 |2 wait:.2 ?weg:ab wait:.4 say@1.8:Noch_2_Leben! take:ab >20,30>28,24>40,18', 'b blue 54,36 bb': '6>56,28>50,24 | drop poke:ab>12,38 take:bb 7>40,36', 'd yellow 63,45 db': '7>54,50>44,48 | 7>38,50>50,48',
    },
  },
  't-einbrecher': {
    noGoals: true, focus: 'a a', balls: 'b 38,41',
    kids: {
      'a red 41,41 b': '>30,36>22,46 |2 >12,50>4,50 pose:sole say@1.6:Tor! wait:.6 cheer', 'd red 48,22': '8>32,20 | 8>24,20', 'c blue 24,22': '7>18,26 | 7>14,36', 'e blue 32,30': '7>26,34 | 7>20,40',
    },
  },
  't-el-caos': {
    objects: ZONE, focus: 'a a', balls: 'ab 42,20, db 58,44', captions: ['Alle Paare spielen gleichzeitig 1 gegen 1', '„Wechsel!“: neuer Gegner'],
    kids: {
      'tr coach 50,67 ^ @50,30': '|2 say@2:Wechsel!', 'a red 45,20 ab': '8>34,12>18,16>12,15 shot:1.4,14 wait:.5 | take:ab >24,20>34,26', 'x blue 32,22': '7>22,20 | >36,46>54,48', 'd red 72,36': '7>66,40 | 7>62,42', 'y blue 55,44 db': '8>66,52>82,50>89,50 shot:98.6,50 wait:.4 | 11>70,28>42,28 face:34,26',
    },
  },
  't-bleib-am-ball': {
    focus: 'a x', balls: 'ab 18,30, db 32,46', captions: ['Ball abschirmen, das andere Kind will erobern', 'Erobert: sofort mit Ball ins andere Feld, dort wieder 1 gegen 1'],
    kids: {
      'a red 21,28 ab': '5>16,34>20,42 face:26,37 |2 wait:.4 7>28,42>40,38 >66,34>72,30', 'x blue 27,24': '6>25,34>25,38 | steal:ab >38,30>62,28>78,26 face:70,34 pose:sole say@1.6:Meiner! wait:1', 'd yellow 29,46 db': '5>28,52>34,52 | 5>38,48', 'y green 37,40': '5>38,46 | 5>36,42',
    },
  },
  't-piratenschiff': {
    focus: 'a a', balls: 'ab 47,30, bb 53,34, n1 50,26, n2 47,36, n3 53,29', captions: ['Schatz holen und einmal ums Schiff dribbeln', 'In den eigenen Hafen bringen, dann den nächsten Schatz holen'],
    kids: {
      'a red 30,32': 'take:ab >36,32>37,44>50,50>62,44>63,24>50,14>38,20 |2 >24,16>12,15 shot:1.4,14 say@1.6:Schatz_1! >28,30 take:n2 >36,38', 'b blue 70,32': 'take:bb >64,32>63,20>50,14>37,22>37,42>50,50>62,44 | >76,48>88,49 shot:98.6,50 wait:.3 >72,34 take:n3',
    },
  },
};
