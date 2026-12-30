import { useState } from 'preact/hooks';
import { canLevelUp, goalObsSince, goalReachedHint, levelUp, openGoal, observe, RATING_AREAS, suggestGoal } from '../../logic/rating';
import { areaLabel } from '../../logic/rating';
import { fmtDay, planById, todayIso } from '../../logic/plan';
import { navigate } from '../../router';
import { state, update } from '../../state/store';
import type { Kid } from '../../state/types';
import { Button, Empty, PageHead } from '../../ui/components';
import { KidAvatar } from '../kids/KidAvatar';
import { RateDots } from '../kids/RateSheet';

const MOODS = ['Zäh', 'Geht so', 'Gut', 'Sehr gut', 'Super'];

function ObsRow({ kid, planId }: { kid: Kid; planId: string }) {
  const g = openGoal(kid)!;
  const mine = kid.goalObs.find((o) => o.planId === planId);
  const set = (ok: boolean) => update((s) => { observe(s, kid.id, planId, ok, new Date().toISOString()); });
  const hint = goalReachedHint(kid);
  return (
    <div class="obs" data-obs={kid.id}>
      <div class="row"><KidAvatar kid={kid} size={36} /><span class="grow"><b>{kid.name}</b><span class="soft small db">{areaLabel(g.area)}: „{g.call}“</span></span></div>
      <div class="obs-btns">
        <button type="button" data-ok="1" aria-pressed={mine?.ok === true ? 'true' : 'false'} onClick={() => set(true)}>klappt</button>
        <button type="button" data-ok="0" aria-pressed={mine?.ok === false ? 'true' : 'false'} onClick={() => set(false)}>übt noch</button>
      </div>
      {hint && (
        <div class="obs-hint" data-goal-hint>
          <span class="grow">{goalObsSince(kid).filter((o) => o.ok).length}× klappt. Ziel erreicht?</span>
          {canLevelUp(kid) && <Button variant="primary" data-level-up onClick={() => update((s) => { levelUp(s, kid.id, new Date().toISOString()); })}>Note auf {(kid.ratings?.[g.area] ?? 1) + 1} erhöhen</Button>}
          <Button variant="secondary" onClick={() => update((s) => {
            const k = s.kids.find((x) => x.id === kid.id)!;
            const day = todayIso();
            k.goal = { ...g, status: 'erreicht', reachedAt: day };
            const nx = suggestGoal(k, day, g.area);
            if (nx) k.goal = nx;
          })}>Nächstes Ziel vorschlagen</Button>
        </div>
      )}
    </div>
  );
}

/** Abschluss nach dem letzten Block: Stimmung, Notiz, Beobachtung zum Förderziel */
export function Finish({ id }: { id: string }) {
  const s = state.value;
  const p = planById(s, id);
  const [mood, setMood] = useState(p?.rating || 0);
  const [note, setNote] = useState(p?.note || '');
  const [rateOpen, setRateOpen] = useState(false);
  if (!p) return <><PageHead title="Abschluss" /><Empty icon="alert" title="Training nicht gefunden" /></>;
  const kids = (p.attendees || []).map((k) => s.kids.find((x) => x.id === k)).filter((k): k is Kid => !!k).sort((a, b) => a.name.localeCompare(b.name, 'de'));
  const withGoal = kids.filter((k) => openGoal(k));
  const save = () => {
    update((st) => { const x = planById(st, id); if (x) { x.rating = mood; x.note = note.trim().slice(0, 2000); } });
    navigate('#/planen/' + id);
  };
  return (
    <div class="stack-l" data-finish>
      <PageHead label={fmtDay(p.day, { weekday: 'long', day: 'numeric', month: 'long' })} title="Training abschließen" />
      <p class="soft">{kids.length} Kinder waren da.</p>
      <section class="stack">
        <h2>Wie war's?</h2>
        <div class="seg" role="group" aria-label="Stimmung">{MOODS.map((m, i) => <button type="button" aria-pressed={mood === i + 1 ? 'true' : 'false'} data-mood={i + 1} onClick={() => setMood(i + 1)}>{m}</button>)}</div>
        <input class="input" value={note} placeholder="Notiz zum Training (optional)" aria-label="Notiz zum Training" onInput={(e) => setNote((e.target as HTMLInputElement).value)} />
      </section>
      {withGoal.length > 0 && (
        <section class="stack">
          <h2>Förderziele</h2>
          <p class="soft small">Ein Tipp pro Kind reicht. Wird sofort gespeichert.</p>
          {withGoal.map((k) => <ObsRow kid={k} planId={id} />)}
        </section>
      )}
      {kids.length > 0 && (
        <details class="card flat" open={rateOpen} onToggle={(e) => setRateOpen((e.target as HTMLDetailsElement).open)}>
          <summary class="summary">Kinder kurz bewerten (optional)</summary>
          {rateOpen && <div class="stack" style={{ marginTop: '10px' }}>{kids.map((k) => (
            <div class="stack" style={{ gap: '2px' }}><b>{k.name}</b>{RATING_AREAS.map((a) => <div class="rate-row"><span>{a.short}</span><RateDots kid={k} area={a.key} /></div>)}</div>
          ))}</div>}
        </details>
      )}
      <Button variant="primary" size="l" block onClick={save} data-finish-save>Speichern</Button>
    </div>
  );
}
