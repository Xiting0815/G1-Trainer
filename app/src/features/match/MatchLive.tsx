import { useEffect, useRef, useState } from 'preact/hooks';
import { endRound, goal, hints, liveConflict, newLive, rotate, startRound } from '../../logic/match';
import { fmtClock } from '../../logic/time';
import { beep, wakeAudio } from '../../logic/sound';
import { awakeStatus, enableAwake, onAwakeChange } from '../../logic/keepawake';
import { navigate } from '../../router';
import { state, update } from '../../state/store';
import type { LiveMatch, Matchday, State } from '../../state/types';
import { Button, Empty, Sheet } from '../../ui/components';
import { useNow } from '../../ui/hooks';
import { TeamPanel } from './TeamPanel';

let undoStack: string[] = [];
const act = (fn: (lm: LiveMatch, md: Matchday, now: number, s: State) => void, undoable = false) => update((s) => {
  const lm = s.liveMatch, md = lm && s.matchdays.find((m) => m.id === lm.matchdayId);
  if (!lm || !md) return;
  if (undoable) undoStack = [JSON.stringify({ lm, log: md.log }), ...undoStack].slice(0, 10);
  fn(lm, md, Date.now(), s);
});

/** Spieltag live starten; läuft ein anderer, erst nachfragen und ihn beenden */
export function startLive(mdId: string) {
  const other = liveConflict(state.value, mdId);
  if (other) {
    if (!confirm(`Der Spieltag vom ${new Date(other.date + 'T12:00').toLocaleDateString('de-DE')} läuft noch. Beenden und diesen starten?`)) return;
    update((st) => { const o = st.matchdays.find((x) => x.id === st.liveMatch!.matchdayId); if (o) endRound(st.liveMatch!, o, Date.now()); st.liveMatch = null; });
  }
  goLive(mdId);
}

/** Spieltag live starten (oder fortsetzen) */
export function goLive(mdId: string) {
  update((s) => {
    const md = s.matchdays.find((m) => m.id === mdId);
    if (md && s.liveMatch?.matchdayId !== mdId) s.liveMatch = newLive(md, Date.now());
  });
  undoStack = [];
  navigate('#/spiele/' + mdId + '/live');
}

