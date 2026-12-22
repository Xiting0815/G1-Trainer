import { RATING_AREAS, setRatings } from '../../logic/rating';
import { state, update } from '../../state/store';
import type { Kid, RatingArea } from '../../state/types';
import { Button, Sheet } from '../../ui/components';
import { KidAvatar } from './KidAvatar';

/** Fünf Punkte für einen Bereich; Tippen speichert sofort */
export function RateDots({ kid, area }: { kid: Kid; area: RatingArea }) {
  const v = kid.ratings?.[area] ?? 0;
  const label = RATING_AREAS.find((a) => a.key === area)!.label;
  return (
    <span class="dots" role="group" aria-label={label} data-rate={area}>
      {[1, 2, 3, 4, 5].map((i) => (
        <button type="button" data-rv={i} class={i <= v ? 'on' : ''} aria-pressed={i === v ? 'true' : 'false'} aria-label={`${label} ${i} von 5`}
          onClick={() => update((s) => { setRatings(s, kid.id, { ...(s.kids.find((k) => k.id === kid.id)?.ratings || {}), [area]: i }, new Date().toISOString()); })}>{i}</button>
      ))}
    </span>
  );
}

export const SCALE_HINT = '1 = fängt gerade an · 3 = altersgerecht · 5 = schon sehr sicher';

/** Mehrere Kinder nacheinander bewerten */
export function RateSheet({ kidIds, open, onClose, title = 'Schnell bewerten' }: { kidIds: string[]; open: boolean; onClose: () => void; title?: string }) {
  const kids = state.value.kids.filter((k) => kidIds.includes(k.id));
  return (
    <Sheet open={open} onClose={onClose} title={title}>
      <p class="soft small">{SCALE_HINT}. Wird sofort gespeichert.</p>
      <div class="stack-l" style={{ marginTop: '12px' }}>
        {kids.map((k) => (
          <section class="card flat stack" data-rate-kid={k.id}>
            <div class="row"><KidAvatar kid={k} size={32} /><b>{k.name}</b></div>
            {RATING_AREAS.map((a) => <div class="rate-row"><span>{a.short}</span><RateDots kid={k} area={a.key} /></div>)}
          </section>
        ))}
      </div>
      <Button variant="primary" block onClick={onClose} style={{ marginTop: '16px' }}>Fertig</Button>
    </Sheet>
  );
}
