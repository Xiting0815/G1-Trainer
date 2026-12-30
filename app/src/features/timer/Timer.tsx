import { useEffect, useRef, useState } from 'preact/hooks';
import { byId, type Exercise } from '../../content';
import { CHANT_START, CHANT_END, RITUALS, type RitualKey } from '../../content/rituals';
import { Button, Empty, Sheet } from '../../ui/components';
import { Icon } from '../../ui/icons';
import { useNow } from '../../ui/hooks';
import { swapFunino, swapStation } from '../../logic/generator';
import { GROUPS, isSolo, planGroups, stationOf } from '../../logic/plan';
import { kidName } from '../../ui/kidName';
import { addMinutes, advance, fmtClock, pause, remainingMs, resume } from '../../logic/time';
import { beep, wakeAudio } from '../../logic/sound';
import { awakeStatus, enableAwake, onAwakeChange } from '../../logic/keepawake';
import { state, update, uid } from '../../state/store';
import { navigate } from '../../router';
import { Attendance } from '../plan/Attendance';
import { finishTraining } from './start';
import { EinzelTimer } from '../drills/Einzel';
import { AblaufKlappe } from '../pitch/Ablauf';
import { KidHints } from './KidHints';
import type { Block, LiveTimer, Plan, State } from '../../state/types';

const setLt = (fn: (lt: LiveTimer, now: number) => LiveTimer) => update((s) => { if (s.liveTimer) s.liveTimer = fn(s.liveTimer, Date.now()); });

function blockExercise(p: Plan, b: Block): Exercise | undefined {
  if (b.exerciseId) return byId(b.exerciseId);
  if (b.type === 'single') return byId(p.stations?.[0]);
  if (b.type === 'funino-learn') return byId(p.funinoLearn);
  if (b.type === 'funino-play' || b.type === 'final') return byId(p.funinoPlay);
  return undefined;
}
const chantLines = (t: string) => t.split('\n').map((l) => <div>{l}</div>);

function BlockBody({ p, b, s }: { p: Plan; b: Block; s: State }) {
  const solo = isSolo(p);
  const [openEx, setOpenEx] = useState(''); // höchstens eine Animation offen
  const klappe = (ex: Exercise) => <AblaufKlappe ex={ex} open={openEx === ex.id} onToggle={() => setOpenEx(openEx === ex.id ? '' : ex.id)} />;
  if (b.type === 'ritual' || b.type === 'pause') {
    const r = RITUALS[(b.key || 'trinken') as RitualKey];
    return (
      <div class="stack">
        {b.key === 'aufbau' && <p class="t-lead">Die Kinder spielen frei mit Ball – {solo ? 'du baust die Station und das Funino-Feld auf.' : 'ihr baut die 3 Stationen auf.'}</p>}
        {b.key !== 'aufbau' && r && <p class="t-lead">{r.text}</p>}
        {b.key === 'begruessung' && <div class="chant big">{chantLines(s.settings.chantStart || CHANT_START)}</div>}
        {b.key === 'verabschiedung' && <div class="chant big">{chantLines(s.settings.chantEnd || CHANT_END)}</div>}
        {r && <ul class="t-tips">{r.tips.map((t) => <li>{t}</li>)}</ul>}
      </div>
    );
  }
  if (b.type === 'einzel') return <EinzelTimer plan={p} s={s} />;
  if (b.type === 'station' && p.stations) {
    const groups = planGroups(p, s);
    return (
      <div class="stack">
        {GROUPS.map((G, g) => {
          const st = stationOf(g, b.round || 1);
          const ex = byId(p.stations![st]);
          return (
            <div class="t-station">
              <span class="grp" style={{ background: G.color }}>{G.key}</span>
              <div class="grow"><b>Station {st + 1}: {ex?.name || '–'}</b><div class="soft small">{groups[g].map(kidName).join(', ') || 'keine Kinder'}</div>
                {ex && <KidHints plan={p} exercise={ex} kidIds={groups[g].map((k) => k.id)} />}
                {ex && klappe(ex)}</div>
            </div>
          );
        })}
      </div>
    );
  }
  const ex = blockExercise(p, b);
  if (!ex) return <p class="soft">Keine Übung hinterlegt.</p>;
  const calls = ex.calls?.length ? ex.calls : ex.tips.slice(0, 3);
  return (
    <div class="stack">
      <a class="ex-title" href={'#/planen/uebungen/' + ex.id}><h2>{ex.name}</h2><Icon name="right" /></a>
      <div class="t-calls" data-calls>{calls.map((c) => <div>„{c.replace(/^[„"]|[“"]$/g, '')}“</div>)}</div>
      <KidHints plan={p} exercise={ex} />
      {klappe(ex)}
      <details class="card flat"><summary class="summary">Ablauf</summary><ol class="t-steps">{ex.steps.map((x) => <li>{x}</li>)}</ol></details>
    </div>
  );
}

