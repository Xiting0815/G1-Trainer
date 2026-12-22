/* Start eines Trainings im Timer (Logik in Task 7 vervollständigt) */
import { state, update } from '../../state/store';
import { navigate } from '../../router';

export function startTraining(planId: string): void {
  const plan = state.value.planned.find((p) => p.id === planId);
  if (!plan) return;
  const lt = state.value.liveTimer;
  if (!lt || lt.planId !== planId) {
    update((s) => { s.liveTimer = { planId, idx: 0, running: false, endsAt: null, remaining: plan.blocks[0].minutes * 60000, rem: {}, startedAt: Date.now() }; });
  }
  navigate('#/timer');
}
