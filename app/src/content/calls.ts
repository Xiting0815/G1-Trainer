/* Zurufe für Förderziele: je Technik-Bereich 4 kurze Sätze */
import type { TechArea } from './index';

export const CALLS: Record<TechArea, string[]> = {
  schuss: ['Standbein neben den Ball!', 'Fußspitze zum Tor!', 'Schau erst zum Tor!', 'Mitte Fuß, Mitte Ball!'],
  annahme: ['Sohle drauf!', 'Fuß entgegen, dann nachgeben!', 'Erster Kontakt weg vom Gegner!', 'Ball zur Ruhe bringen!'],
  ueberblick: ['Kopf hoch!', 'Welches Tor ist frei?', 'Such die Lücke!', 'Schau dich um!'],
  dribbling: ['Ball nah am Fuß!', 'Kleine Schritte, kleine Kontakte!', 'Tempo aufs freie Tor!', 'Körper zwischen Ball und Gegner!'],
};
