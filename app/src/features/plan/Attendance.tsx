import { Avatar } from '../../ui/Avatar';
import { Button } from '../../ui/components';
import { activeKids, GROUPS, planGroups, planKidIds } from '../../logic/plan';
import { kidName } from '../../ui/kidName';
import { groupsByGoal, openGoal } from '../../logic/rating';
import { update } from '../../state/store';
import type { Plan, State } from '../../state/types';

const editPlan = (id: string, fn: (p: Plan) => void) => update((s) => { const p = s.planned.find((x) => x.id === id); if (p) fn(p); });

/** Anwesenheit abhaken; ohne Erfassung gelten alle aktiven Kinder als erwartet */
export function Attendance({ plan, s }: { plan: Plan; s: State }) {
  const kids = activeKids(s).concat(s.kids.filter((k) => !k.active && plan.attendees?.includes(k.id)));
  const att = new Set(plan.attendees || []);
  const toggle = (id: string) => editPlan(plan.id, (p) => {
    const cur = new Set(p.attendees || []);
    cur.has(id) ? cur.delete(id) : cur.add(id);
    p.attendees = [...cur];
  });
  if (!kids.length) return <section class="card"><h3>Anwesenheit</h3><p class="soft small" style={{ marginTop: '6px' }}>Noch keine Kinder angelegt. Unter „Kinder“ hinzufügen.</p></section>;
  return (
    <section class="card" data-attendance>
      <div class="row between">
        <h3>Wer ist da?</h3>
        <span class="soft small num">{plan.attendees ? `${att.size} von ${kids.length}` : 'noch nicht erfasst'}</span>
      </div>
      <div class="att">
        {kids.map((k) => (
          <button type="button" class="att-kid" data-att={k.id} aria-pressed={att.has(k.id) ? 'true' : 'false'} onClick={() => toggle(k.id)}>
            <Avatar kid={k} size={44} /><span>{kidName(k)}</span>
          </button>
        ))}
      </div>
      <div class="row" style={{ marginTop: '10px' }}>
        <Button variant="secondary" icon="check" onClick={() => editPlan(plan.id, (p) => { p.attendees = activeKids(s).map((k) => k.id); })}>Alle da</Button>
        {plan.attendees && <Button variant="ghost" onClick={() => editPlan(plan.id, (p) => { p.attendees = null; })}>Zurücksetzen</Button>}
      </div>
    </section>
  );
}

/** Gruppen A/B/C mit Wechselplan; Tipp auf ein Kind schiebt es in die nächste Gruppe */
export function Groups({ plan, s }: { plan: Plan; s: State }) {
  const groups = planGroups(plan, s);
  const move = (kidId: string) => editPlan(plan.id, (p) => {
    const gs = planGroups(p, s).map((g) => g.map((k) => k.id));
    const from = gs.findIndex((g) => g.includes(kidId));
    gs[from] = gs[from].filter((x) => x !== kidId);
    gs[(from + 1) % 3].push(kidId);
    p.groupOverride = gs;
  });
  return (
    <section class="card" data-groups>
      <div class="row between"><h3>Gruppen</h3>{plan.groupOverride && <Button variant="ghost" onClick={() => editPlan(plan.id, (p) => { p.groupOverride = null; })}>Automatisch</Button>}</div>
      {groups.flat().some((k) => openGoal(k)) && <Button variant="secondary" icon="target" data-groups-goal onClick={() => editPlan(plan.id, (p) => { p.groupOverride = groupsByGoal(planKidIds(p, s), s); })}>Gruppen nach Förderziel</Button>}
      <table class="rotation">
        <thead><tr><th></th><th>Runde 1</th><th>Runde 2</th><th>Runde 3</th></tr></thead>
        <tbody>
          {GROUPS.map((G, g) => (
            <tr data-group={G.key}>
              <th><span class="grp" style={{ background: G.color }}>{G.key}</span></th>
              {[1, 2, 3].map((r) => <td class="num">Station {((g + r - 1) % 3) + 1}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
      <div class="stack" style={{ marginTop: '12px' }}>
        {GROUPS.map((G, g) => (
          <div class="row">
            <span class="grp sm" style={{ background: G.color }}>{G.key}</span>
            {groups[g].length ? groups[g].map((k) => <button type="button" class="chip" data-move={k.id} onClick={() => move(k.id)}>{kidName(k)}</button>) : <span class="soft small">–</span>}
          </div>
        ))}
      </div>
      <p class="soft small" style={{ marginTop: '8px' }}>Kind antippen = in die nächste Gruppe. {plan.attendees ? '' : 'Vorläufig, bis die Anwesenheit erfasst ist.'}</p>
    </section>
  );
}