export function Timer() {
  const s = state.value;
  const lt = s.liveTimer;
  const p = lt ? s.planned.find((x) => x.id === lt.planId) : undefined;
  const now = useNow(250, !!lt);
  const [attOpen, setAttOpen] = useState(false);
  const [newKid, setNewKid] = useState('');
  const [awake, setAwake] = useState(awakeStatus());
  const flags = useRef({ idx: -1, warned: false, beeped: false, over: 0 });
  useEffect(() => onAwakeChange(setAwake), []);

  const remSec = lt ? remainingMs(lt, now) / 1000 : 0;
  // Töne: Vorwarnung bei 1 min, Ende, jede weitere Minute Überzeit
  useEffect(() => {
    if (!lt) return;
    const f = flags.current;
    if (f.idx !== lt.idx) { flags.current = { idx: lt.idx, warned: remSec <= 60, beeped: remSec <= 0, over: remSec < 0 ? Math.floor(-remSec / 60) : 0 }; return; }
    if (remSec > 60) f.warned = false;
    if (remSec > 0) f.beeped = false;
    if (!lt.running || !s.settings.sound) return;
    if (remSec <= 60 && remSec > 0 && !f.warned) { f.warned = true; beep(true); }
    if (remSec <= 0 && !f.beeped) { f.beeped = true; f.over = 0; beep(); }
    if (remSec < 0 && Math.floor(-remSec / 60) > f.over) { f.over = Math.floor(-remSec / 60); beep(true); }
  });

  if (!lt || !p) {
    return <div class="stack-l"><Empty icon="clock" title="Kein Training läuft" text="Starte ein Training unter „Planen“."><Button href="#/planen">Zu Planen</Button></Empty></div>;
  }
  const b = p.blocks[Math.min(lt.idx, p.blocks.length - 1)];
  const next = p.blocks[lt.idx + 1];
  const later = p.blocks.slice(lt.idx + 1).reduce((a, x) => a + x.minutes, 0);
  const ex = blockExercise(p, b);
  const canSwap = ex && (b.type === 'single' || b.type === 'funino-learn' || b.type === 'funino-play' || b.type === 'final');
  const wake = () => { wakeAudio(); if (!awakeStatus()) enableAwake().catch(() => {}); };
  const goNext = () => { if (next) setLt((x, n) => advance(x, p, n)); else if (confirm('Training jetzt abschließen?')) finishTraining(p.id); };
  const swap = () => update((st) => {
    const pl = st.planned.find((x) => x.id === p.id)!;
    if (b.type === 'single') swapStation(pl, 0, st); else swapFunino(pl, b.type === 'funino-learn' ? 'learn' : 'play', st);
  });
  const addKid = () => {
    const name = newKid.trim(); if (!name) return;
    update((st) => {
      const id = uid();
      st.kids.push({ id, name: name.slice(0, 80), birthdate: '', year: null, ratings: null, note: '', active: true, eligible: true, history: [], notes: [], goal: null, goalObs: [], createdAt: new Date().toISOString() });
      const pl = st.planned.find((x) => x.id === p.id)!;
      pl.attendees = [...(pl.attendees || st.kids.filter((k) => k.active && k.id !== id).map((k) => k.id)), id];
    });
    setNewKid('');
  };
  const cls = remSec < 0 ? 'over' : remSec < 60 ? 'low' : '';

  return (
    <div class={'timer ' + cls + (lt.running ? '' : ' paused')} data-timer onPointerDownCapture={wake}>
      <div class="t-top">
        <Button variant="ghost" icon="x" aria-label="Timer schließen" data-close-timer onClick={() => navigate('#/planen/' + p.id)} />
        <span class="soft small num">Block {lt.idx + 1}/{p.blocks.length} · noch {Math.max(0, Math.round(Math.max(0, remSec) / 60 + later))}′</span>
        <button type="button" class={'t-awake ' + (awake ? 'on' : '')} onClick={() => enableAwake()}>{awake ? 'Display bleibt an' : 'Display an?'}</button>
      </div>

      <div class="t-head">
        <div class="label">{b.minutes} min</div>
        <h1 data-block-title>{b.label}</h1>
      </div>
      <div class="t-clock num" data-clock>{fmtClock(remSec)}</div>

      <div class="t-ctrl">
        <Button variant="secondary" size="l" aria-label="Eine Minute weniger" onClick={() => setLt((x, n) => addMinutes(x, -1, n))}>−1′</Button>
        <button type="button" class="t-play" data-play aria-label={lt.running ? 'Pause' : 'Start'} onClick={() => setLt((x, n) => (x.running ? pause(x, n) : resume(x, n)))}><Icon name={lt.running ? 'pause' : 'play'} /></button>
        <Button variant="secondary" size="l" aria-label="Eine Minute mehr" onClick={() => setLt((x, n) => addMinutes(x, 1, n))}>+1′</Button>
      </div>
      <div class="t-nav">
        <Button variant="secondary" size="l" icon="left" aria-label="Vorheriger Block" disabled={lt.idx === 0} onClick={() => setLt((x, n) => advance(x, p, n, x.idx - 1))} />
        <Button variant={remSec < 0 ? 'primary' : 'secondary'} size="l" block data-next onClick={goNext}>
          {next ? <span class="t-next"><span class="soft small">Als Nächstes</span><b>{next.label}</b></span> : 'Training abschließen'}
          {next && <Icon name="right" />}
        </Button>
      </div>

      <div class="t-body">
        <BlockBody p={p} b={b} s={s} />
        <div class="row" style={{ marginTop: '16px' }}>
          <Button variant="secondary" icon="kinder" data-open-att onClick={() => setAttOpen(true)}>Wer ist da?</Button>
          {canSwap && <Button variant="secondary" icon="swap" data-timer-swap onClick={swap}>Übung tauschen</Button>}
        </div>
      </div>

      <Sheet open={attOpen} onClose={() => setAttOpen(false)} title="Wer ist da?">
        <Attendance plan={p} s={s} />
        <div class="row" style={{ marginTop: '12px' }}>
          <input class="input grow" placeholder="Neues Kind: Name" value={newKid} onInput={(e) => setNewKid((e.target as HTMLInputElement).value)} onKeyDown={(e) => e.key === 'Enter' && addKid()} />
          <Button variant="secondary" icon="plus" onClick={addKid} disabled={!newKid.trim()}>Dazu</Button>
        </div>
      </Sheet>
    </div>
  );
}

/** Kleine Uhr in der Navigation, solange ein Timer läuft */
export function NavTimer() {
  const lt = state.value.liveTimer;
  const now = useNow(1000, !!lt);
  if (!lt || !state.value.planned.some((p) => p.id === lt.planId)) return null;
  const r = remainingMs(lt, now) / 1000;
  return <a href="#/timer" class={'navtimer num ' + (r < 0 ? 'over' : '')} data-navtimer>{lt.running ? '' : 'Ⅱ '}{fmtClock(r)}</a>;
}
