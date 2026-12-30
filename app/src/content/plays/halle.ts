import type { Draft } from '.';
export const HALLE: Record<string, Draft> = {
  'h-ballzauberer': {
    focus: 'a a a', balls: 'ab 26,17, db 70,15, eb 30,45, fb 70,45',
    kids: {
      'tr coach 50,65 ^ @50,20': 'wait:2.8 |2 say@2.2:Simsalabim! wait:2.4 |3 say@2.4:Hokuspokus!',
      'a red 23,16 ab': '>34,22>44,20 | pose:sole | pose: 3>47,20 face:30,20 3>43,20 face:60,20 3>47,20', 'd blue 73,14 db': '>62,18>60,30 | pose:sole | pose: 3>60,33 face:60,10 3>60,29 face:60,50 3>60,33',
      'e yellow 27,46 eb': '>38,44>44,38 | pose:sole | pose: 3>47,38 face:30,38 3>43,38 face:60,38 3>47,38', 'f green 73,46 fb': '>80,38>76,28 | pose:sole | pose: 3>73,28 face:90,28 3>77,28 face:60,28 3>73,28',
    },
  },
  'h-feuer-wasser-blitz': {
    focus: 'a a a',
    kids: {
      'tr coach 92,32 ^ @50,32': 'wait:1.6 say@2.2:Blitz! wait:2 |2 say@2.2:Feuer! |3 say@2.2:Wasser!',
      'a red 18,24': '>30,34>40,30 pose:crouch | pose: >30,44>24,54 pose:sit | pose: >18,34>20,8 face:20,30', 'd blue 46,20': '>36,18>26,24 pose:crouch | pose: >22,40>32,54 pose:sit | pose: >34,30>32,8 face:32,30',
      'e yellow 60,42': '>70,38>72,28 pose:crouch | pose: >78,40>76,54 pose:sit | pose: >80,34>78,8 face:78,30', 'f green 80,24': '>68,20>58,22 pose:crouch | pose: >60,40>68,54 pose:sit | pose: >62,30>66,8 face:66,30',
      'g purple 34,44': '>46,46>54,38 pose:crouch | pose: >52,48>62,54 pose:sit | pose: >46,34>38,14>37,8 face:37,30',
    },
  },
  'h-farben-tankstelle': {
    focus: 'a a a', balls: 'ab 32,20, db 64,18, eb 36,41, fb 68,39',
    kids: {
      'tr coach 50,60 ^ @50,20': 'wait:2.6 |2 say@2.4:Gelb! |3 wait:.8 say@2:Tank_voll!',
      'a red 29,19 ab': '>40,26>48,24 | >30,32>14,46 | pose:sole wait:1.6 pose: >30,36>42,26', 'd blue 67,17 db': '>58,24>60,34 | wait:.4 >42,46>20,56 | pose:sole wait:1.2 pose: >34,50>56,36',
      'e yellow 33,42 eb': '>42,40>38,34 | >26,40>13,52 face:8,54 | pose:sole wait:1.8 pose: >20,42>30,28', 'f green 71,39 fb': '>76,30>66,26 | wait:.6 >50,38>26,50 | pose:sole wait:1 pose: >44,44>66,40',
    },
  },
  'h-fuchsschwanz-jagd': {
    focus: 'a a a', balls: 'ab 28,19, db 70,17, eb 31,45, fb 72,45', bibLabel: 'Jäger',
    captions: ['Die Füchse dribbeln, das Leibchen steckt hinten locker in der Hose', 'Zwei Jäger versuchen, Schwänze zu ziehen', 'Schwanz verloren? Aufheben, wieder einstecken und weiterdribbeln'],
    kids: {
      'j1 white 50,20 +': '7>48,28 |2 tag:a say@1.6:Hab_ihn! |3 7>30,20', 'j2 white 50,46 +': '7>56,42 | wait:.3 7>66,48 | 7>70,34',
      'a red 25,18 ab ~': '9>34,24>38,32 | 8>30,40>24,36 ?gefangen:a wait:.4 | pose:crouch wait:1.6 pose: tail:1 say@1.6:Wieder_dran! 9>32,46>46,50', 'd blue 73,16 db ~': '9>64,20>62,28 | 8>72,18 | 8>58,14>48,18',
      'e yellow 28,46 eb ~': '9>38,46>42,40 | 8>46,52>36,52 | 8>22,52', 'f green 75,46 fb ~': '8>80,36>76,30 | 8>82,40 | 8>78,50>62,50',
    },
  },
  'h-linien-stadt': {
    focus: 'a e a', balls: 'ab 38,16, db 28,30, eb 60,48, fb 72,28',
    kids: {
      'a red 35,16 ab': '7>62,16 |2 5>69,15 pose:sole say@2.4:1,_2,_3! wait:2.2 pose: 7>71,17>72,28 |3 face:72,16 7>72,20>66,16>58,16>50,20>42,16 say@1.4:Tüüüt! 7>36,16', 'd blue 28,27 db': '6>28,40 | 6>28,44>32,48>40,48 | wait:1',
      'e yellow 63,48 eb': '7>54,48 | wait:1 7>72,49>72,52 face:72,40 pose:sole wait:.5 | pose:', 'f green 72,31 fb': '6>72,20>66,16>50,16 | 7>32,15 face:28,16 pose:sole wait:2 pose: | face:50,16 7>42,14>50,12>60,16 say@1.4:Tüüüt!',
    },
  },
  'h-garage-einparken': {
    focus: 'a a a', balls: 'ab 36,19, db 62,18, eb 32,45, fb 68,43',
    kids: {
      'tr coach 50,62 ^ @50,30': 'wait:2.6 |2 say@2.2:Feierabend! |3 say@2.4:Guten_Morgen!',
      'a red 33,18 ab': '>42,22>44,30 | 8>40,31>34.5,33.5 | pose:sole wait:1.4 pose: 9>24,28>28,14>38,10', 'd blue 65,17 db': '>58,24>56,30 | 8>60,31>64,32 | pose:sole wait:1.2 pose: 9>74,32>80,26',
      'e yellow 29,46 eb': '>38,42>42,44 | 8>44,49>47,51 | pose:sole wait:1.5 pose: 9>54,54>64,50', 'f green 71,44 fb': '>78,38>74,34 | 8>78,42>81,48 | pose:sole wait:1.3 pose: 9>88,54>90,40>84,30',
    },
  },
  'h-wand-pingpong': {
    focus: 'b b b', balls: 'ab 22,40, bb 50,40, cb 78,40',
    kids: {
      'a red 22,43 ab': 'wait:.3 pass:22,6>22,39 |2 get:ab pose:sole wait:.8 |3 pose: wait:.3 pass:22,6>22,39 say@1.4:Acht! get:ab pose:sole wait:.4 pose: pass:22,6>22,39 say@1.4:Neun! get:ab pose:sole',
      'b blue 50,43 bb': 'wait:.6 pass:50,6>50,39 | get:bb pose:sole say@1.4:Stopp! wait:.8 | pose: pass:50,6>50,39 say@1.4:Neun! get:bb pose:sole wait:.4 pose: pass:50,6>50,39 say@1.6:Zehn! get:bb pose:sole wait:.3 cheer',
      'c yellow 78,43 cb': 'wait:.9 pass:78,6>78,39 | get:cb pose:sole wait:.6 | pose: wait:.6 pass:78,6>78,39 say@1.4:Sieben! get:cb pose:sole wait:.4',
    },
  },
  'h-dschungel-expedition': {
    focus: 'a f g', balls: 'gb 38,53, ab 40,56',
    kids: {
      'a red 9,17': '6>12,13>17,12>39,12 | 7>46,16 |3 7>60,20>72,12', 'e yellow 47,12': '4>51,12 pose:roll 4>61,12 pose: 6>68,14 |2 6>76,18>84,24>86,32 | 6>82,40>76,44',
      'f green 86,38': 'wait:1 | 7>80,45 pose:hop 5>74,46>64,46>54,46>44,46 pose: | wait:.6 7>42,52', 'g purple 60,54': '7>48,55 | wait:1 6>42,53 | take:gb 7>36,54>32,45>24,50>16,44>12,47 say@1.6:Geschafft! wait:.3 drop 8>8,34>9,18',
    },
  },
  'h-ball-abenteuerpfad': {
    focus: 'a a a', balls: 'ab 10,29, db 82,46',
    kids: {
      'a red 8,31 ab': '7>12,28>16,19.5>20,24>24,28.5>28,24>32,19.5>36,24>40,28.5>46,25 face:60,24 pass:66,24 >48,31>62,31 take:ab |2 7>70,24 pose:sole say@1.4:Nest! wait:1.2 pose: 7>80,24 shot:98,24 wait:.6 cheer |3 take:ab >88,38>70,52>40,52>12,38',
      'd blue 84,44 db': '8>60,52>36,50>12,36 | wait:1 7>8,31 | 7>12,28>16,19.5>20,24>24,28.5>28,24>32,19.5>38,22',
    },
  },
  'h-flipper-bande': {
    tipped: true, focus: 'a d d', balls: 'ab 16,18, eb 66,18, gb 16,46, ib 66,46',
    captions: ['Kind A spielt den Ball schräg gegen die Bank', 'Der Ball prallt ab und rollt zu Kind B', 'B stoppt mit der Sohle und spielt schräg zurück an die Bank'],
    kids: {
      'a red 14,20 ab #A @25,8': 'wait:.5 pass@20:25,7.4>34,17 wait:1 |2 |3 get:ab pose:sole say@1.4:Zwei!', 'd red 36,20 #B @25,8': '| get:ab pose:sole say@1.4:Eins! wait:1 | pose: face:25,8 pass@20:25,7.4>16,17',
      'e blue 64,20 eb #A @75,8': 'wait:.9 pass@20:75,7.4>84,17 | | get:eb pose:sole', 'f blue 86,20 #B @75,8': '| get:eb pose:sole wait:.5 | pose: face:75,8 pass@20:75,7.4>66,17',
      'g yellow 14,44 gb #A @25,56': 'wait:.7 pass@20:25,56.6>34,47 | | get:gb pose:sole', 'h yellow 36,44 #B @25,56': '| get:gb pose:sole wait:.5 | pose: wait:.4 face:25,56 pass@20:25,56.6>16,47',
      'i green 64,44 ib #A @75,56': 'wait:.6 pass@20:75,56.6>84,47 | | get:ib pose:sole', 'j green 86,44 #B @75,56': '| get:ib pose:sole wait:.5 | pose: wait:.3 face:75,56 pass@20:75,56.6>66,47',
    },
  },
  'h-kegelbahn': {
    tipped: true, skittles: true, focus: 'a a a', balls: 'ab 26,43, db 42,43, eb 58,43, fb 74,43',
    captions: ['Alle stehen mit Ball an der Abschusslinie, auf „Kegel frei!“ schießen alle', 'Der Ball prallt an der Bande ab: holen, zurückdribbeln, wieder schießen', 'Alle Kegel liegen: „Stopp!“, Sohle auf den Ball, dann gemeinsam aufstellen'],
    kids: {
      'tr coach 92,48 ^ @50,20': 'say@1.8:Kegel_frei! |2 |3 say@2.2:Stopp!',
      'a red 26,46 ab': 'wait:.9 shot:26,6.8>28,26 wait:1.4 | take:ab >30,34>34,45 face:34,10 shot:34,6.8>33,30 wait:1 take:ab >28,45 | pose:sole wait:1.6 pose: drop >30,20 pose:crouch', 'd blue 42,46 db': 'wait:1 shot:42,6.8>44,24 wait:1.4 | take:db >46,34>50,45 face:50,10 shot:50,6.8>48,30 wait:1 take:db >43,45 | pose:sole wait:1.6 pose: drop >44,20 pose:crouch',
      'e yellow 58,46 eb': 'wait:.9 shot:58,6.8>60,25 wait:1.4 | take:eb >62,34>66,45 face:66,10 shot:66,6.8>64,30 wait:1 take:eb >60,45 | pose:sole wait:1.6 pose: drop >60,20 pose:crouch', 'f green 74,46 fb': 'wait:1.1 shot:74,6.8>75,24 wait:1.4 | take:fb >78,34>77,45 pose:sole | wait:1.6 pose: drop >74,20 pose:crouch',
    },
  },
  'h-zirkus-bambini': {
    focus: 'a i a', balls: 'gb 13,46, hb 26,58, ib 60,53, jb 60,43',
    kids: {
      'a red 9,14': '4>12,14>34,14 5>40,16 |2 4>36,14>16,14 |3 say@1.6:Wechsel! >40,18>62,20', 'd red 14,22': '5>30,22 | 5>14,22 | wait:.5 >44,24>70,22',
      'e blue 60,14': 'pose:roll 4>74,14 pose: | pose:crawl 4>88,14 pose: | >92,22>88,42', 'f blue 80,22': 'wait:.6 pose:crawl 4>90,20 pose: | 5>78,22 | >72,30>74,42',
      'g yellow 10,46 gb': 'pose:hold toss:9 toss:9 pose: | 7>14,38>24,40>34,38 | drop >20,32>12,22', 'h yellow 24,59 hb': 'pose:hold wait:.4 toss:9 pose: | 7>36,58>38,48 | drop wait:.4 >28,34>24,22',
      'i green 57,55 ib': '5>62,50 | 5>65,48.5 pose:sole say@1.4:Sitz! wait:1 pose: 5>75,48 pose:sole wait:1 pose: 5>80,54 | drop >60,58>40,52', 'j green 60,40 jb': 'pose:sole wait:2 pose: | 5>76,41>84,42 | drop >56,38>40,42',
    },
  },
  'h-schatzkisten-tore': {
    focus: 'a a a', balls: 'ab 36,24, db 64,24, eb 36,40, fb 64,39',
    kids: {
      'a red 33,23 ab': '7>44,28>46,34 |2 >44,26>50,20 shot:50,3 wait:.5 say@1.6:Eine_Münze! wait:1 |3 take:ab >62,12>76,24>82,32 shot:97.4,32 say@1.8:Zwei_Münzen!', 'd blue 67,23 db': '7>58,26>54,34 | >68,30>80,32 shot:97.4,32 wait:1 | take:db >84,46>66,50>52,46 shot:50,61.4 wait:.3',
      'e yellow 33,41 eb': '7>40,34>46,40 | >48,43>50,44 shot:50,61.4 wait:1.2 | take:eb >36,54>22,44>20,33 shot:2.6,32', 'f green 67,40 fb': '7>60,44>56,40 | >40,33>20,32 shot:2.6,32 wait:.6 | wait:.4 take:fb >14,22>32,14>46,20 shot:50,3',
    },
  },
  'h-trollbruecke': {
    focus: 'a d d', balls: 'ab 9,12, db 9,25, eb 9,39, fb 9,52', captions: ['Alle rufen „Troll, Troll, wir kommen!“ und dribbeln los', 'Der Troll darf nur auf der Brücke Bälle wegspielen', 'Ball verloren? Holen und einfach noch einmal starten'],
    kids: {
      't orange 50,32 + #Troll @20,32': '7>49,24 |2 wait:.6 poke:db>28,34 wait:.3 7>51,34 |3 7>52,40',
      'a red 6,12 ab': 'say@2.4:Troll,_Troll,_wir_kommen! wait:1 >34,12 | >60,11>90,13 | pose:sole', 'd blue 6,25 db': 'wait:1 >34,24 | 6>47,21 ?weg:db wait:.8 | take:db >16,28>7,28 face:50,26 wait:.3 >30,20>50,14>70,20>89,24',
      'e yellow 6,39 eb': 'wait:1 >34,40 | wait:.5 >60,42>90,41 | pose:sole', 'f green 6,52 fb': 'wait:1 >34,52 | wait:.3 >60,53>90,53 | wait:4 say@1.8:Super!',
    },
  },
  'h-tore-express': {
    focus: 'a d d', balls: 'ab 20,16, eb 60,48',
    kids: {
      'a red 17,16 ab #A': 'wait:.4 pass:39,16 wait:1 |2 >24,8>50,6>84,12>85,16 face:62,16 |3 get:ab pose:sole say@1.6:Zwei_Bahnhöfe!', 'd red 42,16 #B @20,16': 'get:ab pose:sole wait:.4 pose: | >50,18>58,16 | wait:.3 pass:82,16 wait:.8',
      'e blue 57,48 eb #A': 'wait:.8 pass:80,48 wait:1 | >62,58>58,62>40,60 face:30,48 7>42,48 face:20,48 | get:eb pose:sole', 'f blue 83,48 #B @60,48': 'get:eb pose:sole wait:.3 pose: | >80,40>60,40>40,38>18,42>16,47 face:40,48 | wait:.5 pass:39,48 wait:.8',
    },
  },
  'h-schatzraeuber': {
    focus: 'a a', balls: 'b1 8,8, b2 13,12, b3 87,8, b4 91,13, b5 8,52, b6 13,57, b7 87,52, b8 92,57',
    kids: {
      'tr coach 50,60 ^ @50,20': 'say@2:Leinen_los! |2',
      'a red 20,8 @80,8': 'wait:.5 >50,5>78,8 | take:b3 >70,20>40,18>12,8 pose:sole say@1.8:Mein_Schatz!', 'd blue 91,19 @90,50': 'wait:.5 >92,34>91,46 | take:b7 >80,42>78,24>86,13 pose:sole',
      'e green 79,57 @20,56': 'wait:.5 >50,52>20,54 | take:b6 >26,46>56,44>85,56 pose:sole', 'f yellow 8,45 @10,10': 'wait:.5 >7,30>9,17 | take:b1 >20,22>18,40>11,50 pose:sole',
    },
  },
  'h-koenig-der-halle': {
    focus: 'a a d', balls: 'ab 38,18, db 58,21, eb 40,44, fb 60,45',
    kids: {
      'a red 35,17 ab': '7>46,20>50,28 |2 wait:.4 drop poke:db>88,40 take:ab | 7>44,30>38,26 |', 'd blue 61,20 db': '7>66,28>62,34 | 5>58,32 ?weg:db wait:.5 say@1.6:Meine_Krone! |3 take:db >80,40>66,44>60,36 |',
      'e yellow 37,44 eb': '7>46,48>50,44 | 7>40,42 | 7>36,48>46,50 |', 'f green 63,45 fb': '7>56,40>50,38 | 7>56,48 | 7>64,50 |',
    },
  },
  'h-ritterduell': {
    focus: 'a d d', balls: 'b 42,16, n 92,23, eb 60,48, m 8,55',
    kids: {
      'a red 39,16 b': '9>52,10>66,8>84,14 shot:95.6,16 wait:.4 |2 cheer wait:.4 9>60,16>48,14 |3 7>54,14', 'd blue 62,20': '7>68,16>78,20 | wait:.3 take:n say@1.6:Weiter! 9>76,24>56,22 | drop >44,30>42,42',
      'e yellow 63,48 eb': '9>50,56>34,55>16,50 shot:4.4,48 wait:.4 | cheer 9>34,43 | 7>28,50', 'f green 40,46': '7>32,50>23,56 | wait:.3 take:m 9>24,58>44,56 | drop >58,40>60,20',
    },
  },
  'h-champions-league': {
    focus: 'a a a', balls: 'ab 22,42, gb 72,20, n 74,55',
    captions: ['Auf jedem Feld 2 gegen 2, ca. 2–3 Minuten', 'Pfiff: Gewinner ein Feld Richtung Finale, Verlierer eins zurück', 'Nach Tor oder Aus: neuen Ball vom eigenen Tor aus eindribbeln'],
    kids: {
      'tr coach 50,67 ^ @50,30': '|2 say@2:Pfiff! |3',
      'a red 20,44 ab': '8>12,34>16,20>24,14 shot:26,2.6 wait:.4 cheer | wait:.4 >34,10>50,14>64,44 | take:n face:72,40 >72,46>70,32', 'd red 34,48': '8>38,36 | wait:.4 >52,30>82,44 | 8>84,34',
      'e blue 24,24': '7>28,22 | wait:.4 8>16,22 | 8>20,28', 'f blue 34,28': '7>32,18 | wait:.4 8>34,20 | 8>34,28',
      'g yellow 70,22 gb': '7>76,18 shot:74,2.6 wait:.4 cheer | wait:.4 8>66,18 | 8>72,22', 'h yellow 84,26': '7>86,20 | wait:.4 8>84,18 | 8>84,24',
      'i green 64,36': '7>68,28 | wait:.4 >54,48>34,52>18,48 | 8>20,40', 'j green 80,40': '7>78,30 | wait:.6 >60,58>44,58>34,46 | 8>34,40',
    },
  },
  'h-bankmauer-bumm': {
    tipped: true, focus: 'a a e', balls: 'b 36,23',
    captions: ['2 gegen 2: jedes Team will die Bank der anderen treffen', 'Treffer = Punkt, der Ball prallt zurück und es geht einfach weiter', 'Ball im Aus: das andere Team dribbelt ihn wieder ein'],
    kids: {
      'a red 33,22 b': '>46,18>58,22 |2 >70,28 shot:93.8,31>80,42 say@1.4:Bumm! wait:1.2 |3 8>56,28', 'd red 30,44': '8>48,44>58,46 | 8>66,46 | take:b >60,50>46,42', 'e blue 64,30': '7>68,34 | 7>78,38 get:b face:70,60 pass:69,66 wait:.8 | 8>66,30', 'f blue 60,14': '7>68,16 | 7>78,20 | 8>70,40',
    },
  },
  'h-fliegender-teppich': {
    focus: 'a e a', balls: 'b 62,22',
    kids: {
      'a red 59,22 b': '>72,12>82,14>90,18 pose:sole say@1.6:Punkt! wait:1 |2 pose: drop 9>82,10 wait:1.6 |3 pose:fly 9>66,8>44,16', 'd red 50,42': '8>60,40>66,36 | 8>62,42 wait:.5 cheer | pose:fly 9>56,48>36,42',
      'e blue 74,30': '7>80,24 | take:b >92,30>90,42 face:80,44 >78,46 | 8>62,44>54,36', 'f blue 70,48': '7>78,40 | 8>72,26 | 8>60,24',
    },
  },
  'h-riese-rumpelbumm': {
    focus: 'a a a', balls: 'ab 12,12, db 12,26, eb 12,40, fb 12,54', captions: ['Alle Zwerge dribbeln gleichzeitig Richtung Schloss', 'Hinter der Hütchenlinie schießen, der Riese wehrt mit den Füßen ab', 'Ball holen, zurück zur Startlinie dribbeln und gleich wieder los'],
    kids: {
      'r coach 89,32 ^ #Riese @50,32': '5>89,36 |2 5>89,33 wait:1.6 say@1.6:Uaaah! |3 5>89,31',
      'a red 9,12 ab': '>40,14>71,12 | wait:.7 shot:98.6,14 wait:.6 cheer | take:ab >86,5>50,4>24,6>12,12', 'd blue 9,26 db': '>40,25>70,26 | wait:1.1 shot:86.5,32>66,34 wait:.8 | take:db >48,38>12,28',
      'e yellow 9,40 eb': '>40,39>71,39 | wait:1.9 shot:98.6,48 wait:.8 | wait:.8 take:eb >84,60>56,56>14,42', 'f green 9,54 fb': '>40,52>71,52 | wait:.9 shot:98.6,51.5 wait:.6 cheer | take:fb >86,60>50,61>12,54',
    },
  },
};
