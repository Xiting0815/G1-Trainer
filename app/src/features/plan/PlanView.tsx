import { byId, goalLabel, techLabel, matLabel, type Exercise } from '../../content';
import { CHANT_START, CHANT_END } from '../../content/rituals';
import { Button, Card, Chip, Empty, PageHead } from '../../ui/components';
import { Icon } from '../../ui/icons';
import { setupMinutes, swapStation, swapFunino } from '../../logic/generator';
import { fmtDay, isSolo, planCount, planMinutes, relDay, setupItems } from '../../logic/plan';
import { kidName } from '../../ui/kidName';
import { openGoal, planGoals } from '../../logic/rating';
import { state, update } from '../../state/store';
import { navigate } from '../../router';
import { startTraining } from '../timer/start';
import { Attendance, Groups } from './Attendance';
import { PackList } from './MaterialList';
import { EinzelPlan } from '../drills/Einzel';
import { FOCUS_OPTIONS } from './PlanNew';
import type { Kid, Plan, State } from '../../state/types';

const editPlan = (id: string, fn: (p: Plan, s: State) => void) => update((s) => { const p = s.planned.find((x) => x.id === id); if (p) fn(p, s); });

function ExerciseRow({ ex, role, fit, onSwap, swapAttr }: { ex: Exercise | undefined; role: string; fit?: Kid[]; onSwap?: () => void; swapAttr?: Record<string, string> }) {
  if (!ex) return <Card flat><div class="label">{role}</div><p class="soft">Keine passende Übung mit dem vorhandenen Material.</p>{onSwap && <Button variant="secondary" icon="swap" onClick={onSwap} {...swapAttr}>Neu suchen</Button>}</Card>;
  return (
    <Card data-ex-id={ex.id}>
      <div class="label">{role}</div>
      <a class="ex-title" href={'#/planen/uebungen/' + ex.id}><h3>{ex.name}</h3><Icon name="right" /></a>
      <div class="chips" style={{ margin: '8px 0' }}>
        {ex.tech.map((t) => <Chip>{techLabel(t)}</Chip>)}
        <Chip>Aufbau {ex.setupMin} min</Chip>
        {ex.material.map((m) => <Chip>{matLabel(m)}</Chip>)}
      </div>
      <p class="soft small">{(ex as any).short || ex.setup}</p>
      {fit && fit.length > 0 && <p class="small" style={{ marginTop: '8px' }} data-goal-fit>Passt zum Förderziel: <b>{fit.map(kidName).join(', ')}</b></p>}
      {onSwap && <div class="row" style={{ marginTop: '10px' }}><Button variant="secondary" icon="swap" onClick={onSwap} {...swapAttr}>Tauschen</Button></div>}
    </Card>
  );
}

function Chant({ text }: { text: string }) {
  return <div class="chant">{text.split('\n').map((l) => <div>{l}</div>)}</div>;
}

