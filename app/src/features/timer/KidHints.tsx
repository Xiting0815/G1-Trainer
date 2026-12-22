import type { Exercise } from '../../content';
import { hintsData, nextVariant, variantFor } from '../../logic/rating';
import { firstName } from '../../logic/plan';
import { state, update } from '../../state/store';
import type { Kid, Plan } from '../../state/types';

/** Variante eines Kindes für diese Übung weiterschalten: leichter → normal → schwerer */
function cycle(plan: Plan, ex: Exercise, kid: Kid) {
  const v = nextVariant(variantFor(kid, ex, plan));
  update((s) => {
    const p = s.planned.find((x) => x.id === plan.id) || s.sessions.find((x) => x.id === plan.id);
    if (!p) return;
    p.variantOverride[kid.id] = { ...(p.variantOverride[kid.id] || {}), [ex.id]: v };
  });
}

/** Förder-Hinweise zur aktuellen Übung: Varianten und Zurufe je Kind */
export function KidHints({ plan, exercise: ex, kidIds }: { plan: Plan; exercise: Exercise; kidIds?: string[] }) {
  const d = hintsData(plan, ex, state.value, kidIds);
  if (!d.leichter.length && !d.schwerer.length && !d.goals.length) return null;
  const group = (key: 'leichter' | 'schwerer', kids: Kid[], text: string) => kids.length > 0 && (
    <div class="kh-group" data-variant-group={key}>
      <div class="kh-head"><span class={'kh-tag ' + key}>{key === 'leichter' ? 'Leichter' : 'Schwerer'}</span>
        {kids.map((k) => <button type="button" class="kh-name" onClick={() => cycle(plan, ex, k)} aria-label={`${k.name}: Variante wechseln`}>{firstName(k)}</button>)}</div>
      <p class="soft small">{text}</p>
    </div>
  );
  return (
    <section class="kidhints" data-kidhints>
      {group('leichter', d.leichter, ex.easier)}
      {group('schwerer', d.schwerer, ex.harder)}
      {d.goals.length > 0 && (
        <div class="kh-goals">
          {d.goals.map((g) => (
            <div class="kh-goal" data-goal-kid={g.kid.id}>
              <b>{firstName(g.kid)}</b><span class="grow kh-call">„{g.call}“</span>
              <button type="button" class={'kh-var ' + g.variant} data-kid-variant={g.kid.id} onClick={() => cycle(plan, ex, g.kid)} aria-label={`Variante für ${g.kid.name}: ${g.variant}, tippen zum Wechseln`}>{g.variant}</button>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
