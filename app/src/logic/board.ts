/* Taktiktafel: Format, Prüfung, Vorbelegung, Linienvereinfachung */
import type { Kid, Team } from '../state/types';

export const FIELD = { w: 100, h: 80 }; // Funino 25 × 20 m, 4 Einheiten je Meter
export type Pt = [number, number];
export interface Token { id: string; kind: 'kid' | 'opponent' | 'ball'; kidId?: string; x: number; y: number }
export interface Stroke { id: string; tool: 'pen' | 'arrow' | 'zone'; color: 'accent' | 'white' | 'red'; points: Pt[] }
export interface Board { id: string; name: string; updatedAt: string; tokens: Token[]; strokes: Stroke[] }

export const TOOLS = ['pen', 'arrow', 'zone'] as const;
export const COLORS = ['accent', 'white', 'red'] as const;
let n = 0;
export const bid = (p = 'x') => p + Date.now().toString(36) + (n++).toString(36);

const o = (v: unknown): Record<string, any> => (v && typeof v === 'object' && !Array.isArray(v) ? (v as any) : {});
const num = (v: unknown) => (typeof v === 'number' && isFinite(v) ? v : null);
const sid = (v: unknown) => (typeof v === 'string' ? v.replace(/[^A-Za-z0-9_-]/g, '').slice(0, 64) : '');
const inField = (x: number | null, y: number | null) => x != null && y != null && x >= 0 && x <= FIELD.w && y >= 0 && y <= FIELD.h;
const r1 = (v: number) => Math.round(v * 10) / 10;

export function normBoard(raw: unknown): Board | null {
  const src = o(raw);
  const id = sid(src.id);
  if (!id) return null;
  const ids = new Set<string>();
  const uniq = (v: unknown, p: string) => { let i = sid(v); while (!i || ids.has(i)) i = bid(p); ids.add(i); return i; };
  const tokens: Token[] = [];
  (Array.isArray(src.tokens) ? src.tokens : []).slice(0, 40).forEach((t: unknown) => {
    const x = o(t), px = num(x.x), py = num(x.y);
    if (!['kid', 'opponent', 'ball'].includes(x.kind) || !inField(px, py)) return;
    if (x.kind === 'kid' && !sid(x.kidId)) return;
    const tok: Token = { id: uniq(x.id, 't'), kind: x.kind, x: r1(px!), y: r1(py!) };
    if (x.kind === 'kid') tok.kidId = sid(x.kidId);
    tokens.push(tok);
  });
  const strokes: Stroke[] = [];
  (Array.isArray(src.strokes) ? src.strokes : []).slice(0, 300).forEach((s: unknown) => {
    const x = o(s);
    if (!TOOLS.includes(x.tool) || !COLORS.includes(x.color) || !Array.isArray(x.points)) return;
    const pts = x.points.slice(0, 400).map((p: unknown) => (Array.isArray(p) ? [num(p[0]), num(p[1])] : [null, null]))
      .filter((p: (number | null)[]): p is number[] => p[0] != null && p[1] != null)
      .map((p: number[]) => [r1(Math.min(FIELD.w + 6, Math.max(-6, p[0]))), r1(Math.min(FIELD.h + 6, Math.max(-6, p[1])))] as Pt);
    if (pts.length < 2) return;
    strokes.push({ id: uniq(x.id, 's'), tool: x.tool, color: x.color, points: pts });
  });
  const name = typeof src.name === 'string' ? src.name.replace(/[<>"'`&]/g, '').trim().slice(0, 60) : '';
  const updatedAt = typeof src.updatedAt === 'string' && !isNaN(Date.parse(src.updatedAt)) ? src.updatedAt : new Date(0).toISOString();
  return { id, name: name || 'Taktik', updatedAt, tokens, strokes };
}

/** Feldspieler links/mittig/rechts in der eigenen Hälfte, Wechsel an der Seitenlinie, Ball in der Mitte */
export function boardFromTeam(team: Team, kids: Kid[]): Board {
  const ok = team.order.filter((id) => kids.some((k) => k.id === id));
  const spots: Pt[] = [[30, 16], [40, 40], [30, 64]];
  const tokens: Token[] = ok.map((kidId, i) => {
    const [x, y] = i < 3 ? spots[i] : [44 + (i - 3) * 12, 76];
    return { id: 't' + kidId, kind: 'kid', kidId, x, y };
  });
  tokens.push({ id: 'ball', kind: 'ball', x: 50, y: 40 });
  return { id: bid('b'), name: team.name, updatedAt: new Date().toISOString(), tokens, strokes: [] };
}

/** Gelöschte Kinder fliegen raus, inaktive bleiben */
export function resolveBoard(b: Board, kids: Kid[]): Board {
  const ids = new Set(kids.map((k) => k.id));
  return { ...b, tokens: b.tokens.filter((t) => t.kind !== 'kid' || (t.kidId && ids.has(t.kidId))) };
}

/** Ramer-Douglas-Peucker */
export function simplify(points: Pt[], tolerance = 0.6): Pt[] {
  if (points.length <= 2) return points.slice();
  const [a, b] = [points[0], points[points.length - 1]];
  const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) || 1;
  let max = -1, idx = 0;
  for (let i = 1; i < points.length - 1; i++) {
    const p = points[i];
    const d = len === 1 && dx === 0 && dy === 0 ? Math.hypot(p[0] - a[0], p[1] - a[1]) : Math.abs(dy * p[0] - dx * p[1] + b[0] * a[1] - b[1] * a[0]) / len;
    if (d > max) { max = d; idx = i; }
  }
  if (max <= tolerance) return [a, b];
  const left = simplify(points.slice(0, idx + 1), tolerance), right = simplify(points.slice(idx), tolerance);
  return left.slice(0, -1).concat(right);
}
