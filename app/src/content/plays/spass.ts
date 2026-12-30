import type { Draft } from '.';
export const SPASS: Record<string, Draft> = {
  'x-eltern-tunnel': {
    focus: 'a a a', balls: 'ab 14.5,14.5, db 23,51',
    kids: {
      'e1 white 36,24 ^ @14,14': 'pose:tunnel', 'e2 white 52,44 ^ @24,51': 'pose:tunnel', 'e3 white 62,16 ^ @44,28': 'pose:tunnel', 'e4 purple 91,32 ^ #Torwart @50,32': 'pose:kneel',
      'a red 12,13.5 ab @36,24': 'wait:.4 say@1.2:Durch! pass:46,28.3 |2 >34,12>46,17 take:ab |3 face:62,16 wait:.2 pass:74,8.5 >62,26>72,18 take:ab >80,22 face:93,37 shot:98,38 wait:.6 cheer',
      'd blue 20,52 db @52,44': 'wait:.9 pass:64,41 | >44,57>58,53 take:db | wait:1.2 >74,46>80,42 pose:sole',
    },
  },
  'x-linien-duell': {
    focus: 'a d a', balls: 'ab 12,17, eb 88,17, gb 14,48, ib 86,48',
    kids: {
      'a red 9,17 ab': '9>24,22>36,14>47.5,14 pose:sole say@1.4:Punkt! wait:1 pose: drop |2 9>32,18>16,18 |3 say@1.8:Gewonnen! wait:.8 >46,8>62,14', 'd blue 42,18': '7>34,14>40,20 | take:ab face:40,20 >28,24>18,13>4.5,13 pose:sole wait:1.2 pose: drop | wait:.8 8>22,17',
      'e yellow 91,17 eb': '9>76,12>64,20>52.5,20 pose:sole wait:1.3 pose: drop | 9>70,14>84,14 | wait:.8 >84,24>74,32>40,38>32,42', 'f green 58,17': '7>66,20>60,14 | take:eb face:62,14 >72,10>82,20>95.5,20 pose:sole wait:1.2 pose: drop | wait:.8 8>78,17',
      'g red 11,48 gb': '7>20,42>26,48 | 7>20,54>14,48 | wait:1.2 7>18,47', 'h blue 40,47': '7>33,47 | 7>28,46 | wait:.8 7>36,50',
      'i yellow 89,48 ib': '7>80,54>74,48 | 7>80,42>86,48 | wait:.8 7>80,48', 'j green 60,47': '7>67,48 | 7>72,48 | wait:.8 7>64,48',
    },
  },
  'x-baerenjagd': {
    focus: 'a d a', balls: 'ab 15,14, db 15,27, eb 15,41, fb 15,53',
    kids: {
      'tr coach 52,32 ^ #Bär @20,32': '7>51,26 |2 wait:.5 poke:db>66,8 wait:.4 7>51,34 | say:Brumm!',
      'a red 12,13 ab': '>30,14>42,17 | >52,16>70,16>86,16 | |3 >84,6>50,5>20,7>13,15', 'd blue 12,27 db': '9>28,28>40,27 | 6>46,27 ?weg:db wait:.9 take:db >80,14>88,24 | | wait:.8 >84,11>50,10>20,14>14,26',
      'e yellow 12,41 eb': '>28,41>41,43 | wait:.8 >54,46>72,46>87,46 | | >86,58>50,60>20,58>14,42', 'f green 12,53 fb': '9>28,53>40,49 | wait:1.6 >54,49>70,54>86,53 | | wait:.9 >80,60>50,57>24,54>14,54',
    },
  },
  'x-ball-zoo': {
    focus: 'a a tr', balls: 'ab 28,18, db 62,16, eb 32,44, fb 66,42', captions: ['„Känguru!“: Ball mit beiden Händen prellen und dabei hüpfen', '„Elefant!“: Ball ganz langsam mit dem Fuß vor sich herschieben', 'Die Kinder erfinden ein Tier und zeigen es allen'],
    kids: {
      'tr coach 50,54 ^ @50,20': 'say@2.2:Känguru! |2 say@2.2:Elefant! |3 say@2.6:Welches_Tier_bist_du?',
      'a red 26,18 ab': 'pose:bounce 6>36,12>46,18 pose: | 4>36,24>26,22 | drop 7>40,32 face:50,50 pose:crawl 4>46,38 pose:', 'd blue 60,16 db': 'pose:bounce 6>70,10>80,18 pose: | 4>70,24>62,20 | drop 7>62,30 face:50,50 pose:fly wait:3 pose:',
      'e yellow 30,44 eb': 'pose:bounce 6>40,38>46,44 pose: | 4>38,50>30,46 | drop 7>34,42 face:50,50 pose:hop 5>40,44 wait:1 pose:', 'f green 68,42 fb': 'pose:bounce 6>78,36>84,46 pose: | 4>76,50>68,48 | drop 7>66,42 face:50,50 pose:crouch wait:2 pose:',
    },
  },
  'x-abenteuerspielplatz': {
    focus: 'a a e', balls: 'ab 92,8, db 6,30, eb 94,40',
    kids: {
      'tr coach 50,18 ^ @50,60': '|2 say@3:Wer_kommt_über_die_Bank? |3 say@2.4:Jetzt_mit_Ball!',
      'a red 9,12': '6>14,12>34,12 5>40,14 | face:34,12 5>14,12>8,14 | take:db pose:hold 5>10,14>14,12>34,12', 'd blue 12,36 @18,42': 'pose:hop 5>18,42>26,50>34,56 pose: | 9>44,57>62,55 5>66,52>86,52 | wait:3',
      'e yellow 66,14': '4>70,14 pose:roll 4>79,14 pose: | 8>86,24>70,34 pose:crawl 4>60,34 pose: 5>50,34>40,34 | take:eb pose:hold 6>70,34>60,34 5>50,34>40,34', 'f green 91,52': '5>86,52>66,52 | 8>58,44>42,46 pose:hop 5>34,56>26,50 pose: | wait:.5',
    },
  },
  'x-rollender-riese': {
    focus: 'tr a a', balls: 'r 14,32 5, ab 30,11, db 60,11, eb 38,53, fb 68,53',
    captions: ['Der Trainer rollt den Riesenball langsam durch die Mitte', 'Alle schießen gleichzeitig von ihrer Linie auf den Riesen', 'Treffer: Alle rufen „Bumm!“. Ball holen, zurück hinter die Linie'],
    kids: {
      'tr coach 6,32 ^ @50,32': 'wait:.3 6>8.5,32 !roll |2',
      'r0 coach 8,46 ^ r @50,32': '',
      'a red 29,8 ab': '', 'd blue 60,8 db': '', 'e yellow 37,56 eb': '', 'f green 69,56 fb': '',
    },
  },
  'x-trick-des-tages': {
    focus: 'tr a a', balls: 'cb 54,17, ab 25,40, db 41,47, eb 59,47, fb 75,40',
    kids: {
      'tr coach 50,16 ^ cb @58,18': 'say@2:Schaut_mal! 5>60,18 pose:sole wait:.6 pose: face:50,20 5>50,20 |2 wait:1.5 say@2:Trick! wait:2 |3',
      'a red 26,37 ab @50,16': 'pose:sole wait:2 pose: | >22,24>38,20 pose:sole wait:.4 pose: >30,32 | >36,32 face:64,32 pose:sole wait:.5 pose: face:30,42 5>38,38 face:64,32', 'd blue 42,44 db @50,16': 'pose:sole wait:2 pose: | >56,34 pose:sole wait:.4 pose: >66,24>78,30 | >64,32 face:36,32 wait:.9 pose:sole wait:.5 pose: face:70,42 5>62,38 face:36,32',
      'e yellow 58,44 eb @50,16': 'pose:sole wait:2 pose: | >70,52 pose:sole wait:.4 pose: >58,54 | 7>46,54 face:20,54 pose:sole wait:2', 'f green 74,37 fb @50,16': 'pose:sole wait:2 pose: | >84,42 pose:sole wait:.4 pose: >86,52 | 7>24,56 face:46,54 pose:sole wait:1',
    },
  },
  'x-ball-massage': {
    focus: 'k1 k1 tr', balls: 'b1 30,15, b2 70,15, b3 30,49, b4 70,49',
    kids: {
      'tr coach 50,32 ^ @50,60': 'say@3:Jetzt_kommt_die_Dampfwalze! |2 say@2.2:Tauschen! |3 say@2.6:Was_war_heute_toll?',
      'l1 red 30,18 @50,18': 'pose:lie | pose: wait:.6 8>40,9>32,11.5 | 9>44,22 face:50,32 wait:1 cheer', 'k1 blue 30,11 b1 @30,30': 'pose:kneel wait:.4 pass@4:26,18>34,18 wait:4.5 pose: | wait:.4 8>20,13>25,18 face:50,18 pose:lie wait:2.5 pose: | 9>36,28 face:50,32 wait:1 cheer',
      'l2 yellow 70,18 @90,18': 'pose:lie | pose: wait:.6 8>80,9>72,11.5 | 9>56,22 face:50,32 wait:1 cheer', 'k2 green 70,11 b2 @70,30': 'pose:kneel wait:.7 pass@4:66,18>74,18 wait:4.5 pose: | wait:.4 8>60,13>65,18 face:90,18 pose:lie wait:2.5 pose: | 9>64,28 face:50,32 wait:1 cheer',
      'l3 red 30,46 @50,46': 'pose:lie | pose: wait:.6 8>40,55>32,53 | 9>44,42 face:50,32 wait:1 cheer', 'k3 yellow 30,53 b3 @30,30': 'pose:kneel wait:.5 pass@4:26,46>34,46 wait:4.5 pose: | wait:.4 8>20,51>25,46 face:50,46 pose:lie wait:2.5 pose: | 9>36,36 face:50,32 wait:1 cheer',
      'l4 blue 70,46 @90,46': 'pose:lie | pose: wait:.6 8>80,55>72,53 | 9>56,42 face:50,32 wait:1 cheer', 'k4 green 70,53 b4 @70,30': 'pose:kneel wait:.8 pass@4:66,46>74,46 wait:4.5 pose: | wait:.4 8>60,51>65,46 face:90,46 pose:lie wait:2.5 pose: | 9>64,36 face:50,32 wait:1 cheer',
    },
  },
};
// Der Riesenball gehört dem Trainer und bekommt seinen Schubs von ihm
SPASS['x-rollender-riese'].kids = {
  'tr coach 8,32 ^ r @50,32': 'wait:.3 say@2:Der_Riese_kommt! pass@8:44,32>74,32 wait:3.6 |2 |3',
  'a red 29,8 ab @44,32': 'pose:sole wait:3 pose: | shot:46,27.5>42,21 say@1.4:Bumm! wait:1.8 | take:ab >30,16>29,9', 'd blue 60,8 db @46,32': 'pose:sole wait:3 pose: | wait:.2 shot:50,28>56,20 wait:1.2 | take:db >64,16>60,9',
  'e yellow 37,56 eb @44,32': 'pose:sole wait:3 pose: | wait:.1 shot:46,36.5>40,44 say@1.4:Bumm! wait:1.2 | take:eb >30,50>36,55', 'f green 69,56 fb @46,32': 'pose:sole wait:3 pose: | wait:.3 shot:52,36>60,43 wait:1.2 | take:fb >72,48>69,55',
};
