/* Einzeltraining: Übungen für ein einzelnes Kind, animiert aus Posen.
 * Maße in cm. x = rechts im Bild, y = zum Betrachter, z = Höhe. Das Kind schaut den Betrachter an,
 * sein rechter Fuß (R) steht also links im Bild. Fuß: [x, y, z, Drehung nach außen, Neigung]. */
import type { DrillArea } from './index';
import type { Stage } from '../state/types';

export type V3 = [number, number, number];
export type Foot = [number, number, number, number, number];
export interface Pose {
  hip: V3; R: Foot; L: Foot; ball: V3 | null;
  /** Brust relativ zur Hüfte, Hände relativ zur Brust */
  chest: V3; hR: V3; hL: V3;
  /** Boden läuft nach hinten mit (Übungen in der Vorwärtsbewegung) */
  ground: number;
}
export type Touch = 'sohle-R' | 'sohle-L' | 'seite-R' | 'seite-L' | null;
/** ms = Dauer bis zum nächsten Bild, step = welcher der drei Sätze gerade gilt */
export interface Frame { ms: number; step: 0 | 1 | 2; pose: Pose; touch: Touch }
export interface Drill {
  id: string; name: string; area: DrillArea; stage: Stage; view: 'fuesse' | 'koerper'; ball: boolean;
  steps: [string, string, string]; call: string; easier: string; frames: Frame[]; line?: 'quer' | 'laengs'; link?: { url: string; label: string };
}

const BR = 9.5;
type P = Partial<Pose>;
const mk = (p: P): Pose => ({ hip: [0, 0, 51], R: [-10, -2, 6, 12, 0], L: [10, -2, 6, 12, 0], ball: null, chest: [0, 0, 33], hR: [-19, 6, -24], hL: [19, 6, -24], ground: 0, ...p });
const fr = (ms: number, step: 0 | 1 | 2, p: P, touch: Touch = null): Frame => ({ ms, step, pose: mk(p), touch });
const b = (x: number, y: number): V3 => [x, y, BR];
/** Fuß mit der Sohle auf dem Ball */
const on = (x: number, y: number): Foot => [x, y - 11, 26, 0, -6];
const mx = <T extends number[]>(v: T): T => [-v[0], ...v.slice(1)] as T;
const MT: Record<string, Touch> = { 'sohle-R': 'sohle-L', 'sohle-L': 'sohle-R', 'seite-R': 'seite-L', 'seite-L': 'seite-R' };
/** Gleiche Bewegung mit der anderen Seite */
const mirror = (f: Frame): Frame => ({ ...f, touch: f.touch ? MT[f.touch] : null, pose: { ...f.pose, hip: mx(f.pose.hip), chest: mx(f.pose.chest), R: mx(f.pose.L), L: mx(f.pose.R), hR: mx(f.pose.hL), hL: mx(f.pose.hR), ball: f.pose.ball && mx(f.pose.ball) } });
const both = (f: Frame[]) => [...f, ...f.map(mirror)];

const reel = (sec: number) => ({ url: 'https://www.instagram.com/reel/DewzPFagpZR/', label: `Video bei Instagram (ab Sekunde ${sec})` });
const S = 'sohle-R' as const, I = 'seite-R' as const;
const hold: P = { ball: [0, 17, 66], hR: [-9, 16, -18], hL: [9, 16, -18] };
const up = (z: number): V3 => [0, 14, z];

