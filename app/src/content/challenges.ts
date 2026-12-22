/* Challenges: drei Teile angelehnt an das DFB-Paule-Schnupperabzeichen, dazu eigene kurze Challenges je Technik */
import type { TechArea } from '../state/types';

export type Level = 'bronze' | 'silber' | 'gold' | null;
export interface Challenge {
  id: string; name: string; tech: TechArea | null; kind: 'paule' | 'eigene'; input: 'punkte' | 'anzahl' | 'geschafft';
  max: number; thresholds?: [number, number, number]; how: string; setup: string;
}

export const CHALLENGES: Challenge[] = [
  { id: 'p-dribbel', name: 'Paule: Dribbel-Parcours', tech: 'dribbling', kind: 'paule', input: 'geschafft', max: 10,
    how: 'Ball eng um 5 Hütchen führen und zurück. Ohne Ballverlust geschafft = 10 Punkte.', setup: '5 Hütchen im Abstand von 2 Schritten' },
  { id: 'p-pass', name: 'Paule: Pässe gegen die Bank', tech: 'annahme', kind: 'paule', input: 'punkte', max: 10,
    how: '10 Pässe gegen die umgedrehte Bank, jeder Treffer 1 Punkt. Der Ball kommt zurück und wird angenommen.', setup: 'Bank umgedreht, Abstand 3 Meter' },
  { id: 'p-schuss', name: 'Paule: Schüsse aufs Minitor', tech: 'schuss', kind: 'paule', input: 'punkte', max: 10,
    how: '5 Schüsse aufs Minitor: oben (in der Hütchenreihe) 2 Punkte, unten 1 Punkt.', setup: 'Minitor, 2 Hütchen teilen oben und unten, Abstand 5 Meter' },
  { id: 'e-sohle', name: 'Sohle-Stopp', tech: 'annahme', kind: 'eigene', input: 'anzahl', max: 5, thresholds: [1, 3, 5],
    how: 'Du rollst den Ball 5× zu. Wie oft stoppt das Kind ihn mit der Sohle, sodass er liegen bleibt?', setup: 'Kein Material außer Ball' },
  { id: 'e-slalom', name: 'Slalom ohne Ballverlust', tech: 'dribbling', kind: 'eigene', input: 'geschafft', max: 1, thresholds: [1, 1, 1],
    how: 'Einmal durch 6 Hütchen hin und zurück, der Ball bleibt immer nah am Fuß.', setup: '6 Hütchen in einer Reihe' },
  { id: 'e-wand', name: 'Wandpässe in 30 s', tech: 'annahme', kind: 'eigene', input: 'anzahl', max: 20, thresholds: [3, 8, 12],
    how: '30 Sekunden gegen Wand oder Bank passen. Jeder Pass, der angenommen und zurückgespielt wird, zählt.', setup: 'Wand oder Bank, Abstand 2 Meter' },
  { id: 'e-tor', name: 'Treffer aus 4 m von 5', tech: 'schuss', kind: 'eigene', input: 'anzahl', max: 5, thresholds: [1, 3, 5],
    how: '5 Schüsse aus 4 Metern aufs Minitor. Jeder Treffer zählt.', setup: 'Minitor, Hütchen bei 4 Metern' },
  { id: 'e-blick', name: 'Finger zählen beim Dribbeln von 5', tech: 'ueberblick', kind: 'eigene', input: 'anzahl', max: 5, thresholds: [1, 3, 5],
    how: 'Das Kind dribbelt auf dich zu. Du zeigst 5× Finger, es ruft die Zahl, ohne den Ball zu verlieren.', setup: 'Kleines Feld, du stehst am Ende' },
  { id: 'e-dribbel', name: 'Hütchen-Slalom-Tore in 30 s', tech: 'dribbling', kind: 'eigene', input: 'anzahl', max: 15, thresholds: [2, 5, 8],
    how: '30 Sekunden: durch möglichst viele Hütchentore dribbeln, keins zweimal hintereinander.', setup: '8 Hütchentore verteilt' },
];
export const challengeById = (id: string) => CHALLENGES.find((c) => c.id === id);
export const PAULE_IDS = CHALLENGES.filter((c) => c.kind === 'paule').map((c) => c.id);
export const LEVEL_LABEL: Record<NonNullable<Level>, string> = { bronze: 'Bronze', silber: 'Silber', gold: 'Gold' };