export function PlanView({ id }: { id: string }) {
  const s = state.value;
  const plan = s.planned.find((p) => p.id === id);
  const done = !plan && s.sessions.find((p) => p.id === id);
  const p = plan || done;
  if (!p) return <><PageHead label="Planen" title="Training" /><Empty icon="alert" title="Training nicht gefunden"><Button href="#/planen">Zur Übersicht</Button></Empty></>;
  const solo = isSolo(p);
  const count = planCount(p, s);
  const setup = setupMinutes(p);
  const focusLabel = FOCUS_OPTIONS.find((f) => f.key === p.focus)?.label;
  const editable = !!plan;
  const items = setupItems(p);
  const sd = p.setupDone || {};
  const goals = editable ? planGoals(p, s) : null; // nur beim Planen: im Archiv wären es die heutigen Ziele
  const row = (exId: string | null) => ({ ex: byId(exId), fit: exId ? goals?.byExercise.get(exId) : undefined });
  let t = 0;
  const lines = p.blocks.map((b) => { const from = t; t += b.minutes; return { b, from }; });
  const del = () => { if (confirm('Training löschen?')) { update((st) => { st.planned = st.planned.filter((x) => x.id !== id); if (st.liveTimer?.planId === id) st.liveTimer = null; }); navigate('#/planen'); } };

  return (
    <div class="stack-l" data-plan-view>
      <PageHead label={`${fmtDay(p.day, { weekday: 'long', day: '2-digit', month: '2-digit' })} · ${relDay(p.day)}`} title={p.venue === 'halle' ? 'Halle' : 'Draußen'}>
        {editable && <Button variant="ghost" icon="trash" aria-label="Training löschen" onClick={del} />}
      </PageHead>
      {p.legacy && <div class="banner"><Icon name="info" /><span>Aus der alten App übernommen. Ablauf und Übungen bleiben wie geplant.</span></div>}

      <div class="stats">
        <div><b class="num">{planMinutes(p)}<small>min</small></b><span>Gesamt</span></div>
        <div data-setup-min={String(setup)}><b class="num">{setup}<small>min</small></b><span>Aufbau ca.</span></div>
        <div><b class="num">{count}</b><span>Kinder</span></div>
      </div>
      <div class="row">
        <Chip>{solo ? 'Allein' : 'Zu zweit'}</Chip>
        {focusLabel && <Chip active>{focusLabel}</Chip>}
        {p.funinoStep && <Chip>Funino Schritt {p.funinoStep}/4</Chip>}
      </div>
      {editable && <Button variant="primary" size="l" block icon="play" data-start onClick={() => startTraining(id)}>{s.liveTimer?.planId === id ? 'Training fortsetzen' : 'Training starten'}</Button>}

      <PackList plan={p} s={s} count={count} />

      <section class="card">
        <h3>Ablauf</h3>
        <ol class="blocks">
          {lines.map(({ b, from }) => <li data-block={b.type}><span class="num soft">{from}′</span><span class="grow">{b.label}</span><span class="num">{b.minutes} min</span></li>)}
        </ol>
      </section>

      <EinzelPlan plan={p} s={s} editable={editable} fit={goals?.einzel} />

      {p.stations ? (solo ? (
        <div class="stack">
          <ExerciseRow {...row(p.stations[0])} role="Station · alle zusammen" onSwap={editable ? () => editPlan(id, (x, st) => swapStation(x, 0, st)) : undefined} swapAttr={{ 'data-swap-station': '0' }} />
          <ExerciseRow {...row(p.funinoLearn)} role={`Funino lernen · Schritt ${p.funinoStep || 1} von 4`} onSwap={editable ? () => editPlan(id, (x, st) => swapFunino(x, 'learn', st)) : undefined} swapAttr={{ 'data-swap-funino': 'learn' }} />
          <ExerciseRow {...row(p.funinoPlay)} role="Funino spielen" onSwap={editable ? () => editPlan(id, (x, st) => swapFunino(x, 'play', st)) : undefined} swapAttr={{ 'data-swap-funino': 'play' }} />
        </div>
      ) : (
        <div class="stack">
          {p.stations.map((sid, i) => <ExerciseRow {...row(sid)} role={i === 2 ? 'Station 3 · Funino lernen' : `Station ${i + 1}`} onSwap={editable ? () => editPlan(id, (x, st) => swapStation(x, i, st)) : undefined} swapAttr={{ 'data-swap-station': String(i) }} />)}
          <ExerciseRow {...row(p.funinoPlay)} role="Abschlussspiel auf dem Feld von Station 3" onSwap={editable ? () => editPlan(id, (x, st) => swapFunino(x, 'play', st)) : undefined} swapAttr={{ 'data-swap-funino': 'play' }} />
        </div>
      )) : (
        <div class="stack">{p.blocks.filter((b) => b.exerciseId).map((b) => <ExerciseRow {...row(b.exerciseId)} role={b.label} />)}</div>
      )}

      {goals && goals.missing.length > 0 && <Card flat data-goal-missing><p class="small">Ohne passende Übung: {goals.missing.map((k) => `${kidName(k)} (${goalLabel(openGoal(k)!.area)})`).join(', ')}</p></Card>}

      {editable && <Attendance plan={p} s={s} />}
      {editable && !solo && p.stations && <Groups plan={p} s={s} />}

      {editable && (
        <section class="card" data-setup>
          <div class="row between"><h3>Aufbau-Checkliste</h3><span class="soft small num">{items.filter((i) => sd[i.key]).length}/{items.length}</span></div>
          <div class="list">
            {items.map((it) => (
              <label class="li check">
                <input type="checkbox" checked={!!sd[it.key]} onChange={(e) => editPlan(id, (x) => { x.setupDone = { ...x.setupDone, [it.key]: (e.target as HTMLInputElement).checked }; })} />
                <span><b>{it.title}</b>{it.sub && <span class="soft small db">{it.sub}</span>}{it.note && <span class="soft small db">{it.note}</span>}</span>
              </label>
            ))}
          </div>
        </section>
      )}

      <details class="card"><summary class="summary">Rufe</summary>
        <div class="stack" style={{ marginTop: '10px' }}>
          <div><div class="label">Begrüßung</div><Chant text={s.settings.chantStart || CHANT_START} /></div>
          <div><div class="label">Abschluss</div><Chant text={s.settings.chantEnd || CHANT_END} /></div>
        </div>
      </details>
    </div>
  );
}
