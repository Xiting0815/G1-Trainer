/* Einzeltraining: Übungen für ein einzelnes Kind. Die Bewegungen dazu stehen in features/drills/motions.ts.
 * Maße in cm. x = rechts im Bild, y = zum Betrachter, z = Höhe. Das Kind schaut den Betrachter an,
 * sein rechter Fuß (R) steht also links im Bild. Fuß: [x, y, z, Drehung nach außen, Neigung]. */
import type { DrillArea } from './index';
import type { Stage } from '../state/types';

export type V3 = [number, number, number];
export type Foot = [number, number, number, number, number];
export type Touch = 'sohle-R' | 'sohle-L' | 'seite-R' | 'seite-L' | 'spitze-R' | 'spitze-L' | null;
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
  /* ---------- Schuss Stufe 1 ---------- */
  { id: 'sh-tor', name: 'Durchs Hütchentor', area: 'schuss', stage: 1, ball: true,
    steps: ['Ball liegt vor dir, Fuß neben den Ball setzen', 'Mit der rechten Innenseite schießen', 'Ball rollt flach durch das Hütchentor'], call: 'Fuß aufdrehen und durch!', easier: 'Tor breiter stellen, näher herangehen.' },
  { id: 'sh-standbein', name: 'Standbein neben den Ball', area: 'schuss', stage: 1, ball: true,
    steps: ['Linken Fuß in die Markierung neben den Ball setzen', 'Kurz stehen, rechtes Bein ausholen', 'Mit der Innenseite ins Tor schießen'], call: 'Erst stehen, dann schießen!', easier: 'Nur den Schritt neben den Ball üben, ohne Schuss.' },
  /* ---------- Schuss Stufe 2 ---------- */
  { id: 'sh-anlauf', name: 'Zwei Schritte Anlauf', area: 'schuss', stage: 2, ball: true,
    steps: ['Zwei Schritte: rechts, dann links neben den Ball', 'Innenseite trifft die Mitte des Balls', 'Bein schwingt zum Tor nach'], call: 'Eins, zwei, Schuss!', easier: 'Die zwei Schritte erst ohne Ball gehen.' },
  { id: 'sh-schwach', name: 'Mit dem schwachen Fuß', area: 'schuss', stage: 2, ball: true,
    steps: ['Rechten Fuß neben den Ball setzen', 'Mit der linken Innenseite schießen', 'Bein schwingt zum Tor nach'], call: 'Der andere Fuß ist dran!', easier: 'Ganz nah am Tor beginnen. Linksfüßer schießen mit rechts.' },
  /* ---------- Schuss Stufe 3 ---------- */
  { id: 'sh-dribbeln', name: 'Dribbeln und schießen', area: 'schuss', stage: 3, ball: true,
    steps: ['Mit kleinen Kontakten auf das Tor zu dribbeln', 'Standbein neben den rollenden Ball setzen', 'Mit der Innenseite ins Tor schießen'], call: 'Dribbeln, schauen, Schuss!', easier: 'Ball vor dem Schuss kurz stoppen.' },
  { id: 'sh-spann', name: 'Flacher Spannschuss', area: 'schuss', stage: 3, ball: true,
    steps: ['Anlaufen, linker Fuß steht neben dem Ball', 'Fußspitze zeigt nach unten, Schnürsenkel trifft den Ball', 'Ball fliegt flach ins Tor'], call: 'Spitze runter, Schnürsenkel an den Ball!', easier: 'Aus dem Stand ohne Anlauf schießen.' },
  /* ---------- Annahme Stufe 1 ---------- */
  { id: 'an-sohle', name: 'Mit der Sohle stoppen', area: 'annahme', stage: 1, ball: true,
    steps: ['Du rollst den Ball zu, der Fuß geht hoch', 'Sohle stoppt den Ball von oben', 'Mit der Innenseite zurückspielen'], call: 'Deckel drauf!', easier: 'Ball ganz langsam zurollen.' },
  { id: 'an-innen', name: 'Mit der Innenseite stoppen', area: 'annahme', stage: 1, ball: true,
    steps: ['Fuß aufdrehen, dem Ball entgegen', 'Innenseite nimmt den Ball an und gibt nach', 'Mit der Innenseite zurückspielen'], call: 'Weicher Fuß, wie ein Kissen!', easier: 'Langsam zurollen, Ball danach mit der Sohle sichern.' },
  /* ---------- Annahme Stufe 2 ---------- */
  { id: 'an-wand', name: 'Wandpass und stoppen', area: 'annahme', stage: 2, ball: true,
    steps: ['Ball mit der Innenseite an die Wand spielen', 'Ball kommt zurück, Fuß geht hoch', 'Sohle stoppt den Ball'], call: 'Spielen, warten, stoppen!', easier: 'Näher an die Wand, sanfter spielen. Eine umgekippte Bank geht auch.' },
  { id: 'an-wechsel', name: 'Rechts und links im Wechsel', area: 'annahme', stage: 2, ball: true,
    steps: ['Rechte Innenseite nimmt den Ball an', 'Mit rechts zurückspielen', 'Nächster Ball: das Gleiche mit links'], call: 'Rechts, links, immer wechseln!', easier: 'Erst fünfmal rechts, dann fünfmal links.' },
  /* ---------- Annahme Stufe 3 ---------- */
  { id: 'an-mitnehmen', name: 'Ball zur Seite mitnehmen', area: 'annahme', stage: 3, ball: true,
    steps: ['Fuß aufdrehen, der Ball kommt', 'Erster Kontakt schiebt den Ball zur Seite', 'Hinterher und weiterdribbeln'], call: 'Annehmen und weg!', easier: 'Ball erst stoppen, dann zur Seite schieben.' },
  { id: 'an-springen', name: 'Springenden Ball beruhigen', area: 'annahme', stage: 3, ball: true,
    steps: ['Du wirfst den Ball zu, er springt auf', 'Warten, dann drückt die Sohle ihn auf den Boden', 'Mit der Innenseite zurückspielen'], call: 'Warten, warten, Deckel drauf!', easier: 'Ball flacher werfen, öfter aufspringen lassen.' },
  /* ---------- Überblick Stufe 1 ---------- */
  { id: 'ue-tipper', name: 'Tippen und Finger zählen', area: 'ueberblick', stage: 1, ball: true,
    steps: ['Mit den Sohlen auf den Ball tippen', 'Kopf hoch: Du zeigst Finger', 'Kind ruft die Zahl und tippt weiter'], call: 'Augen zu mir!', easier: 'Zum Zählen kurz stehen bleiben.' },
  { id: 'ue-stopp', name: 'Stoppen und schauen', area: 'ueberblick', stage: 1, ball: true,
    steps: ['Mit kleinen Kontakten dribbeln', 'Ball stoppen, nach rechts und links schauen', 'Weiterdribbeln'], call: 'Stopp, und Kopf hoch!', easier: 'Im Gehen dribbeln.' },
  /* ---------- Überblick Stufe 2 ---------- */
  { id: 'ue-farbe', name: 'Dribbeln und Farbe rufen', area: 'ueberblick', stage: 2, ball: true,
    steps: ['Mit kleinen Kontakten dribbeln', 'Kopf hoch: Du hältst eine Farbe hoch', 'Kind ruft die Farbe und dribbelt weiter'], call: 'Welche Farbe siehst du?', easier: 'Nur zwei Farben benutzen.' },
  { id: 'ue-tore', name: 'Zum gezeigten Tor', area: 'ueberblick', stage: 2, ball: true,
    steps: ['Sohle auf den Ball, Kopf hoch', 'Du zeigst auf ein Tor, dorthin dribbeln', 'Ball ins gezeigte Tor spielen'], call: 'Schau, welches Tor!', easier: 'Tor vor dem Loslaufen auch ansagen.' },
  /* ---------- Überblick Stufe 3 ---------- */
  { id: 'ue-schulter', name: 'Schulterblick', area: 'ueberblick', stage: 3, ball: true,
    steps: ['Vor dem Zuspiel über die Schulter schauen', 'Blick zurück zum Ball', 'Ball mit der Innenseite annehmen, zurückspielen'], call: 'Erst schauen, dann Ball!', easier: 'Schulterblick ohne Ball üben.' },
  { id: 'ue-zwei', name: 'Zwei Zeichen', area: 'ueberblick', stage: 3, ball: true,
    steps: ['Mit kleinen Kontakten dribbeln', 'Kopf hoch: Du zeigst Farbe und Finger', 'Kind ruft beides und dribbelt weiter'], call: 'Farbe und Zahl!', easier: 'Beide Zeichen nacheinander zeigen.' },
  /* ---------- Dribbling Stufe 1 ---------- */
  { id: 'dr-gerade', name: 'Kleine Kontakte geradeaus', area: 'dribbling', stage: 1, ball: true,
    steps: ['Linker Fuß macht einen kleinen Schritt', 'Rechter Fuß schiebt den Ball leicht an', 'Nachlaufen, der Ball bleibt nah'], call: 'Der Ball klebt am Fuß!', easier: 'Im Gehen, Ball bei jedem Schritt antippen.' },
  { id: 'dr-stopp', name: 'Dribbeln und stoppen', area: 'dribbling', stage: 1, ball: true,
    steps: ['Mit kleinen Kontakten dribbeln', 'Sohle auf den Ball: Stopp', 'Ball wieder anschieben und weiter'], call: 'Rote Ampel, grüne Ampel!', easier: 'Langsam gehen, früh ankündigen.' },
  /* ---------- Dribbling Stufe 2 ---------- */
  { id: 'dr-slalom', name: 'Slalom', area: 'dribbling', stage: 2, ball: true,
    steps: ['Mit kleinen Kontakten am Hütchen vorbei', 'Ball um das Hütchen lenken', 'Auf der anderen Seite am nächsten vorbei'], call: 'Schlangenlinie wie eine Schlange!', easier: 'Hütchen weiter auseinander stellen.' },
  { id: 'dr-kehrt', name: 'Kehrtwende mit der Sohle', area: 'dribbling', stage: 2, ball: true,
    steps: ['Geradeaus dribbeln', 'Sohle stoppt den Ball', 'Ball zurückziehen, umdrehen und zurückdribbeln'], call: 'Stopp, ziehen, umdrehen!', easier: 'Nach dem Ziehen kurz stehen bleiben.' },
  /* ---------- Dribbling Stufe 3 ---------- */
  { id: 'dr-finte', name: 'Körpertäuschung', area: 'dribbling', stage: 3, ball: true,
    steps: ['Auf das Hütchen zu dribbeln', 'Großer Schritt nach links, der Ball bleibt liegen', 'Mit der rechten Außenseite rechts vorbei'], call: 'So tun als ob, dann weg!', easier: 'Ausfallschritt erst ohne Ball.' },
  { id: 'dr-tempo', name: 'Tempowechsel', area: 'dribbling', stage: 3, ball: true,
    steps: ['Langsam mit kleinen Kontakten dribbeln', 'Ball weiter vorlegen und lossprinten', 'Schnell hinterher, große Schritte'], call: 'Langsam, langsam, Rakete!', easier: 'Ball nur ein kleines Stück vorlegen.' },
  /* ---------- Laufen Stufe 1 ---------- */
  { id: 'la-start', name: 'Start auf Signal', area: 'laufen', stage: 1, ball: false,
    steps: ['Hinter der Linie stehen, ein Fuß vorne', 'Auf Los sofort abdrücken', 'Mit kurzen, schnellen Schritten losrennen'], call: 'Auf die Plätze, los!', easier: 'Aus dem normalen Stand starten.' },
  { id: 'la-knie', name: 'Knie hoch', area: 'laufen', stage: 1, ball: false,
    steps: ['Rechtes Knie bis zur Hüfte heben', 'Weich auf dem Vorfuß landen und wechseln', 'Linkes Knie bis zur Hüfte heben'], call: 'Knie hoch wie ein Pferd!', easier: 'Langsam im Gehen.' },
  /* ---------- Laufen Stufe 2 ---------- */
  { id: 'la-vorrueck', name: 'Vorwärts und rückwärts', area: 'laufen', stage: 2, ball: false,
    steps: ['Vorwärts zur vorderen Linie laufen', 'Bremsen, Knie beugen', 'Rückwärts zurück, Blick bleibt vorne'], call: 'Vor, bremsen, zurück!', easier: 'Rückwärts nur gehen.' },
  { id: 'la-seit', name: 'Seitgalopp', area: 'laufen', stage: 2, ball: false,
    steps: ['Breit stehen, Knie beugen, Arme zur Seite', 'Zur Seite hüpfen, Füße kommen zusammen', 'Zurück in die andere Richtung'], call: 'Seitwärts wie eine Krabbe!', easier: 'Schritt für Schritt ohne Hüpfer.' },
  /* ---------- Laufen Stufe 3 ---------- */
  { id: 'la-stopp', name: 'Sprint und Stopp', area: 'laufen', stage: 3, ball: false,
    steps: ['Bis kurz vor die Linie sprinten', 'Knie beugen, vor der Linie stehen', 'Sofort wieder losrennen'], call: 'Gas geben und bremsen!', easier: 'Langsamer laufen, längerer Bremsweg.' },
  { id: 'la-bauch', name: 'Start aus der Bauchlage', area: 'laufen', stage: 3, ball: false,
    steps: ['Auf dem Bauch liegen, Hände neben den Schultern', 'Auf Los hochdrücken, ein Fuß nach vorne', 'Losrennen'], call: 'Liegen, hoch, weg!', easier: 'Aus dem Knien starten.' },
];
const DMAP = new Map(DRILLS.map((d) => [d.id, d]));
export const drillById = (id: string | null | undefined) => (id ? DMAP.get(id) : undefined);
export const drillsFor = (area: DrillArea, stage: Stage) => DRILLS.filter((d) => d.area === area && d.stage === stage);
