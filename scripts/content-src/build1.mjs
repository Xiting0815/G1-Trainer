// Hilfen für die Skizzen
export const p = (id, color, x, y, label) => ({ id, kind: 'player', color, x, y, ...(label ? { label } : {}) });
export const o = (id, color, x, y, label) => ({ id, kind: 'opponent', color, x, y, ...(label ? { label } : {}) });
export const b = (id, x, y) => ({ id, kind: 'ball', x, y });
export const c = (x, y) => ({ id: 'tr', kind: 'coach', x, y });
export const A = (kind, from, to, n, via) => ({ kind, from, to, ...(via ? { via } : {}), ...(n ? { n } : {}) });
export const cone = (x, y, color = 'orange') => ({ type: 'cone', x, y, color });
export const goal = (x, y, rot = 0, w) => ({ type: 'goal', x, y, rot, ...(w ? { w } : {}) });
export const zone = (x, y, w, h, color) => ({ type: 'zone', x, y, w, h, color });
export const line = (x1, y1, x2, y2, dash = true) => ({ type: 'line', x1, y1, x2, y2, dash });
export const label = (x, y, text) => ({ type: 'label', x, y, text });
export const S = (field, objects, ...steps) => ({ field, objects, steps: steps.map(([caption, actors, arrows]) => ({ caption, actors, arrows })) });
const HALLE = 'Halle: Volleyballfeld (ca. 18 × 9 m). Draußen: ca. 25 × 20 m.';
export const FUNINO = 'Funino-Grundfeld: Halle Volleyballfeld, draußen ca. 25 × 20 m; je 2 Minitore in den Ecken beider Grundlinien, Schusszone 6 m (Halle 4 m) mit Hütchen markiert.';
export { HALLE };
