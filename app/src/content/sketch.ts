/* Schritt-Skizzen: 2–3 nummerierte Schritte auf dem Feld 100 × 64 (wie v1) */
export type Pt = [number, number];
export type SketchColor = 'red' | 'blue' | 'yellow' | 'green' | 'orange';
export interface SketchActor { id: string; kind: 'player' | 'opponent' | 'ball' | 'coach'; color?: SketchColor; x: number; y: number; label?: string }
export interface SketchArrow { kind: 'pass' | 'dribble' | 'run' | 'shot'; from: Pt; to: Pt; via?: Pt; n?: number }
export interface SketchStep { caption: string; actors: SketchActor[]; arrows: SketchArrow[] }
export interface LegacyObject { type: string; [k: string]: unknown }
export interface Sketch { field: 'halle' | 'rasen' | 'funino'; objects: LegacyObject[]; steps: SketchStep[] }

export const ARROW_KINDS = ['pass', 'dribble', 'run', 'shot'] as const;
const ACTOR_KINDS = ['player', 'opponent', 'ball', 'coach'];
const COLORS = ['red', 'blue', 'yellow', 'green', 'orange'];
const inX = (v: unknown) => typeof v === 'number' && v >= 0 && v <= 100;
const inY = (v: unknown) => typeof v === 'number' && v >= 0 && v <= 64;
const pt = (p: unknown) => Array.isArray(p) && p.length === 2 && inX(p[0]) && inY(p[1]);

/** Leere Liste = gültig */
export function validateSketch(s: unknown): string[] {
  const err: string[] = [];
  if (!s || typeof s !== 'object') return ['Keine Skizze'];
  const k = s as Record<string, any>;
  if (!['halle', 'rasen', 'funino'].includes(k.field)) err.push('Feld unbekannt');
  if (!Array.isArray(k.objects)) err.push('objects fehlt');
  else k.objects.forEach((o: any, i: number) => { if (!o || typeof o.type !== 'string') err.push(`Objekt ${i} ohne Typ`); });
  if (!Array.isArray(k.steps) || k.steps.length < 2 || k.steps.length > 3) { err.push('2–3 Schritte nötig'); return err; }
  k.steps.forEach((st: any, i: number) => {
    const n = `Schritt ${i + 1}`;
    if (typeof st?.caption !== 'string' || !st.caption.trim() || st.caption.length > 90) err.push(`${n}: Beschriftung fehlt oder zu lang`);
    if (!Array.isArray(st?.actors) || !st.actors.length) err.push(`${n}: keine Akteure`);
    else st.actors.forEach((a: any) => {
      if (typeof a?.id !== 'string' || !ACTOR_KINDS.includes(a.kind)) err.push(`${n}: Akteur ungültig`);
      if (!inX(a?.x) || !inY(a?.y)) err.push(`${n}: Koordinate von ${a?.id} außerhalb des Felds`);
      if (a?.color != null && !COLORS.includes(a.color)) err.push(`${n}: Farbe ${a.color} unbekannt`);
      if (a?.label != null && (typeof a.label !== 'string' || a.label.length > 3)) err.push(`${n}: Label zu lang`);
    });
    if (!Array.isArray(st?.arrows)) err.push(`${n}: arrows fehlt`);
    else st.arrows.forEach((ar: any) => {
      if (!ARROW_KINDS.includes(ar?.kind)) err.push(`${n}: Pfeil-Typ ${ar?.kind} unbekannt`);
      if (!pt(ar?.from) || !pt(ar?.to) || (ar?.via != null && !pt(ar.via))) err.push(`${n}: Koordinate eines Pfeils außerhalb des Felds`);
      if (ar?.n != null && !(Number.isInteger(ar.n) && ar.n >= 1 && ar.n <= 9)) err.push(`${n}: Pfeil-Nummer ungültig`);
    });
  });
  return err;
}
