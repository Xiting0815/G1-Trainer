import { describe, it, expect } from 'vitest';
import { remainingMs, pause, resume, advance, addMinutes, fmtClock } from '../../app/src/logic/time';
import type { LiveTimer, Plan } from '../../app/src/state/types';

const T0 = 1_800_000_000_000;
const lt = (extra: Partial<LiveTimer> = {}): LiveTimer => ({ planId: 'p', idx: 0, running: true, endsAt: T0 + 600_000, remaining: 600, rem: {}, startedAt: T0, ...extra });
const plan = { blocks: [{ minutes: 10 }, { minutes: 3 }, { minutes: 12 }] } as unknown as Plan;

describe('Timer-Zeit', () => {
  it('remainingMs nach 90 s Wanduhr = Dauer − 90 s, auch ohne Tick dazwischen', () => {
    expect(remainingMs(lt(), T0 + 90_000)).toBe(510_000);
    expect(remainingMs(lt({ running: false, endsAt: null, remaining: 300 }), T0 + 90_000)).toBe(300_000);
  });
  it('pause/resume verschiebt endsAt um die Pausendauer', () => {
    const p = pause(lt(), T0 + 60_000);
    expect(p.running).toBe(false);
    expect(p.remaining).toBe(540);
    const r = resume(p, T0 + 180_000);
    expect(r.endsAt).toBe(T0 + 600_000 + 120_000);
    expect(resume(r, T0 + 200_000)).toEqual(r);
  });
  it('advance merkt Restzeit des alten Blocks in rem und nutzt sie beim Zurückgehen', () => {
    const a = advance(lt(), plan, T0 + 100_000);
    expect(a.idx).toBe(1);
    expect(a.rem['0']).toBe(500);
    expect(a.endsAt).toBe(T0 + 100_000 + 180_000);
    const back = advance(a, plan, T0 + 110_000, 0);
    expect(back.idx).toBe(0);
    expect(back.endsAt).toBe(T0 + 110_000 + 500_000);
    expect(advance(lt({ idx: 2 }), plan, T0).idx).toBe(2);
  });
  it('addMinutes im Lauf und in der Pause', () => {
    expect(addMinutes(lt(), 1, T0).endsAt).toBe(T0 + 660_000);
    expect(addMinutes(lt({ running: false, endsAt: null, remaining: 30 }), -1, T0).remaining).toBe(-30);
  });
  it('fmtClock', () => {
    expect(fmtClock(605)).toBe('10:05');
    expect(fmtClock(-75)).toBe('+1:15');
  });
});
