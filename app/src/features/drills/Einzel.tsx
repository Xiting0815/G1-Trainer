import { useState } from 'preact/hooks';
import { DRILL_AREAS, type DrillArea } from '../../content';
import { DRILLS, drillById, drillsFor, type Drill } from '../../content/drills';
import { addEinzel, canEinzel, canSwap, EINZEL_MIN, einzelGroups, kidStage, needAreas, newEinzel, nextPicks, removeEinzel, STAGES, stageOf } from '../../logic/einzel';
import { planKidIds } from '../../logic/plan';
import { kidName } from '../../ui/kidName';
import { state, update } from '../../state/store';
import type { Kid, Plan, Stage, State } from '../../state/types';
import { Button, Chip, Empty, PageHead, Segmented } from '../../ui/components';
import { Icon } from '../../ui/icons';
import { MOTIONS } from './motions';
import { DrillThumb, DrillView } from './DrillView';

const areaName = (a: DrillArea) => DRILL_AREAS.find((x) => x.key === a)!.label;
const edit = (id: string, fn: (p: Plan, s: State) => void) => update((s) => { const p = s.planned.find((x) => x.id === id); if (p) fn(p, s); });
/** Bereich wählen: sieben Bereiche passen nur mit Umbruch aufs Handy */
export function AreaPick<A extends string>({ value, onChange, first }: { value: A; onChange: (a: A) => void; first?: { key: A; label: string } }) {
  return <div class="chips" role="group" aria-label="Bereich">{[...(first ? [first] : []), ...(DRILL_AREAS as { key: string; label: string }[] as { key: A; label: string }[])].map((a) => <Chip active={a.key === value} data-value={a.key} onClick={() => onChange(a.key)}>{a.label}</Chip>)}</div>;
}
const nextStage = (plan: Plan, kid: Kid) => edit(plan.id, (p) => { if (p.einzel) p.einzel.stage[kid.id] = ((kidStage(p.einzel, kid) % 3) + 1) as Stage; });

function KidButtons({ plan, kids }: { plan: Plan; kids: Kid[] }) {
  return <>{kids.map((k) => <button type="button" class="kh-name" data-einzel-kid={k.id} onClick={() => nextStage(plan, k)} aria-label={`${k.name}: in die nächste Stufe schieben`}>{kidName(k)}</button>)}</>;
}

/** Kleine Karte einer Übung mit Standbild */
export function DrillCard({ drill }: { drill: Drill }) {
  return (
    <a class="card card-link dr-card" href={'#/planen/uebungen/' + drill.id} data-drill-card={drill.id}>
      <DrillThumb drill={drill} />
      <span class="grow"><b>{drill.name}</b><span class="soft small db">{areaName(drill.area)} · Stufe {drill.stage}</span></span><Icon name="right" />
    </a>
  );
}

/** Einzeltraining in der Planansicht */
export function EinzelPlan({ plan, s, editable, fit = [] }: { plan: Plan; s: State; editable: boolean; fit?: Kid[] }) {
  const live = s.liveTimer?.planId === plan.id, e = plan.einzel;
  if (!e) return editable && !live && canEinzel(plan) ? <Button variant="secondary" icon="plus" data-einzel-add onClick={() => edit(plan.id, (p, st) => { addEinzel(p, st); })}>Einzeltraining dazunehmen ({EINZEL_MIN} min)</Button> : null;
  const g = einzelGroups(plan, s);
  return (
    <section class="card stack" data-einzel={e.area}>
      <div class="label">Einzeltraining · {EINZEL_MIN} min</div>
      {editable ? <AreaPick value={e.area} onChange={(a) => edit(plan.id, (p, st) => { p.einzel = newEinzel(planKidIds(p, st), st, a); })} /> : <h3>{areaName(e.area)}</h3>}
      {STAGES.map((n) => (
        <div class="ez-stage" data-einzel-stage={n}>
          <b>Stufe {n}</b>
          <div class="chips">{g[n].length ? (editable ? <KidButtons plan={plan} kids={g[n]} /> : g[n].map((k) => <Chip>{kidName(k)}</Chip>)) : <span class="soft small">keine Kinder</span>}</div>
          <div class="soft small">{e.picks[n].map((id, i) => <>{i > 0 && ' · '}<a href={'#/planen/uebungen/' + id}>{drillById(id)?.name}</a></>)}</div>
        </div>
      ))}
      {fit.length > 0 && <p class="small" data-goal-fit>Passt zum Förderziel: <b>{fit.map(kidName).join(', ')}</b></p>}
      <p class="soft small">Stufe nach Note im Bereich {areaName(e.area)}: 1–2, 3, 4–5. {editable && 'Name antippen schiebt das Kind eine Stufe weiter.'}</p>
      {editable && <div class="row">{canSwap(e.area) && <Button variant="secondary" icon="swap" data-einzel-swap onClick={() => edit(plan.id, (p) => { if (p.einzel) nextPicks(p.einzel); })}>Andere Übungen</Button>}
        {!live && <Button variant="ghost" icon="x" data-einzel-remove onClick={() => edit(plan.id, (p) => removeEinzel(p))}>Weglassen</Button>}</div>}
    </section>
  );
}

