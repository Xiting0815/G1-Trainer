import raw from './exercises.json';
import type { Sketch } from './sketch';

export type TechArea = 'schuss' | 'annahme' | 'ueberblick' | 'dribbling';
export type Venue = 'halle' | 'draussen';
export type MaterialKey = 'huetchen' | 'baelle' | 'minitore' | 'leibchen' | 'reifen' | 'stangen' | 'baenke' | 'matten' | 'kaesten';
export type Phase = 'aufwaermen' | 'hauptteil' | 'abschluss';

export interface LegacyAnimation { loop: number; field: string; objects: any[]; actors: any[] }
export interface Exercise {
  id: string; name: string; venue: Venue[]; phase: Phase; focus: string[]; tech: TechArea[]; setupMin: number;
  duration: number; players: [number, number]; level: 1 | 2 | 3; material: MaterialKey[];
  story: string; setup: string; steps: string[]; tips: string[]; easier: string; harder: string;
  calls?: string[]; spread?: boolean; funino?: { step: 1 | 2 | 3 | 4; type: 'lernen' | 'spiel' }; retired?: boolean;
  animation?: LegacyAnimation; sketch?: Sketch; source?: string;
}

export const EXERCISES = raw as unknown as Exercise[];
export const ACTIVE = EXERCISES.filter((e) => !e.retired);
const MAP = new Map(EXERCISES.map((e) => [e.id, e]));
export const byId = (id: string | null | undefined) => (id ? MAP.get(id) : undefined);

export const MATERIAL: { key: MaterialKey; label: string }[] = [
  { key: 'huetchen', label: 'Hütchen' }, { key: 'baelle', label: 'Bälle' }, { key: 'minitore', label: 'Minitore' },
  { key: 'leibchen', label: 'Leibchen' }, { key: 'reifen', label: 'Reifen' }, { key: 'stangen', label: 'Stangen' },
  { key: 'baenke', label: 'Langbänke' }, { key: 'matten', label: 'Matten' }, { key: 'kaesten', label: 'Kästen' },
];
export const MAT_KEYS = MATERIAL.map((m) => m.key);
export const matLabel = (k: string) => MATERIAL.find((m) => m.key === k)?.label || k;

export const TECH: { key: TechArea; label: string; short: string }[] = [
  { key: 'schuss', label: 'Schusstechnik', short: 'Schuss' },
  { key: 'annahme', label: 'Ballannahme', short: 'Annahme' },
  { key: 'ueberblick', label: 'Überblick', short: 'Überblick' },
  { key: 'dribbling', label: 'Lauf mit dem Ball', short: 'Dribbling' },
];
export const TECH_KEYS = TECH.map((t) => t.key);
/** Bereiche, die ein Förderziel sein können. Für jeden gibt es Einzelübungen in drills.ts */
export type GoalArea = TechArea | 'ballgefuehl' | 'koordination' | 'laufen';
export type DrillArea = GoalArea;
export const GOAL_AREAS: { key: GoalArea; short: string }[] = [...TECH.map((t) => ({ key: t.key as GoalArea, short: t.short })), { key: 'ballgefuehl', short: 'Ballgefühl' }, { key: 'koordination', short: 'Koordination' }, { key: 'laufen', short: 'Laufen' }];
/** Reihenfolge im Einzeltraining: Grundlagen zuerst */
export const DRILL_AREAS: { key: DrillArea; label: string }[] = [{ key: 'ballgefuehl', label: 'Ballgefühl' }, { key: 'koordination', label: 'Koordination' }, { key: 'laufen', label: 'Laufen' }, ...TECH.map((t) => ({ key: t.key as DrillArea, label: t.short }))];
export const isDrillArea = (a: unknown): a is DrillArea => DRILL_AREAS.some((d) => d.key === a);
export const GOAL_KEYS = GOAL_AREAS.map((g) => g.key);
export const goalLabel = (k: string) => GOAL_AREAS.find((g) => g.key === k)?.short || k;
export const techLabel = (k: string) => TECH.find((t) => t.key === k)?.short || k;
export const PHASE_LABEL: Record<Phase, string> = { aufwaermen: 'Aufwärmen', hauptteil: 'Hauptteil', abschluss: 'Abschluss' };
