import type { Draft } from '.';
import { ZONE } from './muster';
const W2 = { 'w1 yellow 40,67 @40,30': '', 'w2 green 46,67 @46,30': '' };
export const FUNINO_UEBUNGEN: Record<string, Draft> = {
  'f-vier-garagen': {
    focus: 'a a a', balls: 'ab 42,18, db 48,45, eb 55,27, fb 53,51',
    kids: {
      'a red 39,18 ab': '>60,17>82,15 |2 >88,14 shot:98.6,14 wait:.6 cheer |3 take:ab >84,30>58,38', 'd red 45,45 db': '>64,46>80,48 | wait:.5 >88,50 shot:98.6,50 wait:.6 cheer | take:db >84,40>58,48',
      'e blue 58,27 eb': '>38,26>18,15 | wait:.2 >12,14 shot:1.4,14 wait:.6 cheer | take:eb >16,28>42,30', 'f blue 56,51 fb': '>36,54>20,51 | wait:.7 >12,50 shot:1.4,50 wait:.6 cheer | take:fb >16,40>42,40',
    },
  },
  'f-offenes-tor': {
    objects: ZONE, focus: 'a a d', balls: 'b 13,32, b2 17,66',
    kids: {
      'a red 10,32 b': '>26,31>44,30 |2 6>52,29 say@1.6:Unten_ist_offen! >66,40>88,47 shot:98.6,50 wait:.7 cheer |3 9>76,44>66,40 5>62,38', 'd blue 88,32': '9>76,30>68,28 | 7>70,20 wait:.6 9>80,38 | take:b >82,38>56,26>34,20>14,15 shot:1.4,14 wait:.5 cheer',
      'w1 red 6,67 @30,40': '', 'w2 red 14,67 @30,40': '', 'w3 blue 86,67 @70,40': '', 'w4 blue 94,67 @70,40': '',
    },
  },
  'f-zauberzone': {
    focus: 'a a a', balls: 'b 72,20', captions: ['Tore zählen nur aus der Zauberzone', 'In die Zone kommt man durch Dribbeln oder einen Pass zum Freund', 'Schuss von außerhalb zählt nicht: Blau startet an der Grundlinie'],
    kids: {
      'a red 69,20 b': '>80,18>89,16 shot:98.6,14 say@1.6:Zählt! wait:1 |2 take:b >82,24>66,24 face:90,46 pass:87,46 wait:1 |3 >74,40 ?frei take:b wait:.3 face:98,50 shot:98.6,50 say@1.8:Zählt_nicht! wait:1.4 !blau 9>58,30', 'd red 52,44': '9>64,46 | wait:.8 >76,52>90,47 get:b pose:sole wait:.8 pose: drop | !frei wait:.4 9>70,54>56,48',
      'e blue 72,32': '8>78,27 | 7>70,30 | 8>84,34 ?blau take:b face:92,34 >90,34>74,30', 'f blue 66,50': '7>74,44 | 7>72,44 | 8>76,30>84,20 ?blau wait:1.5 >66,14', ...W2,
    },
  },
  'f-eindribbeln': {
    objects: ZONE, focus: 'a a e', balls: 'b 42,59',
    kids: {
      'a red 40,54 b': '7>44,61.5 face:48,40 pose:sole say@1.6:Auf_die_Linie! wait:1 pose: >50,48>58,42 |2 8>50,54>42,61 face:32,44 pose:sole wait:.4 pose: pass:31,42 wait:1.2 |3 7>41,61 get:b face:50,40 pose:sole say@2:Drei_Riesenschritte! wait:2 pose: >50,46', 'd red 30,32': '8>34,38 | 8>30,40 get:b pose:sole wait:.5 | pose: face:39,60 pass:40,59 wait:1',
      'e blue 60,48 @44,60': 'wait:2.4 7>66,46 | 7>56,48 | 7>48,52 face:42,60 wait:1.6 5>60,36', 'f blue 66,28': '7>70,34 | 7>64,28 | wait:1',
    },
  },
  'f-tor-wechsel-neustart': {
    focus: 'a f w', balls: 'b 78,20',
    kids: {
      'a red 75,21 b': '>84,18>89,16 shot:98.6,14 wait:.5 cheer |2 >74,18>54,20 |3', 'd red 66,34': '8>72,32 | 9>54,34>40,34 | wait:.3', 'e red 60,50': '8>66,48 | 9>50,48>34,46 | wait:.3 say@1.8:Wechsel! >33,57>34,66 face:50,40',
      'f blue 80,30': '8>84,24 | take:b face:92,32 >90,32>78,30 | 7>70,32', 'g blue 76,48': '8>78,42 | 8>86,48 | wait:.6 9>74,56>60,66 face:50,40', 'h blue 68,14': '8>76,12 | 8>84,12 | 7>74,14',
      'w red 45,66 #Wechsel @45,30': '| | wait:.6 >48,54>44,46', 'v blue 55,66 #Wechsel @55,30': '| | wait:.6 >62,54>72,46',
    },
  },
  'f-funino-3gegen3': {
    focus: 'a d f', balls: 'b 31,32',
    kids: {
      'a red 28,32 b': 'wait:.3 >36,30 pass:52,18 >46,34 |2 >60,36 | 8>40,28', 'd red 46,18': '6>50,18 get:b >62,14>72,12 | >82,14>89,15 shot:98.6,14 wait:.6 cheer | >70,16>50,14', 'e red 46,46': '>62,52>70,54 | >80,52 | wait:.4 >64,60>56,66 face:50,40',
      'f blue 66,20': '7>70,20 | 8>80,22 | take:b face:92,30 >90,32>74,34', 'g blue 70,34': '7>66,32 | 8>74,32 | 8>84,48', 'h blue 64,46': '7>72,46 | 8>80,44 | 8>84,14',
      'w red 47,66 #Wechsel @47,30': '| |3 wait:.8 >46,52>42,44',
    },
  },
  'f-funino-festival': {
    focus: 'a a', balls: 'b 18,30, gb 82,36',
    kids: {
      'a red 15,29 b': '>26,36>32,40 pass:39,24 wait:.5 |2 wait:.6 >46,10>64,20', 'd red 26,18': '8>36,22 get:b shot:47.8,17 wait:.5 cheer | wait:.6 >44,30>64,40', 'e blue 32,30': '7>38,32 | wait:.6 8>14,22', 'f blue 38,46': '7>42,42 | wait:.6 8>14,42',
      'g yellow 85,35 gb': '>74,46>62,51>52.5,52 cheer | wait:.6 >46,56>36,46', 'h yellow 78,18': '8>66,22 | wait:.6 >60,28>38,28', 'i green 66,30': '7>66,38 | wait:.6 8>88,22', 'j green 74,38': '7>70,36 | wait:.6 8>88,42',
      'tr coach 50,67 ^ @50,30': '|2 say@3:Pfiff!_Feld_wechseln!',
    },
  },
  'f-funino-joker': {
    objects: ZONE, focus: 'j j j', balls: 'b 36,22',
    kids: {
      'j yellow 56,34 #Joker': '4>54,33 get:b |2 face:80,52 wait:.4 pass:81,51 9>62,30 |3 9>54,28>48,30 get:b face:32,46 wait:.4 pass:30,46 wait:.8', 'a red 33,21 b': 'wait:.4 pass:51,31.5 | 8>50,18 | 8>58,14', 'd red 42,46': '>58,56>76,54 | 8>80,53 get:b >88,51 shot:98.6,50 wait:.5 cheer | 9>70,50',
      'e blue 68,20': '7>62,24 | 8>70,30>76,38 | take:b face:80,30 >84,32>66,24 face:48,30 pass:51,30 wait:.6', 'f blue 70,42': '7>66,42 | 8>76,46 | >60,58>36,50 get:b >20,49 wait:.3',
    },
  },
};
