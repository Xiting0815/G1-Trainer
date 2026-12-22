/* Start eines Trainings im Timer */
import { state, update } from '../../state/store';
import { navigate } from '../../router';
import { fmtDay, isSolo, planGroups, timerConflict } from '../../logic/plan';
import { enableAwake } from '../../logic/keepawake';
import { wakeAudio } from '../../logic/sound';

export function startTraining(planId: string): void {
  const plan = state.value.planned.find((p) => p.id === planId);
  if (!plan) return;
  const other = timerConflict(state.value, planId);
  if (other && !confirm(`Im Timer läuft noch das Training vom ${fmtDay(other.day, { weekday: 'short', day: '2-digit', month: '2-digit' })}. Abbrechen und dieses starten?`)) return;
  update((s) => {
    const p = s.planned.find((x) => x.id === planId)!;
    // Zu zweit: Gruppen beim Start festhalten, damit sie sich mitten im Training nicht verschieben
    if (!isSolo(p) && p.stations && !p.groupOverride) p.groupOverride = planGroups(p, s).map((g) => g.map((k) => k.id));
    if (!s.liveTimer || s.liveTimer.planId !== planId) s.liveTimer = { planId, idx: 0, running: false, endsAt: null, remaining: p.blocks[0].minutes * 60, rem: {}, startedAt: Date.now() };
  });
  wakeAudio();
  enableAwake().catch(() => {});
  navigate('#/timer');
}

/** Training beenden: Plan wird zu einer Einheit im Verlauf */
export function finishTraining(planId: string): void {
  update((s) => {
    const i = s.planned.findIndex((p) => p.id === planId);
    if (i < 0) return;
    const [p] = s.planned.splice(i, 1);
    p.date = new Date().toISOString();
    p.attendees = p.attendees || s.kids.filter((k) => k.active).map((k) => k.id);
    s.sessions.push(p);
    if (s.liveTimer?.planId === planId) s.liveTimer = null;
  });
  import('../../logic/keepawake').then((m) => m.disableAwake());
  navigate('#/planen/' + planId + '/abschluss');
}
