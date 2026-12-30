/* Einzeltraining: Übungen für ein einzelnes Kind. Die Bewegungen dazu stehen in features/drills/motions.ts.
 * Maße in cm. x = rechts im Bild, y = zum Betrachter, z = Höhe. Das Kind schaut den Betrachter an,
 * sein rechter Fuß (R) steht also links im Bild. Fuß: [x, y, z, Drehung nach außen, Neigung]. */
import type { DrillArea } from './index';
import type { Stage } from '../state/types';

export type V3 = [number, number, number];
export type Foot = [number, number, number, number, number];
export type Touch = 'sohle-R' | 'sohle-L' | 'seite-R' | 'seite-L' | null;
export interface Drill {
  id: string; name: string; area: DrillArea; stage: Stage; ball: boolean;
  steps: [string, string, string]; call: string; easier: string; link?: { url: string; label: string };
}


const reel = (sec: number) => ({ url: 'https://www.instagram.com/reel/DewzPFagpZR/', label: `Video bei Instagram (ab Sekunde ${sec})` });

export const DRILLS: Drill[] = [
  /* ---------- Ballgefühl Stufe 1 ---------- */
  { id: 'bg-streicheln', name: 'Ball streicheln', area: 'ballgefuehl', stage: 1, ball: true,
    steps: ['Sohle locker auf den Ball stellen', 'Ball vor und zurück rollen', 'Fuß wechseln'], call: 'Ganz leicht, der Ball ist ein Ei!', easier: 'An der Hand des Trainers festhalten.' },
  { id: 'bg-hund', name: 'Hund ausführen', area: 'ballgefuehl', stage: 1, ball: true,
    steps: ['Sohle auf den Ball, der Ball ist dein Hund', 'Ball ein Stück nach vorne rollen', 'Mit dem anderen Fuß nachgehen'], call: 'Der Hund bleibt an der Leine!', easier: 'Nach jedem Rollen kurz stehen bleiben.' },
  { id: 'bg-tipper', name: 'Sohlentipper', area: 'ballgefuehl', stage: 1, ball: true, link: { url: 'https://www.youtube.com/watch?v=hLNJPRvp_aA', label: 'Video bei YouTube (englisch)' },
    steps: ['Rechte Sohle tippt oben auf den Ball', 'Kleiner Hüpfer: Füße wechseln', 'Linke Sohle tippt oben auf den Ball'], call: 'Tipp, tipp, der Ball bleibt liegen!', easier: 'Ohne Hüpfer: einen Fuß nach dem anderen heben.' },
  { id: 'bg-pinguin', name: 'Pinguin', area: 'ballgefuehl', stage: 1, ball: true, link: reel(4),
    steps: ['Rechte Innenseite schiebt den Ball', 'Ball rollt zwischen den Füßen', 'Linke Innenseite schiebt zurück'], call: 'Watscheln wie ein Pinguin!', easier: 'Ball nach jedem Kontakt kurz stoppen.' },
  /* ---------- Ballgefühl Stufe 2 ---------- */
  { id: 'bg-rollen', name: 'Seitlich rollen', area: 'ballgefuehl', stage: 2, ball: true, link: reel(8),
    steps: ['Rechte Sohle auf den Ball', 'Ball vor dem Körper zur Seite rollen', 'Linke Sohle stoppt und rollt zurück'], call: 'Sohle streicht über den Ball!', easier: 'Ball nach dem Rollen erst liegen lassen.' },
  { id: 'bg-zurueck', name: 'Zurückziehen', area: 'ballgefuehl', stage: 2, ball: true, link: reel(24),
    steps: ['Sohle auf den Ball vor dir', 'Ball mit der Sohle zurückziehen', 'Mit dem Fuß wieder nach vorne schieben'], call: 'Ziehen und schieben!', easier: 'Nur ziehen, den Ball mit der Hand wieder vorlegen.' },
  { id: 'bg-innenaussen', name: 'Innen und außen', area: 'ballgefuehl', stage: 2, ball: true, link: reel(32),
    steps: ['Innenseite schiebt den Ball zur Mitte', 'Fuß hinter dem Ball auf die andere Seite heben', 'Außenseite schiebt den Ball zurück'], call: 'Innen, außen, innen, außen!', easier: 'Zwischen den Kontakten kurz stehen.' },
  { id: 'bg-croqueta', name: 'Croqueta', area: 'ballgefuehl', stage: 2, ball: true, link: { url: 'https://www.youtube.com/watch?v=8WYQqnrBnVk', label: 'Video bei YouTube (englisch)' },
    steps: ['Rechte Innenseite schiebt den Ball weit rüber', 'Körper geht mit', 'Linke Innenseite nimmt ihn an und schiebt zurück'], call: 'Von Fuß zu Fuß, ganz weit!', easier: 'Kleiner Abstand, wie beim Pinguin.' },
  /* ---------- Ballgefühl Stufe 3 ---------- */
  { id: 'bg-v-innen', name: 'V mit der Innenseite', area: 'ballgefuehl', stage: 3, ball: true, link: reel(16),
    steps: ['Ball mit der Sohle zu dir ziehen', 'Fuß neben den Ball setzen', 'Mit der Innenseite schräg nach vorne schieben'], call: 'Male ein V auf den Boden!', easier: 'Ball nach dem Ziehen kurz stoppen.' },
  { id: 'bg-v-aussen', name: 'V mit der Außenseite', area: 'ballgefuehl', stage: 3, ball: true, link: reel(20),
    steps: ['Ball mit der Sohle zu dir ziehen', 'Anderer Fuß geht hinter den Ball', 'Mit der Außenseite schräg nach vorne schieben'], call: 'Ziehen, außen, weg!', easier: 'Erst ohne Tempo, danach auch mit links.' },
  { id: 'bg-l', name: 'L hinter dem Standbein', area: 'ballgefuehl', stage: 3, ball: true, link: reel(28),
    steps: ['Ball mit der Sohle weit zurückziehen', 'Mit der Innenseite hinter dem Standbein durchschieben', 'Der andere Fuß holt den Ball wieder nach vorne'], call: 'Male ein L, hinten herum!', easier: 'Ball nach dem Ziehen stoppen, dann erst schieben.' },
  { id: 'bg-u', name: 'U vor und zurück', area: 'ballgefuehl', stage: 3, ball: true, link: reel(36),
    steps: ['Ball mit der Sohle zu dir ziehen', 'Mit der Innenseite zum anderen Fuß schieben', 'Der andere Fuß rollt ihn nach vorne'], call: 'Male ein U!', easier: 'An jeder Ecke des U kurz stoppen.' },
  /* ---------- Koordination Stufe 1 ---------- */
  { id: 'ko-storch', name: 'Storch mit Ball', area: 'koordination', stage: 1, ball: true,
    steps: ['Auf einem Bein stehen, Ball vor dem Bauch', 'Ball langsam über den Kopf heben', 'Ball senken und Bein wechseln'], call: 'Stehen wie ein Storch!', easier: 'Ohne Ball, Arme zur Seite.' },
  { id: 'ko-hase', name: 'Hasenhüpfer', area: 'koordination', stage: 1, ball: false,
    steps: ['Beide Füße hinter der Linie, Knie beugen', 'Mit beiden Füßen über die Linie hüpfen', 'Weich landen, dann rückwärts zurück'], call: 'Leise landen wie ein Hase!', easier: 'Nur vorwärts hüpfen, zurück gehen.' },
  { id: 'ko-fangen', name: 'Hochwerfen und fangen', area: 'koordination', stage: 1, ball: true,
    steps: ['Ball mit beiden Händen vor dem Bauch halten', 'Ball gerade nach oben werfen', 'Hinschauen und mit beiden Händen fangen'], call: 'Augen auf den Ball!', easier: 'Nur bis zur Nase hochwerfen.' },
  /* ---------- Koordination Stufe 2 ---------- */
  { id: 'ko-hampelmann', name: 'Hampelmann', area: 'koordination', stage: 2, ball: false,
    steps: ['Füße zusammen, Arme unten', 'Hüpfen: Beine auf, Arme hoch', 'Hüpfen: Beine zu, Arme runter'], call: 'Auf, zu, auf, zu!', easier: 'Erst nur die Beine, dann nur die Arme.' },
  { id: 'ko-einbein', name: 'Einbeinhüpfer', area: 'koordination', stage: 2, ball: false,
    steps: ['Auf einem Bein neben der Linie stehen', 'Seitlich über die Linie hüpfen', 'Auf demselben Bein landen und zurück'], call: 'Hüpf und steh!', easier: 'Nach jedem Hüpfer den zweiten Fuß kurz absetzen.' },
  { id: 'ko-acht', name: 'Acht durch die Beine', area: 'koordination', stage: 2, ball: true,
    steps: ['Breit stehen, Knie beugen, Ball vor die Beine', 'Ball zwischen den Beinen nach hinten geben', 'Außen um das Bein nach vorne, dann andere Seite'], call: 'Male eine liegende Acht!', easier: 'Erst nur um ein Bein kreisen.' },
  /* ---------- Koordination Stufe 3 ---------- */
  { id: 'ko-ueberkreuz', name: 'Überkreuz-Hüpfer', area: 'koordination', stage: 3, ball: false,
    steps: ['Rechtes Knie hoch, linke Hand tippt darauf', 'Kleiner Hüpfer, Knie wechseln', 'Linkes Knie hoch, rechte Hand tippt darauf'], call: 'Immer über Kreuz!', easier: 'Ohne Hüpfer, langsam im Stehen.' },
  { id: 'ko-klatschen', name: 'Werfen, klatschen, fangen', area: 'koordination', stage: 3, ball: true,
    steps: ['Ball mit beiden Händen hochwerfen', 'In die Hände klatschen, solange er fliegt', 'Ball mit beiden Händen fangen'], call: 'Hoch, klatsch, fang!', easier: 'Ball einmal aufspringen lassen, dann fangen.' },
  { id: 'ko-storch-rollt', name: 'Storch rollt den Ball', area: 'koordination', stage: 3, ball: true,
    steps: ['Auf einem Bein stehen, Sohle auf den Ball', 'Ball im Kreis rollen, ohne den Fuß abzusetzen', 'Bein wechseln und andersherum rollen'], call: 'Der Storch rührt im Teich!', easier: 'Nur vor und zurück rollen.' },
];
const DMAP = new Map(DRILLS.map((d) => [d.id, d]));
export const drillById = (id: string | null | undefined) => (id ? DMAP.get(id) : undefined);
export const drillsFor = (area: DrillArea, stage: Stage) => DRILLS.filter((d) => d.area === area && d.stage === stage);
