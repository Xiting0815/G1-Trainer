import type { DrillArea, GoalArea, TechArea, Venue, MaterialKey } from '../content';
export type { DrillArea, GoalArea, TechArea, Venue, MaterialKey };

export type BaseArea = 'ballgefuehl' | 'koordination' | 'laufen' | 'sozial';
export type RatingArea = BaseArea | TechArea;
export type Ratings = Partial<Record<RatingArea, number | null>>;
export type Variant = 'leichter' | 'normal' | 'schwerer';

export interface Goal { area: GoalArea; call: string; since: string; status: 'offen' | 'erreicht'; reachedAt?: string }
export interface GoalObs { date: string; planId: string; ok: boolean }

export interface Kid {
  id: string; name: string; birthdate: string; year: number | null; ratings: Ratings | null; note: string; active: boolean;
  eligible: boolean; passNr?: string; team?: 'G1' | 'G2'; history: { date: string; ratings: Ratings }[];
  notes: { date: string; text: string }[]; goal: Goal | null; goalObs: GoalObs[]; createdAt?: string; updatedAt?: string | null;
}

export type BlockType = 'ritual' | 'ex' | 'station' | 'pause' | 'final' | 'single' | 'einzel' | 'funino-learn' | 'funino-play';
export interface Block {
  type: BlockType; label: string; minutes: number; phase: string | null; key: string | null; round: number | null; exerciseId: string | null;
}

export type Stage = 1 | 2 | 3;
/** Einzeltraining: ein Bereich, drei Stufen-Gruppen; stage = von Hand verschobene Kinder, picks = Übungen je Stufe */
export interface Einzel { area: DrillArea; stage: Record<string, Stage>; picks: Record<Stage, string[]> }

export interface Plan {
  id: string; day: string; date: string | null; venue: Venue; mode?: 'solo' | 'team'; minutes: number | null; attendees: string[] | null;
  withG2?: boolean; count: number | null; focus: RatingArea | null; autoFocus: boolean; level: 1 | 2 | 3; material?: MaterialKey[]; funinoStep: number | null;
  stations?: (string | null)[]; funinoLearn: string | null; funinoPlay: string | null; blocks: Block[]; setupDone: Record<string, boolean>;
  groupOverride: string[][] | null; variantOverride: Record<string, Record<string, Variant>>; rating: number; note: string; legacy?: boolean; einzel?: Einzel;
}

export interface LiveTimer { planId: string; idx: number; running: boolean; endsAt: number | null; remaining: number; rem: Record<string, number>; startedAt: number }

export interface Settings {
  club: string; team: string; material: MaterialKey[]; sound: boolean; trainingDay: number; g1Year?: number; chantStart?: string;
  chantEnd?: string; lastMode?: 'solo' | 'team'; lastExport: string | null; theme: 'auto' | 'dark' | 'light';
  /** Fotos der alten App sind übernommen (wird nachgeholt, falls IndexedDB bei der Übernahme fehlte) */
  photosV1Done?: boolean;
  /** Stand der Ferien-Korrektur gespeicherter Saisonpläne (1 = Abgleich mit dem Kultusministerium, Dez. 2026) */
  holidaysFixed?: number;
}

/* Spieltag (Task 13/14) */
export interface Team { name: string; order: string[] }
export interface RoundLog {
  team: number; round: number; field: number; goalsUs: number; goalsThem: number; lastGoal: 'us' | 'them' | null;
  rps: 'won' | 'lost' | null; result: 'win' | 'loss'; seconds: Record<string, number>;
}
export interface Matchday {
  id: string; date: string; time: string; place: string; organizer: string; meet: string; teamCount: 1 | 2; teams: Team[];
  playMin: number; pauseMin: number; maxRounds: number; fields: number; startField: number[]; check: Record<string, boolean>;
  log: RoundLog[]; note: string; kidNotes: Record<string, string>; attendees: string[] | null;
}
export interface LiveTeam {
  order: string[]; onField: string[]; since: Record<string, number>; seconds: Record<string, number>;
  goalsUs: number; goalsThem: number; lastGoal: 'us' | 'them' | null; lastEventAt: number; field: number; outCursor: number;
}
export interface LiveMatch { matchdayId: string; round: number; phase: 'idle' | 'play' | 'pause' | 'done'; endsAt: number | null; pausedLeft: number | null; teams: LiveTeam[] }

/* Saison (Task 15) */
export interface Season {
  start: string; phases: { from: string; to: string; venue: Venue }[]; blocks: { id: string; start: string; weeks: number; tech: TechArea }[];
  holidays: { from: string; to: string; name: string }[];
}

/* Challenges (Task 16) */
export interface Attempt { id: string; kidId: string; challengeId: string; date: string; value: number }

export interface State {
  version: 3; settings: Settings; kids: Kid[]; sessions: Plan[]; planned: Plan[]; favorites: string[];
  liveTimer: LiveTimer | null; matchdays: Matchday[]; liveMatch: LiveMatch | null; season: Season; attempts: Attempt[];
}