/** Einzeltraining im Timer: eine Stufe nach der anderen zeigen */
export function EinzelTimer({ plan, s }: { plan: Plan; s: State }) {
  const e = plan.einzel;
  const g = einzelGroups(plan, s);
  const [sel, setSel] = useState<Stage | null>(null);
  if (!e) return <p class="soft">Kein Einzeltraining hinterlegt.</p>;
  const used = STAGES.filter((n) => g[n].length);
  const cur = sel ?? used[0] ?? 1;
  return (
    <div class="stack" data-einzel-timer>
      <p class="t-lead">{areaName(e.area)}: jede Gruppe kurz vormachen, 30 Sekunden üben, Pause, dann die zweite Übung.</p>
      <Segmented label="Stufe" value={cur} onChange={(v) => setSel(v)} options={STAGES.map((n) => ({ value: n, label: `Stufe ${n} (${g[n].length})` }))} />
      <div class="chips" data-einzel-kids>{g[cur].length ? <KidButtons plan={plan} kids={g[cur]} /> : <span class="soft">Keine Kinder in dieser Stufe.</span>}</div>
      {e.picks[cur].map((id) => drillById(id)).filter((d): d is Drill => !!d).map((d) => (
        <section class="card stack" key={d.id}><h2>{d.name}</h2><DrillView drill={d} /><div class="t-calls"><div>„{d.call}“</div></div><p class="soft small">Leichter: {d.easier}</p></section>
      ))}
    </div>
  );
}

/** Passende Übungen im Kinderprofil */
export function KidDrills({ kid }: { kid: Kid }) {
  const [area, setArea] = useState<DrillArea>(needAreas(kid)[0] || 'ballgefuehl');
  const st = stageOf(kid, area);
  return (
    <section class="stack" data-kid-drills={area} data-stage={st}>
      <h2>Einzeltraining</h2>
      <AreaPick value={area} onChange={setArea} />
      <p class="soft small">{kid.ratings?.[area] ? `Note ${kid.ratings[area]}, also Stufe ${st}.` : `Noch keine Note, also Stufe ${st}.`}</p>
      {drillsFor(area, st).map((d) => <DrillCard drill={d} />)}
    </section>
  );
}

export function DrillList({ area }: { area: DrillArea }) {
  return <div class="ex-list">{DRILLS.filter((d) => d.area === area).map((d) => <DrillCard drill={d} />)}</div>;
}
export function DrillDetail({ id }: { id: string }) {
  const d = drillById(id);
  if (!d) return <Empty icon="alert" title="Übung nicht gefunden" />;
  return (
    <div class="stack-l">
      <PageHead label={`Einzeltraining · ${areaName(d.area)} · Stufe ${d.stage}`} title={d.name} />
      <section class="card stack" key={d.id}><DrillView drill={d} /><div class="t-calls"><div>„{d.call}“</div></div><p class="soft">Leichter: {d.easier}</p>
        <p class="soft small">{Math.abs(MOTIONS[d.id].az) > 90 ? 'Du siehst das Kind von hinten' : 'Das Kind schaut dich an'}, du kannst das Bild mit dem Finger drehen.{d.area === 'ballgefuehl' && ' Gelb am Ball: Hier berührt der Fuß den Ball. Gelb am Boden: Weg des Balls.'}</p>
        {d.link && <a class="btn secondary" href={d.link.url} target="_blank" rel="noopener noreferrer" data-drill-link><Icon name="play" />{d.link.label}</a>}</section>
      <Button variant="secondary" icon="left" onClick={() => history.back()}>Zurück</Button>
    </div>
  );
}
