/* Zurufe für Förderziele: je Bereich 4 kurze Sätze */
import type { GoalArea } from './index';

export const CALLS: Record<GoalArea, string[]> = {
  schuss: ['Standbein neben den Ball!', 'Fußspitze zum Tor!', 'Schau erst zum Tor!', 'Mitte Fuß, Mitte Ball!'],
  annahme: ['Sohle drauf!', 'Fuß entgegen, dann nachgeben!', 'Erster Kontakt weg vom Gegner!', 'Ball zur Ruhe bringen!'],
  ueberblick: ['Kopf hoch!', 'Welches Tor ist frei?', 'Such die Lücke!', 'Schau dich um!'],
  ballgefuehl: ['Ganz leichte Berührung!', 'Mit der Sohle streicheln!', 'Beide Füße benutzen!', 'Ball bleibt bei dir!'],
  koordination: ['Weich landen!', 'Arme helfen mit!', 'Langsam und sauber!', 'Steh still wie ein Storch!'],
  laufen: ['Los, volle Kraft!', 'Arme schwingen mit!', 'Knie hoch!', 'Weich bremsen, Knie beugen!'],
  dribbling: ['Ball nah am Fuß!', 'Kleine Schritte, kleine Kontakte!', 'Tempo aufs freie Tor!', 'Körper zwischen Ball und Gegner!'],
};