export const DRILLS: Drill[] = [
  /* ---------- Ballgefühl Stufe 1 ---------- */
  { id: 'bg-streicheln', name: 'Ball streicheln', area: 'ballgefuehl', stage: 1, view: 'fuesse', ball: true,
    steps: ['Sohle locker auf den Ball stellen', 'Ball vor und zurück rollen', 'Fuß wechseln'], call: 'Ganz leicht, der Ball ist ein Ei!', easier: 'An der Hand des Trainers festhalten.',
    frames: both([
      fr(500, 0, { L: [11, -8, 6, 12, 0], R: on(0, 14), ball: b(0, 14) }, S), fr(600, 1, { L: [11, -8, 6, 12, 0], R: on(0, 27), ball: b(0, 27) }, S),
      fr(600, 1, { L: [11, -8, 6, 12, 0], R: on(0, 12), ball: b(0, 12) }, S), fr(600, 1, { L: [11, -8, 6, 12, 0], R: on(0, 27), ball: b(0, 27) }, S),
      fr(400, 1, { L: [11, -8, 6, 12, 0], R: on(0, 14), ball: b(0, 14) }, S), fr(450, 2, { L: [11, -8, 6, 12, 0], R: [-11, -8, 6, 12, 0], ball: b(0, 14) })]) },
  { id: 'bg-hund', name: 'Hund ausführen', area: 'ballgefuehl', stage: 1, view: 'fuesse', ball: true,
    steps: ['Sohle auf den Ball, der Ball ist dein Hund', 'Ball ein Stück nach vorne rollen', 'Mit dem anderen Fuß nachgehen'], call: 'Der Hund bleibt an der Leine!', easier: 'Nach jedem Rollen kurz stehen bleiben.',
    frames: [0, 1, 2].flatMap((i) => [
      fr(350, 0, { ground: i * 20, L: [11, -4, 6, 12, 0], R: on(-9, 14), ball: b(-9, 14) }, S), fr(550, 1, { ground: i * 20, L: [11, -4, 6, 12, 0], R: on(-9, 14), ball: b(-9, 14) }, S),
      fr(300, 2, { ground: i * 20, hip: [0, 6, 51], L: [11, -4, 6, 12, 0], R: on(-9, 34), ball: b(-9, 34) }, S), fr(300, 2, { ground: i * 20 + 10, hip: [0, 3, 52], L: [11, -4, 14, 12, 0], R: on(-9, 24), ball: b(-9, 24) }, S)]) },
  { id: 'bg-tipper', name: 'Sohlentipper', area: 'ballgefuehl', stage: 1, view: 'fuesse', ball: true, link: { url: 'https://www.youtube.com/watch?v=hLNJPRvp_aA', label: 'Video bei YouTube (englisch)' },
    steps: ['Rechte Sohle tippt oben auf den Ball', 'Kleiner Hüpfer: Füße wechseln', 'Linke Sohle tippt oben auf den Ball'], call: 'Tipp, tipp, der Ball bleibt liegen!', easier: 'Ohne Hüpfer: einen Fuß nach dem anderen heben.',
    frames: [
      fr(350, 0, { L: [11, -6, 6, 12, 0], R: on(0, 18), ball: b(0, 18) }, S), fr(250, 1, { L: [11, -6, 6, 12, 0], R: on(0, 18), ball: b(0, 18) }, S),
      fr(250, 1, { hip: [0, 0, 54], L: [12, -2, 17, 8, 0], R: [-12, -2, 17, 8, 0], ball: b(0, 18) }), fr(350, 2, { R: [-11, -6, 6, 12, 0], L: on(0, 18), ball: b(0, 18) }, 'sohle-L'),
      fr(250, 1, { R: [-11, -6, 6, 12, 0], L: on(0, 18), ball: b(0, 18) }, 'sohle-L'), fr(250, 1, { hip: [0, 0, 54], L: [12, -2, 17, 8, 0], R: [-12, -2, 17, 8, 0], ball: b(0, 18) })] },
  { id: 'bg-pinguin', name: 'Pinguin', area: 'ballgefuehl', stage: 1, view: 'fuesse', ball: true, link: reel(4),
    steps: ['Rechte Innenseite schiebt den Ball', 'Ball rollt zwischen den Füßen', 'Linke Innenseite schiebt zurück'], call: 'Watscheln wie ein Pinguin!', easier: 'Ball nach jedem Kontakt kurz stoppen.',
    frames: [
      fr(260, 0, { hip: [-2, 0, 51], R: [-20, 0, 6, 16, 0], L: [16, 0, 9, 16, 0], ball: b(-6, 10) }, I), fr(260, 1, { R: [-15, 1, 6, 16, 0], L: [18, 0, 7, 16, 0], ball: b(0, 10) }),
      fr(260, 2, { hip: [2, 0, 51], L: [20, 0, 6, 16, 0], R: [-16, 0, 9, 16, 0], ball: b(6, 10) }, 'seite-L'), fr(260, 1, { L: [15, 1, 6, 16, 0], R: [-18, 0, 7, 16, 0], ball: b(0, 10) })] },
  /* ---------- Ballgefühl Stufe 2 ---------- */
  { id: 'bg-rollen', name: 'Seitlich rollen', area: 'ballgefuehl', stage: 2, view: 'fuesse', ball: true, link: reel(8),
    steps: ['Rechte Sohle auf den Ball', 'Ball vor dem Körper zur Seite rollen', 'Linke Sohle stoppt und rollt zurück'], call: 'Sohle streicht über den Ball!', easier: 'Ball nach dem Rollen erst liegen lassen.',
    frames: both([
      fr(300, 0, { hip: [-3, -2, 51], L: [13, -8, 6, 12, 0], R: on(-17, 16), ball: b(-17, 16) }, S), fr(420, 1, { hip: [-3, -2, 51], L: [13, -8, 6, 12, 0], R: on(-17, 16), ball: b(-17, 16) }, S),
      fr(260, 1, { hip: [0, -2, 51], L: [19, -8, 6, 12, 0], R: on(2, 16), ball: b(3, 16) }, S), fr(280, 2, { hip: [2, -2, 51], L: [18, -2, 22, 6, 0], R: [-8, -4, 14, 10, 0], ball: b(12, 16) })]) },
  { id: 'bg-zurueck', name: 'Zurückziehen', area: 'ballgefuehl', stage: 2, view: 'fuesse', ball: true, link: reel(24),
    steps: ['Sohle auf den Ball vor dir', 'Ball mit der Sohle zurückziehen', 'Mit dem Fuß wieder nach vorne schieben'], call: 'Ziehen und schieben!', easier: 'Nur ziehen, den Ball mit der Hand wieder vorlegen.',
    frames: [
      fr(350, 0, { L: [11, -8, 6, 12, 0], R: on(-5, 32), ball: b(-5, 32) }, S), fr(500, 1, { L: [11, -8, 6, 12, 0], R: on(-5, 32), ball: b(-5, 32) }, S),
      fr(300, 1, { hip: [1, -4, 51], L: [11, -8, 6, 12, 0], R: on(-5, 12), ball: b(-5, 12) }, S), fr(300, 2, { hip: [1, -4, 51], L: [11, -8, 6, 12, 0], R: [-6, -17, 8, 0, -8], ball: b(-5, 10) }),
      fr(350, 2, { L: [11, -8, 6, 12, 0], R: [-5, 3, 8, 0, -4], ball: b(-5, 28) }), fr(200, 2, { L: [11, -8, 6, 12, 0], R: [-5, 10, 27, 0, 4], ball: b(-5, 32) })] },
  { id: 'bg-innenaussen', name: 'Innen und außen', area: 'ballgefuehl', stage: 2, view: 'fuesse', ball: true, link: reel(32),
    steps: ['Innenseite schiebt den Ball zur Mitte', 'Fuß hinter dem Ball auf die andere Seite heben', 'Außenseite schiebt den Ball zurück'], call: 'Innen, außen, innen, außen!', easier: 'Zwischen den Kontakten kurz stehen.',
    frames: [
      fr(330, 0, { hip: [6, -2, 51], L: [27, -6, 6, 12, 0], R: [-29, 4, 6, 6, 0], ball: b(-15, 17) }, I), fr(230, 0, { hip: [6, -2, 51], L: [27, -6, 6, 12, 0], R: [-17, 4, 6, 6, 0], ball: b(-3, 17) }, I),
      fr(260, 1, { hip: [6, -2, 51], L: [27, -6, 6, 12, 0], R: [-6, -10, 15, 0, 0], ball: b(0, 17) }), fr(330, 2, { hip: [6, -2, 51], L: [27, -6, 6, 12, 0], R: [14, 4, 6, -6, 0], ball: b(0, 17) }, I),
      fr(230, 2, { hip: [6, -2, 51], L: [27, -6, 6, 12, 0], R: [2, 4, 6, -6, 0], ball: b(-12, 17) }, I), fr(260, 1, { hip: [6, -2, 51], L: [27, -6, 6, 12, 0], R: [-14, -10, 15, 0, 0], ball: b(-15, 17) })] },
  { id: 'bg-croqueta', name: 'Croqueta', area: 'ballgefuehl', stage: 2, view: 'fuesse', ball: true, link: { url: 'https://www.youtube.com/watch?v=8WYQqnrBnVk', label: 'Video bei YouTube (englisch)' },
    steps: ['Rechte Innenseite schiebt den Ball weit rüber', 'Körper geht mit', 'Linke Innenseite nimmt ihn an und schiebt zurück'], call: 'Von Fuß zu Fuß, ganz weit!', easier: 'Kleiner Abstand, wie beim Pinguin.',
    frames: both([
      fr(260, 0, { hip: [-6, 0, 50], R: [-29, 0, 6, 16, 0], L: [8, -2, 10, 10, 0], ball: b(-15, 11) }, I), fr(240, 1, { hip: [0, 0, 51], R: [-15, 0, 6, 12, 0], L: [20, -2, 12, 14, 0], ball: b(0, 11) })]).map((f, i) => (i === 2 ? { ...f, step: 2 as const } : f)) },
  /* ---------- Ballgefühl Stufe 3 ---------- */
  { id: 'bg-v-innen', name: 'V mit der Innenseite', area: 'ballgefuehl', stage: 3, view: 'fuesse', ball: true, link: reel(16),
    steps: ['Ball mit der Sohle zu dir ziehen', 'Fuß neben den Ball setzen', 'Mit der Innenseite schräg nach vorne schieben'], call: 'Male ein V auf den Boden!', easier: 'Ball nach dem Ziehen kurz stoppen.',
    frames: both([
      fr(480, 0, { hip: [0, -3, 51], L: [13, -10, 6, 12, 0], R: on(-17, 30), ball: b(-17, 30) }, S), fr(240, 1, { hip: [1, -4, 51], L: [13, -10, 6, 12, 0], R: on(-3, 9), ball: b(-3, 9) }, S),
      fr(320, 2, { hip: [1, -4, 51], L: [13, -10, 6, 12, 0], R: [-17, -5, 6, 26, 0], ball: b(-3, 9) }, I), fr(260, 2, { hip: [0, -3, 51], L: [14, -10, 6, 12, 0], R: [-7, 4, 7, 30, 0], ball: b(12, 25) })]) },
  { id: 'bg-v-aussen', name: 'V mit der Außenseite', area: 'ballgefuehl', stage: 3, view: 'fuesse', ball: true, link: reel(20),
    steps: ['Ball mit der Sohle zu dir ziehen', 'Fuß auf die andere Seite des Balls setzen', 'Mit der Außenseite schräg nach vorne schieben'], call: 'Ziehen, außen, weg!', easier: 'Erst ohne Tempo, danach auch mit links.',
    frames: [
      fr(250, 0, { hip: [6, -3, 51], L: [27, -10, 6, 12, 0], R: on(-18, 30), ball: b(-18, 30) }, S), fr(480, 0, { hip: [6, -3, 51], L: [27, -10, 6, 12, 0], R: on(-18, 30), ball: b(-18, 30) }, S),
      fr(280, 1, { hip: [6, -4, 51], L: [27, -10, 6, 12, 0], R: on(-6, 9), ball: b(-6, 9) }, S), fr(320, 2, { hip: [6, -4, 51], L: [27, -10, 6, 12, 0], R: [9, -4, 6, -8, 0], ball: b(-6, 9) }, I),
      fr(300, 2, { hip: [6, -3, 51], L: [27, -10, 6, 12, 0], R: [-3, 10, 7, 14, 0], ball: b(-16, 27) })] },
  { id: 'bg-l', name: 'L hinter dem Standbein', area: 'ballgefuehl', stage: 3, view: 'fuesse', ball: true, link: reel(28),
    steps: ['Ball mit der Sohle weit zurückziehen', 'Mit der Innenseite hinter dem Standbein durchschieben', 'Der andere Fuß holt den Ball wieder nach vorne'], call: 'Male ein L, hinten herum!', easier: 'Ball nach dem Ziehen stoppen, dann erst schieben.',
    frames: both([
      fr(520, 0, { hip: [2, 0, 51], L: [9, 6, 6, 8, 0], R: on(-15, 34), ball: b(-15, 34) }, S), fr(280, 1, { hip: [2, 0, 51], L: [9, 6, 6, 8, 0], R: on(-15, -8), ball: b(-15, -8) }, S),
      fr(420, 1, { hip: [2, 0, 51], L: [9, 6, 6, 8, 0], R: [-29, -20, 7, 6, 0], ball: b(-15, -10) }, I), fr(300, 2, { hip: [0, 0, 51], L: [9, 8, 9, 8, 0], R: [-10, -8, 7, 20, 0], ball: b(23, -10) }),
      fr(420, 2, { hip: [-2, 0, 51], R: [-9, 6, 6, 8, 0], L: on(23, -6), ball: b(23, -6) }, 'sohle-L')]) },
  { id: 'bg-u', name: 'U vor und zurück', area: 'ballgefuehl', stage: 3, view: 'fuesse', ball: true, link: reel(36),
    steps: ['Ball mit der Sohle zu dir ziehen', 'Mit der Innenseite zum anderen Fuß schieben', 'Der andere Fuß rollt ihn nach vorne'], call: 'Male ein U!', easier: 'An jeder Ecke des U kurz stoppen.',
    frames: both([
      fr(480, 0, { hip: [0, -4, 51], L: [12, -12, 6, 12, 0], R: on(-15, 32), ball: b(-15, 32) }, S), fr(250, 1, { hip: [0, -4, 51], L: [12, -12, 6, 12, 0], R: on(-15, 9), ball: b(-15, 9) }, S),
      fr(400, 1, { hip: [0, -4, 51], L: [18, -12, 6, 12, 0], R: [-29, -6, 6, 10, 0], ball: b(-15, 9) }, I), fr(480, 2, { hip: [0, -4, 51], R: [-12, -12, 6, 12, 0], L: on(15, 9), ball: b(15, 9) }, 'sohle-L')]) },
  /* ---------- Koordination Stufe 1 ---------- */
  { id: 'ko-storch', name: 'Storch mit Ball', area: 'koordination', stage: 1, view: 'koerper', ball: true,
    steps: ['Auf einem Bein stehen, Ball vor dem Bauch', 'Ball langsam über den Kopf heben', 'Ball senken und Bein wechseln'], call: 'Stehen wie ein Storch!', easier: 'Ohne Ball, Arme zur Seite.',
    frames: both([
      fr(900, 0, { ...hold, hip: [3, 0, 51], L: [3, 0, 6, 6, 0], R: [-9, 13, 36, 4, -20] }), fr(900, 1, { hip: [3, 0, 51], L: [3, 0, 6, 6, 0], R: [-9, 13, 36, 4, -20], ball: [3, 4, 122], hR: [-9, 3, 33], hL: [9, 3, 33] }),
      fr(500, 2, { ...hold, hip: [3, 0, 51], L: [3, 0, 6, 6, 0], R: [-9, 13, 36, 4, -20] }), fr(400, 2, { ...hold })]) },
  { id: 'ko-hase', name: 'Hasenhüpfer', area: 'koordination', stage: 1, view: 'koerper', ball: false, line: 'quer',
    steps: ['Beide Füße hinter der Linie, Knie beugen', 'Mit beiden Füßen über die Linie hüpfen', 'Weich landen, dann rückwärts zurück'], call: 'Leise landen wie ein Hase!', easier: 'Nur vorwärts hüpfen, zurück gehen.',
    frames: [
      fr(500, 0, { hip: [0, -26, 40], R: [-8, -24, 6, 6, 0], L: [8, -24, 6, 6, 0], chest: [0, 8, 31], hR: [-15, -12, -22], hL: [15, -12, -22] }), fr(230, 1, { hip: [0, -2, 72], R: [-8, -2, 27, 6, -10], L: [8, -2, 27, 6, -10], hR: [-20, 14, 2], hL: [20, 14, 2] }),
      fr(260, 2, { hip: [0, 18, 40], R: [-8, 22, 6, 6, 0], L: [8, 22, 6, 6, 0], chest: [0, 6, 31], hR: [-18, 14, -14], hL: [18, 14, -14] }), fr(400, 2, { hip: [0, 20, 48], R: [-8, 22, 6, 6, 0], L: [8, 22, 6, 6, 0] }),
      fr(230, 2, { hip: [0, 20, 40], R: [-8, 22, 6, 6, 0], L: [8, 22, 6, 6, 0], chest: [0, 6, 31], hR: [-17, 12, -16], hL: [17, 12, -16] }), fr(260, 2, { hip: [0, -2, 72], R: [-8, -2, 27, 6, -10], L: [8, -2, 27, 6, -10], hR: [-20, 10, -4], hL: [20, 10, -4] })] },
  { id: 'ko-fangen', name: 'Hochwerfen und fangen', area: 'koordination', stage: 1, view: 'koerper', ball: true,
    steps: ['Ball mit beiden Händen vor dem Bauch halten', 'Ball gerade nach oben werfen', 'Hinschauen und mit beiden Händen fangen'], call: 'Augen auf den Ball!', easier: 'Nur bis zur Nase hochwerfen.',
    frames: [
      fr(450, 0, { ...hold }), fr(260, 1, { hip: [0, 0, 45], ball: [0, 17, 56], hR: [-9, 16, -22], hL: [9, 16, -22] }), fr(330, 1, { hR: [-10, 15, 6], hL: [10, 15, 6], ball: up(96) }),
      fr(360, 1, { hR: [-12, 14, 6], hL: [12, 14, 6], ball: up(132) }), fr(260, 2, { hR: [-10, 15, 4], hL: [10, 15, 4], ball: up(94) }), fr(250, 2, { hip: [0, 0, 47], ball: [0, 17, 60], hR: [-9, 16, -20], hL: [9, 16, -20] })] },
  /* ---------- Koordination Stufe 2 ---------- */
  { id: 'ko-hampelmann', name: 'Hampelmann', area: 'koordination', stage: 2, view: 'koerper', ball: false,
    steps: ['Füße zusammen, Arme unten', 'Hüpfen: Beine auf, Arme hoch', 'Hüpfen: Beine zu, Arme runter'], call: 'Auf, zu, auf, zu!', easier: 'Erst nur die Beine, dann nur die Arme.',
    frames: [
      fr(260, 0, { R: [-6, 0, 6, 8, 0], L: [6, 0, 6, 8, 0], hR: [-18, 2, -26], hL: [18, 2, -26] }), fr(200, 1, { hip: [0, 0, 60], R: [-14, 0, 14, 10, -10], L: [14, 0, 14, 10, -10], hR: [-34, 2, 0], hL: [34, 2, 0] }),
      fr(320, 1, { hip: [0, 0, 48], R: [-22, 0, 6, 14, 0], L: [22, 0, 6, 14, 0], hR: [-12, 2, 30], hL: [12, 2, 30] }), fr(200, 2, { hip: [0, 0, 60], R: [-14, 0, 14, 10, -10], L: [14, 0, 14, 10, -10], hR: [-34, 2, 0], hL: [34, 2, 0] })] },
  { id: 'ko-einbein', name: 'Einbeinhüpfer', area: 'koordination', stage: 2, view: 'koerper', ball: false, line: 'laengs',
    steps: ['Auf einem Bein neben der Linie stehen', 'Seitlich über die Linie hüpfen', 'Auf demselben Bein landen und zurück'], call: 'Hüpf und steh!', easier: 'Nach jedem Hüpfer den zweiten Fuß kurz absetzen.',
    frames: ((A: number): Frame[] => {
      const at = (x: number, z: number, h: number, ms: number, step: 0 | 1 | 2) => fr(ms, step, { hip: [x, 0, h], L: [x, 0, z, 6, z > 6 ? -10 : 0], R: [x - 9, -10, z + 17, 6, -30], hR: [-28, 4, -8], hL: [28, 4, -8] });
      return [at(-A, 6, 44, 400, 0), at(0, 24, 68, 220, 1), at(A, 6, 44, 300, 2), at(A, 6, 50, 250, 2), at(A, 6, 44, 200, 2), at(0, 24, 68, 220, 2)];
    })(18) },
  { id: 'ko-acht', name: 'Acht durch die Beine', area: 'koordination', stage: 2, view: 'koerper', ball: true,
    steps: ['Breit stehen, Knie beugen, Ball vor die Beine', 'Ball zwischen den Beinen nach hinten geben', 'Außen um das Bein nach vorne, dann andere Seite'], call: 'Male eine liegende Acht!', easier: 'Erst nur um ein Bein kreisen.',
    frames: both((() => {
      const base: P = { hip: [0, -6, 36], R: [-20, 0, 6, 16, 0], L: [20, 0, 6, 16, 0], chest: [0, 18, 20] };
      // Hand am Ball: Lage relativ zur Brust
      const h = (ball: V3, dx: number): V3 => [ball[0] + dx, ball[1] - 12, ball[2] - 56];
      const f = (ms: number, step: 0 | 1 | 2, ball: V3, r: boolean, l: boolean) => fr(ms, step, { ...base, ball, hR: r ? h(ball, -7) : [-16, 8, -20], hL: l ? h(ball, 7) : [16, 8, -20] });
      return [f(330, 0, [0, 24, 24], true, true), f(330, 1, [0, -4, 22], false, true), f(330, 2, [-26, -14, 24], true, false), f(330, 2, [-36, 10, 25], true, false)];
    })()) },
  /* ---------- Koordination Stufe 3 ---------- */
  { id: 'ko-ueberkreuz', name: 'Überkreuz-Hüpfer', area: 'koordination', stage: 3, view: 'koerper', ball: false,
    steps: ['Rechtes Knie hoch, linke Hand tippt darauf', 'Kleiner Hüpfer, Knie wechseln', 'Linkes Knie hoch, rechte Hand tippt darauf'], call: 'Immer über Kreuz!', easier: 'Ohne Hüpfer, langsam im Stehen.',
    frames: both([
      fr(420, 0, { hip: [2, 0, 51], L: [5, 0, 6, 6, 0], R: [-7, 12, 34, 4, -20], hL: [-8, 25, -20], hR: [-24, -6, -16] }), fr(240, 1, { hip: [0, 0, 57], L: [8, 2, 16, 6, -8], R: [-8, 2, 16, 6, -8], hL: [16, 14, -14], hR: [-16, 14, -14] })])
      .map((f, i) => (i === 2 ? { ...f, step: 2 as const } : f)) },
  { id: 'ko-klatschen', name: 'Werfen, klatschen, fangen', area: 'koordination', stage: 3, view: 'koerper', ball: true,
    steps: ['Ball mit beiden Händen hochwerfen', 'In die Hände klatschen, solange er fliegt', 'Ball mit beiden Händen fangen'], call: 'Hoch, klatsch, fang!', easier: 'Ball einmal aufspringen lassen, dann fangen.',
    frames: [
      fr(350, 0, { ...hold }), fr(240, 0, { hip: [0, 0, 45], ball: [0, 17, 56], hR: [-9, 16, -22], hL: [9, 16, -22] }), fr(280, 0, { hR: [-11, 15, 6], hL: [11, 15, 6], ball: up(98) }),
      fr(180, 1, { hR: [-14, 18, -8], hL: [14, 18, -8], ball: up(126) }), fr(180, 1, { hR: [-2, 20, -8], hL: [2, 20, -8], ball: up(134) }), fr(220, 1, { hR: [-13, 18, -6], hL: [13, 18, -6], ball: up(124) }),
      fr(260, 2, { hR: [-10, 15, 2], hL: [10, 15, 2], ball: up(92) }), fr(250, 2, { hip: [0, 0, 47], ball: [0, 17, 60], hR: [-9, 16, -20], hL: [9, 16, -20] })] },
  { id: 'ko-storch-rollt', name: 'Storch rollt den Ball', area: 'koordination', stage: 3, view: 'koerper', ball: true,
    steps: ['Auf einem Bein stehen, Sohle auf den Ball', 'Ball im Kreis rollen, ohne den Fuß abzusetzen', 'Bein wechseln und andersherum rollen'], call: 'Der Storch rührt im Teich!', easier: 'Nur vor und zurück rollen.',
    frames: both((() => {
      const c = (a: number, ms: number, step: 0 | 1 | 2) => { const x = -12 + 10 * Math.sin(a), y = 20 - 10 * Math.cos(a); return fr(ms, step, { hip: [3, 0, 51], L: [6, -4, 6, 6, 0], R: on(x, y), ball: b(x, y), hR: [-29, 3, -6], hL: [29, 3, -6] }, S); };
      const q = Math.PI / 4;
      return [c(0, 400, 0), ...[1, 2, 3, 4, 5, 6, 7].map((i) => c(i * q, 190, 1)), c(8 * q, 250, 2), fr(300, 2, { ball: b(0, 14), R: [-10, -4, 6, 12, 0], L: [10, -4, 6, 12, 0], hR: [-26, 3, -12], hL: [26, 3, -12] })];
    })()) },
];
const DMAP = new Map(DRILLS.map((d) => [d.id, d]));
export const drillById = (id: string | null | undefined) => (id ? DMAP.get(id) : undefined);
export const drillsFor = (area: DrillArea, stage: Stage) => DRILLS.filter((d) => d.area === area && d.stage === stage);
/** Bild, bei dem ein Schritt am besten zu sehen ist */
export const stepFrame = (d: Drill, step: number) => Math.max(0, d.frames.findIndex((f) => f.step === step));
export const loopMs = (d: Drill) => d.frames.reduce((a, f) => a + f.ms, 0);