export function MatchLive({ id }: { id: string }) {
  const s = state.value, lm = s.liveMatch, md = s.matchdays.find((m) => m.id === id);
  const live = !!lm && lm.matchdayId === id;
  const now = useNow(500, live);
  const [rpsOpen, setRpsOpen] = useState(false);
  const [stopOpen, setStopOpen] = useState(false);
  const [rps, setRps] = useState<('won' | 'lost' | null)[]>([]);
  const [awake, setAwake] = useState(awakeStatus());
  const beeped = useRef<string>('');
  useEffect(() => onAwakeChange(setAwake), []);
  const left = live && lm!.endsAt ? (lm!.endsAt - now) / 1000 : 0;
  useEffect(() => {
    if (!live || !lm!.endsAt || !s.settings.sound) return;
    const key = lm!.round + lm!.phase;
    if (left <= 0 && beeped.current !== key) { beeped.current = key; beep(); }
  });

  if (!md) return <Empty icon="alert" title="Spieltag nicht gefunden"><Button href="#/spiele">Zu den Spielen</Button></Empty>;
  if (!live) return <Empty icon="spiele" title="Spieltag läuft nicht"><Button variant="primary" onClick={() => startLive(id)}>Live starten</Button></Empty>;
  const L = lm!;
  const big = L.teams.length === 1;
  const zeroTeams = L.teams.map((t, i) => (t.goalsUs === 0 && t.goalsThem === 0 ? i : -1)).filter((i) => i >= 0);
  const finishRound = () => {
    if (zeroTeams.length) { setRps(L.teams.map(() => null)); setRpsOpen(true); return; }
    act((lm2, md2, n) => endRound(lm2, md2, n), true);
  };
  const confirmRps = () => { setRpsOpen(false); act((lm2, md2, n) => endRound(lm2, md2, n, rps), true); };
  const undo = () => {
    const last = undoStack[0]; if (!last) return; undoStack = undoStack.slice(1);
    const { lm: plm, log } = JSON.parse(last);
    update((st) => { st.liveMatch = plm; const m = st.matchdays.find((x) => x.id === id); if (m) m.log = log; });
  };
  const finish = () => {
    // Eine laufende Runde wird vor dem Beenden gewertet (bei 0:0 ohne Feldwechsel-Folgen, da kein Spiel mehr kommt)
    update((st) => { const m = st.matchdays.find((x) => x.id === id); if (st.liveMatch && m) endRound(st.liveMatch, m, Date.now()); st.liveMatch = null; });
    undoStack = []; setStopOpen(false); navigate('#/spiele/' + id + '/auswertung');
  };
  const dayHint = hints(L, md, now).includes('Tageslimit erreicht');
  const phaseLabel = L.phase === 'play' ? 'läuft' : L.phase === 'pause' ? 'Pause' : L.phase === 'idle' ? 'bereit' : 'fertig';

  return (
    <div class={'live ' + L.phase} data-live onPointerDownCapture={() => { wakeAudio(); if (!awakeStatus()) enableAwake().catch(() => {}); }}>
      <div class="t-top">
        <Button variant="ghost" icon="x" aria-label="Live-Ansicht schließen" onClick={() => navigate('#/spiele/' + id)} />
        <span class="soft small num" data-round>Runde {Math.min(L.round, md.maxRounds)} von {md.maxRounds} · {phaseLabel}</span>
        <button type="button" class={'t-awake ' + (awake ? 'on' : '')} onClick={() => enableAwake()}>{awake ? 'Display bleibt an' : 'Display an?'}</button>
      </div>
      <div class="live-clock-row">
        <div class={'live-clock num' + (left < 0 ? ' over' : '')} data-live-clock>{L.phase === 'play' || L.phase === 'pause' ? fmtClock(left) : L.phase === 'done' ? 'Ende' : fmtClock(md.playMin * 60)}</div>
        <div class="live-main">
          {L.phase === 'play' && <Button variant={left <= 0 ? 'primary' : 'secondary'} size="l" block data-end-round onClick={finishRound}>Runde beenden</Button>}
          {(L.phase === 'idle' || L.phase === 'pause') && <Button variant="primary" size="l" block icon="play" data-start-round onClick={() => act((lm2, md2, n) => startRound(lm2, md2, n), true)}>Runde {L.round} starten</Button>}
          {L.phase === 'done' && <Button variant="primary" size="l" block data-finish-match onClick={finish}>Zur Auswertung</Button>}
        </div>
      </div>
      {dayHint && <p class="banner" data-day-limit>Tageslimit erreicht – {md.maxRounds} Runden gespielt.</p>}
      <div class={'live-teams n' + L.teams.length}>
        {L.teams.map((_, ti) => <TeamPanel lm={L} md={md} ti={ti} kids={s.kids} now={now} big={big}
          onGoal={(t, who) => act((lm2, _m, n) => goal(lm2, t, who, n), true)} onSwap={(t) => act((lm2, _m, n) => rotate(lm2, t, n), true)} />)}
      </div>
      <div class="row">
        <Button variant="ghost" icon="undo" data-undo disabled={!undoStack.length} onClick={undo}>Rückgängig</Button>
        <span class="grow" />
        {L.phase !== 'done' && <Button variant="ghost" data-stop-match onClick={() => setStopOpen(true)}>Spieltag beenden</Button>}
      </div>
      <Sheet open={stopOpen} onClose={() => setStopOpen(false)} title="Spieltag beenden?">
        <div class="stack" data-stop-sheet>
          <p>{L.phase === 'play' ? `Runde ${L.round} läuft noch. Sie wird mit dem aktuellen Stand gewertet, die Spielzeit bleibt erhalten.` : `${L.round - 1} von ${md.maxRounds} Runden gespielt. Über „Live starten“ geht es später weiter.`}</p>
          <Button variant="primary" block data-stop-ok onClick={finish}>Beenden und auswerten</Button>
          <Button variant="ghost" block onClick={() => setStopOpen(false)}>Weiterspielen</Button>
        </div>
      </Sheet>
      <Sheet open={rpsOpen} onClose={() => setRpsOpen(false)} title="0:0 – Schere, Stein, Papier">
        <div class="stack">
          {zeroTeams.map((ti) => (
            <div class="stack" data-rps={ti}>
              <b>{md.teams[ti]?.name}: gewonnen?</b>
              <div class="row">
                {(['won', 'lost'] as const).map((v) => <button type="button" class={'btn ' + (rps[ti] === v ? 'primary' : 'secondary')} data-value={v} aria-pressed={rps[ti] === v ? 'true' : 'false'}
                  onClick={() => setRps(rps.map((x, i) => (i === ti ? v : x)))}>{v === 'won' ? 'Gewonnen' : 'Verloren'}</button>)}
              </div>
            </div>
          ))}
          <Button variant="primary" block data-rps-ok disabled={zeroTeams.some((ti) => !rps[ti])} onClick={confirmRps}>Runde beenden</Button>
        </div>
      </Sheet>
    </div>
  );
}
