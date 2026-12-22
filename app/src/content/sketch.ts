/* Schritt-Skizzen – Format siehe Plan Task 9 (wird dort vollständig umgesetzt) */
export type Pt = [number, number];
export interface SketchActor { id: string; kind: 'player' | 'opponent' | 'ball' | 'coach'; color?: 'red' | 'blue' | 'yellow' | 'green' | 'orange'; x: number; y: number; label?: string }
export interface SketchArrow { kind: 'pass' | 'dribble' | 'run' | 'shot'; from: Pt; to: Pt; via?: Pt; n?: number }
export interface SketchStep { caption: string; actors: SketchActor[]; arrows: SketchArrow[] }
export interface Sketch { field: 'halle' | 'rasen' | 'funino'; objects: any[]; steps: SketchStep[] }
