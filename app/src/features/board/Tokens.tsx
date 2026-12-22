import { useEffect, useState } from 'preact/hooks';
import type { Token } from '../../logic/board';
import { firstName } from '../../logic/plan';
import { cachedPhoto, getPhoto, photoVersion } from '../../state/photos';
import type { Kid } from '../../state/types';

const R = 4.6;
function usePhoto(id: string | undefined) {
  const v = photoVersion.value;
  const [url, setUrl] = useState<string | null | undefined>(id ? cachedPhoto(id) : null);
  useEffect(() => { if (!id) return; let on = true; getPhoto(id).then((u) => on && setUrl(u)); return () => { on = false; }; }, [id, v]);
  return url;
}

export function TokenView({ t, kid, names, onDown }: { t: Token; kid?: Kid; names: boolean; onDown: (e: PointerEvent, t: Token) => void }) {
  const url = usePhoto(t.kind === 'kid' ? t.kidId : undefined);
  const common = { 'data-token': t.id, 'data-x': String(t.x), 'data-y': String(t.y), onPointerDown: (e: PointerEvent) => onDown(e, t), class: 'tok is-' + t.kind };
  if (t.kind === 'ball') return <g {...common} transform={`translate(${t.x} ${t.y})`}><circle r={4} class="tok-hit" /><circle r={1.9} class="tok-ball" /></g>;
  if (t.kind === 'opponent') return <g {...common} transform={`translate(${t.x} ${t.y})`}><rect x={-3.6} y={-3.6} width={7.2} height={7.2} rx={1.6} class="tok-opp" /></g>;
  const ini = (kid?.name || '?').split(/\s+/).map((w) => w[0] || '').join('').slice(0, 2).toUpperCase();
  const cid = 'clip-' + t.id;
  return (
    <g {...common} transform={`translate(${t.x} ${t.y})`} aria-label={kid?.name}>
      <circle r={R + 0.7} class={'tok-ring' + (kid && !kid.active ? ' off' : '')} />
      {url ? (<><clipPath id={cid}><circle r={R} /></clipPath><image href={url} x={-R} y={-R} width={R * 2} height={R * 2} clip-path={`url(#${cid})`} preserveAspectRatio="xMidYMid slice" /></>)
        : (<><circle r={R} class="tok-kid" /><text class="tok-ini" text-anchor="middle" dy="1.3">{ini}</text></>)}
      {names && kid && <text class="tok-name" text-anchor="middle" y={R + 4.4}>{firstName(kid)}</text>}
    </g>
  );
}
