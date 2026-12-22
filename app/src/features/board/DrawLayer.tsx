import type { Pt, Stroke } from '../../logic/board';

const path = (p: Pt[]) => p.map((q) => q[0] + ',' + q[1]).join(' ');
export function StrokeView({ s, erase, onErase }: { s: Stroke; erase?: boolean; onErase?: (id: string) => void }) {
  const cls = 'st st-' + s.color;
  const hit = erase ? { onPointerDown: (e: PointerEvent) => { e.stopPropagation(); onErase?.(s.id); } } : {};
  return (
    <g data-stroke={s.id} data-stroke-tool={s.tool} {...hit} class={erase ? 'st-erasable' : ''}>
      {erase && (s.tool === 'zone' ? <polygon points={path(s.points)} class="st-hit" /> : <polyline points={path(s.points)} class="st-hit" />)}
      {s.tool === 'zone' ? <polygon points={path(s.points)} class={cls + ' st-zone'} />
        : <polyline points={path(s.points)} class={cls} marker-end={s.tool === 'arrow' ? `url(#arrow-${s.color})` : undefined} />}
    </g>
  );
}
export function ArrowDefs() {
  return (
    <defs>
      {(['accent', 'white', 'red'] as const).map((c) => (
        <marker id={'arrow-' + c} viewBox="0 0 10 10" refX="7" refY="5" markerWidth="4" markerHeight="4" orient="auto-start-reverse">
          <path d="M0 0 10 5 0 10z" class={'st-head st-' + c} />
        </marker>
      ))}
    </defs>
  );
}
