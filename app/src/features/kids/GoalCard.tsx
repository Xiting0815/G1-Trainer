import { GOAL_AREAS, goalLabel, type GoalArea } from '../../content';
import { CALLS } from '../../content/calls';
import { canLevelUp, goalObsSince, goalReachedHint, levelUp, openGoal, suggestGoal } from '../../logic/rating';
import { update } from '../../state/store';
import { todayIso } from '../../logic/plan';
import type { Goal, Kid } from '../../state/types';
import { Button, Chip } from '../../ui/components';

const day = () => todayIso();
const setGoal = (id: string, fn: (g: Goal | null, k: Kid) => Goal | null) => update((s) => { const k = s.kids.find((x) => x.id === id); if (k) k.goal = fn(k.goal, k); });

/** Förderziel im Kinderprofil: ein aktives Ziel (Bereich + Zuruf) */
export function GoalCard({ kid }: { kid: Kid }) {
  const g = openGoal(kid);
  if (!g) {
    const sug = suggestGoal(kid, day(), kid.goal?.status === 'erreicht' ? kid.goal.area : undefined) || suggestGoal(kid, day());
    return (
      <section class="card stack" data-goal>
        <h2>Förderziel</h2>
        {kid.goal?.status === 'erreicht' && <p class="soft small">Zuletzt erreicht: {goalLabel(kid.goal.area)}{kid.goal.reachedAt ? ' am ' + new Date(kid.goal.reachedAt).toLocaleDateString('de-DE') : ''}</p>}
        {sug ? (
          <div class="row"><span class="grow">Vorschlag: <b>{goalLabel(sug.area)}</b> · „{sug.call}“</span>
            <Button variant="primary" data-goal-suggest onClick={() => setGoal(kid.id, () => sug)}>Ziel setzen</Button></div>
        ) : <p class="soft small">Bewerte die Bereiche, dann schlägt die App ein Ziel vor. Oder wähle selbst:</p>}
        <div class="chips">{GOAL_AREAS.map((t) => <Chip data-goal-area={t.key} onClick={() => setGoal(kid.id, () => ({ area: t.key, call: CALLS[t.key][0], since: day(), status: 'offen' }))}>{t.short}</Chip>)}</div>
      </section>
    );
  }
  const obs = goalObsSince(kid), ok = obs.filter((o) => o.ok).length;
  const setArea = (a: GoalArea) => setGoal(kid.id, (x) => ({ ...(x as Goal), area: a, call: CALLS[a][0], since: day() }));
  return (
    <section class="card stack" data-goal>
      <div class="row"><h2 class="grow">Förderziel</h2><span class="soft small">seit {new Date(g.since).toLocaleDateString('de-DE')}</span></div>
      <div class="goal-call" data-goal-call><span class="label">{goalLabel(g.area)}</span>„{g.call}“</div>
      <div class="soft small" data-goal-obs>{obs.length ? `${ok}× klappt · ${obs.length - ok}× übt noch` : 'Noch keine Beobachtung. Im Abschluss nach dem Training antippen.'}</div>
      {goalReachedHint(kid) && <p class="banner" data-goal-hint>Klappt schon in 3 Trainings. Ziel erreicht?</p>}
      {canLevelUp(kid) && <Button variant="primary" data-level-up onClick={() => update((s) => { levelUp(s, kid.id, new Date().toISOString()); })}>Note auf {(kid.ratings?.[g.area] ?? 1) + 1} erhöhen</Button>}
      <details><summary class="soft small">Ziel ändern</summary>
        <div class="stack" style={{ marginTop: '8px' }}>
          <div class="chips">{GOAL_AREAS.map((t) => <Chip active={t.key === g.area} onClick={() => setArea(t.key)}>{t.short}</Chip>)}</div>
          <div class="chips">{CALLS[g.area].map((c) => <Chip active={c === g.call} onClick={() => setGoal(kid.id, (x) => ({ ...(x as Goal), call: c }))}>{c}</Chip>)}</div>
        </div>
      </details>
      <div class="row"><Button variant="secondary" icon="flag" data-goal-reached onClick={() => setGoal(kid.id, (x) => ({ ...(x as Goal), status: 'erreicht', reachedAt: day() }))}>Erreicht</Button></div>
    </section>
  );
}
