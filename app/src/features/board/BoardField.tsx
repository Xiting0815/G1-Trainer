import { FIELD } from '../../logic/board';

/** Funino-Feld 25 × 20 m: 4 Minitore, 6-m-Schusszonen */
export function BoardField() {
  const { w, h } = FIELD, goal = (x: number, y: number, left: boolean) => <rect x={left ? x - 3 : x} y={y - 6} width={3} height={12} rx={0.6} class="bf-goal" />;
  return (
    <g class="bf" aria-hidden="true">
      <rect x={0} y={0} width={w} height={h} class="bf-grass" />
      <rect x={0} y={0} width={w} height={h} class="bf-line" fill="none" />
      <line x1={w / 2} y1={0} x2={w / 2} y2={h} class="bf-line" />
      <circle cx={w / 2} cy={h / 2} r={1} class="bf-dot" />
      <line x1={24} y1={0} x2={24} y2={h} class="bf-line bf-dash" />
      <line x1={w - 24} y1={0} x2={w - 24} y2={h} class="bf-line bf-dash" />
      {goal(0, 20, true)}{goal(0, 60, true)}{goal(w, 20, false)}{goal(w, 60, false)}
    </g>
  );
}
