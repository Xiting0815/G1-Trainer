import type { Draft } from '.';

export const DRAUSSEN: Record<string, Draft> = {
  'd-ampel-dribbling': {
    focus: 'a a a', balls: 'ab 24,15, db 69,13, eb 28,37, fb 67,37',
    kids: {
      'tr coach 50,54 ^ @50,20': 'say@1.8:Grün! wait:3 step:2 say@2:Gelb! | step:3 say@2.4:Rot! wait:2.6',
      'a red 21,14 ab': '>34,20>48,14>60,18 3.5>68,20 |3 pose:sole', 'd blue 72,13 db': '>58,28>44,28>32,24 3.5>25,22 | pose:sole',
      'e yellow 25,38 eb': '>36,44>50,38>60,42 3.5>67,43 | pose:sole', 'f green 70,38 fb': '>80,28>82,16>76,9 3.5>69,8 | pose:sole',
    },
  },
  'd-tunnel-fangen': {
    captions: ['Die Fänger versuchen, die anderen abzuschlagen', 'Abgeschlagen: mit gegrätschten Beinen stehen bleiben', 'Ein freies Kind krabbelt durch die Beine, schon ist es wieder frei'],
    focus: 'f a d',
    kids: {
      'f orange 38,32 #Fänger + @60,22': 'wait:.5 tag:a |2 wait:1 9>72,40>64,50 |3 9>50,54>38,50',
      'a red 58,22': '8>66,17>74,16 ?gefangen:a pose: face:74,40 | pose:tunnel say@2:Tunnel! | ?frei pose: say@1.6:Danke! >82,28>80,40',
      'd blue 28,16': '9>22,10>34,8 | 9>46,10>54,12 | >64,15 pose:crawl 5>74,16>84,16 pose: !frei cheer',
      'e yellow 62,48': '9>74,54>82,46 | 9>84,54 | wait:.5 9>72,56',
      'g green 28,48': '9>20,42>22,32 | 9>24,42 | 9>30,34>36,28',
    },
  },
  'd-autofahrt-stadt': {
    focus: 'a a a', balls: 'ab 22,11, db 86,22, eb 71,53, fb 14,41',
    kids: {
      'tr coach 64,38 ^ @50,60': 'say@2.2:Autobahn! |2 say@2.2:Kurve! |3 say@2.6:Umdrehen!',
      'a red 19,11 ab': '12>45,11>64,11 | 8>78,10>85,13>86,24 | face:86,10 >86,14>78,10>56,11', 'd blue 86,19 db': '12>86,32>86,42 | 8>85,51>74,53 | face:86,53 >84,52>86,42>86,32',
      'e yellow 74,53 eb': '12>50,53>32,53 | 8>18,53>14,42 | face:14,54 >15,52>30,53>50,53', 'f green 14,44 fb': '12>14,32>14,20 | 8>16,11>30,11 | face:14,11 >15,13>14,22>14,32',
    },
  },
  'd-huetchentore-sammeln': {
    focus: 'a a', balls: 'ab 10,16, db 50,12, eb 23,36, fb 65,50',
    kids: {
      'a red 7,16 ab': '>18,16>28,16 say@1.2:Eins! |2 >40,26>56,34>66,34 say@1.4:Zwei! >78,30>90,30 say@1.4:Drei!',
      'd blue 53,12 db': '>42,12>32,10 say@1.2:Eins! | >20,8>12,16>18,16>26,20 say@1.4:Zwei! >30,30>30,36>22,40',
      'e yellow 20,36 eb': '>30,36>40,38 say@1.2:Eins! | >42,48>46,54>56,54 say@1.4:Zwei! >66,56>74,50>84,46',
      'f green 62,50 fb': '>74,50>82,50 say@1.2:Eins! | >90,42>86,30>78,24 say@1.4:Zwei! >72,17>62,16>56,20',
    },
  },
  'd-baelle-klauer': {
    focus: 'a k f', balls: 'ab 30,17, db 69,15, eb 32,47, fb 68,46',
    kids: {
      'k orange 50,32 #Katze +': '8>56,28>54,36 |2 poke:fb>95,54 | 8>58,34>48,34 step:3 wait:2',
      'a red 27,16 ab': '8>40,16>42,26 | 8>30,30>24,22 | 8>34,16>46,18', 'd blue 72,14 db': '8>76,24>66,24 | 8>78,18>72,10 | 8>62,10>56,16',
      'e yellow 29,48 eb': '8>40,50>44,42 | 8>34,38>24,42 | 8>24,52>36,54', 'f green 71,47 fb': '6>66,42>62,40 | ?weg:fb wait:.7 | wait:.6 take:fb >92,50>80,46>72,48',
    },
  },
  'd-eichhoernchen': {
    focus: 'a a', balls: 'n1 47.5,29.5, n2 52.5,29.5, n3 47.5,34.5, n4 52.5,34.5, n5 50,27, n6 50,37, n7 50,32',
    kids: {
      'tr coach 50,58 ^ @50,20': 'say@1.6:Los!',
      'a red 14,12 @50,32': 'wait:.6 take:n1 |2 >34,18>14,9 pose:sole wait:.5 pose: say@1.4:Eine_Nuss! wait:.4 face:50,32 take:n5 >36,16>10,12',
      'd blue 86,12 @50,32': 'wait:.6 take:n2 | >66,18>86,9 pose:sole wait:.7 pose: face:50,32 take:n7 >66,20>91,13',
      'e yellow 14,52 @50,32': 'wait:.6 take:n3 | >34,46>14,56 pose:sole wait:.5 pose: face:50,32 >34,50>42,42',
      'f green 86,52 @50,32': 'wait:.6 take:n4 | >66,46>86,56 pose:sole wait:.7 pose: face:50,32 take:n6 >66,48>91,51',
    },
  },
  'd-torschuss-kanone': {
    focus: 'a a a', balls: 'ab 14,12, db 14,26, eb 14,40, fb 14,54',
    kids: {
      'a red 10,12 ab': '>40,13>61,14 |2 wait:.6 shot:98.6,16.5 say@1.2:Bumm! wait:1.4 |3 take:ab >88,8>70,4>40,3>16,9', 'd blue 10,26 db': '>40,26>61,26 | wait:1.1 shot:98.6,19.5 wait:1 | wait:.9 take:db >84,12>66,9>40,8>14,18',
      'e yellow 10,40 eb': '>40,40>61,40 | wait:.9 shot:98.6,44.5 wait:1 | wait:.9 take:eb >84,52>66,56>40,57>14,46', 'f green 10,54 fb': '>40,53>61,52 | wait:.7 shot:98.6,47.5 say@1.2:Bumm! wait:1 | take:fb >88,58>70,61>40,62>16,56',
    },
  },
  'd-wettlauf-duell': {
    focus: 'a a a', balls: 'b 53,27, wb 43,59',
    kids: {
      'tr coach 50,26 ^ b @90,30': 'wait:.8 pass@16:80,30 |2',
      'a red 47,36 @90,32': 'wait:.9 !los | take:b |3 >85,24>89,30 shot:98.6,33 wait:.5 cheer', 'd blue 55,40 @90,32': 'wait:.9 | wait:.3 10.5>76,38>86,37 | face:86,24 7>90,34>91,37 wait:.8',
      'w1 yellow 40,60 @46,60': '', 'w2 green 46,60 @40,60': '', 'w3 purple 57,60 @70,30': '',
    },
  },
  'd-huetchen-kegeln': {
    skittles: true, focus: 'a f', balls: 'ab 23,12, db 23,32, eb 23,52',
    kids: {
      'a red 20,12 ab': 'wait:.4 pass:76,12 |2', 'd red 20,32 db': 'wait:1 pass:76,32 |', 'e red 20,52 eb': 'wait:1.6 pass:76,52 | wait:.4',
      'f blue 79,12 @20,12': 'get:ab pose:sole wait:.4 pose: | wait:.3 pass:24,31.5 wait:.8 cheer', 'g blue 79,32 @20,32': 'get:db pose:sole wait:.4 pose: | wait:1 say@2:Alle_neune!', 'h blue 79,52 @20,52': 'get:eb pose:sole wait:.4 pose: | wait:1.1 pass:24,32.5 wait:1',
    },
  },
  'd-fussball-golf': {
    focus: 'a a a', balls: 'ab 12,51, db 6,40',
    kids: {
      'a red 9,53 ab': 'wait:.3 say@1:Eins! pass:36,43.5 wait:.3 take:ab |2 face:50,20 say@1:Zwei! pass:54,14 >44,30>50,20 take:ab face:71,39 say@1:Drei! pass:76,44 >62,28>71,39 take:ab |3 face:96,12 say@1:Vier! shot:97.5,12 wait:.9 say@2:Nur_4_Schüsse! cheer',
      'd blue 5,43 db @30,45': 'wait:1.5 | wait:1 pass:33,45.5 wait:.3 take:db | face:50,20 wait:.4 pass:53,15 >44,32>50,20 take:db',
    },
  },
  'd-farben-tor': {
    focus: 'a a a', balls: 'ab 42,26, db 56,27, eb 45,38, fb 56,39',
    kids: {
      'tr coach 50,58 ^ @50,20': 'wait:2.6 |2 say@2.4:Rot! | step:3 wait:.6 say@2.4:Nächster_Alarm!',
      'a yellow 39,25 ab': '8>50,24>58,32 | wait:.4 >40,22>18,14 shot:1.4,12 wait:.8 cheer | take:ab >14,8>40,28', 'd green 59,26 db': '8>58,38>48,39 | wait:.4 >66,46>82,52 shot:98.6,51 wait:.8 cheer | take:db >86,54>60,36',
      'e purple 42,39 eb': '8>42,30>50,30 | wait:1 >36,30>20,20 shot:1.4,14 wait:.4 | wait:.6 take:eb >18,28>40,37', 'f white 59,40 fb': '8>60,30>54,24 | wait:1 >68,34>82,45 shot:98.6,53.5 wait:.4 | wait:.8 take:fb >82,36>60,27',
    },
  },
  'd-2gegen2-minitore': {
    focus: 'a a a', balls: 'ab 25,52, gb 75,12',
    kids: {
      'a red 23,54 ab': '8>24,44>30,36 |2 pass:38,24 9>28,24>24,16 get:ab wait:.2 shot:26,2.6 wait:.6 cheer |3 >34,28>46,26>62,22', 'd red 36,46': '>40,34>39,25 | get:ab wait:.3 pass:25,13 wait:1.5 | wait:.5 >46,34>60,38>68,38',
      'e blue 20,24': '7>24,28 | 8>34,28 | 8>20,20', 'f blue 34,20': '7>34,28 | 7>32,18 | 8>32,22',
      'g yellow 73,10 gb': '8>78,20>72,28 | 8>74,36>78,44 shot:74,61.4 wait:.5 | wait:.4 >62,50>44,46>34,46', 'h yellow 86,18': '8>88,30 | 8>88,44 | wait:.9 >66,56>44,56>22,46',
      'i green 66,40': '7>70,36 | 7>68,46 | 8>72,54', 'j green 82,44': '7>80,38 | 7>86,50 | 8>84,50',
    },
  },
  'd-wm-turnier': {
    focus: 'a1 b1', balls: 'ab 22,40, cb 72,24',
    captions: ['Alle Felder spielen gleichzeitig 2 gegen 2, je 3–4 Minuten', 'Nach jedem Spiel neues Feld und neuer Gegner: A–C und B–D'],
    kids: {
      'a1 red 20,43 ab #A': '8>12,32>18,18>24,14 shot:26,2.6 wait:.6 cheer |2 wait:.6 8>18,40', 'a2 red 34,48 #A': '8>38,34>36,24 | wait:.6 8>34,46',
      'b1 blue 22,24 #B': '7>24,30>28,18 | wait:.6 >44,12>70,14 say@1.8:Neuer_Gegner!', 'b2 blue 34,28 #B': '7>30,30 | wait:1 >48,22>84,20',
      'c1 yellow 70,21 cb #C': '8>84,32>82,44>76,50 shot:74,61.4 wait:.5 | wait:.6 >56,42>38,18>22,18', 'c2 yellow 84,18 #C': '8>70,34 | wait:.6 >56,30>36,26',
      'd1 green 66,42 #D': '7>74,42 | wait:.6 8>70,46', 'd2 green 80,46 #D': '7>86,50 | wait:.6 8>84,46',
    },
  },
  'd-dribbeltore-3gegen3': {
    focus: 'a a e', balls: 'b 18,18',
    kids: {
      'a red 15,18 b': '>30,18>40,18 say@1.6:Ein_Punkt! |2 >46,24>56,32>50,32>42,32 say@1.6:Zwei_Punkte! wait:.4 |3 wait:1.4 9>50,40', 'd red 20,42': '9>32,34>38,42 | 8>44,46 | 9>56,54>64,54',
      'e blue 48,14': '7>46,11 | 8>42,22>34,27 | wait:.3 steal:b >38,42>54,42>70,46>82,46 say@1.8:Punkt_für_Blau!', 'f blue 46,46': '7>50,42 | 8>60,44 | 9>80,34>88,38',
    },
  },
  'd-linienfussball': {
    focus: 'a a e', balls: 'b 43,24',
    kids: {
      'a red 40,24 b': '>52,16>66,10>76,12 |2 >86,13>95.5,15 pose:sole say@1.8:Punkt! wait:1.4 pose: drop |3 11>78,18>66,22', 'd red 42,46': '9>56,48>66,48 | 8>76,48 wait:.6 cheer | 10>62,42',
      'e blue 60,28': '9>68,22>74,20 | 8>84,20 | take:b face:94,30 >92,34>80,36>66,32', 'f blue 64,44': '8>74,38 | 8>82,34 | wait:.4 9>78,52>64,54',
    },
  },
};
