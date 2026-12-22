import { firstName } from '../../logic/plan';
import { hints, nextSwap, playedSec } from '../../logic/match';
import type { Kid, LiveMatch, Matchday } from '../../state/types';
import { Icon } from '../../ui/icons';
import { KidAvatar } from '../kids/KidAvatar';

const mins = (sec: number) => Math.floor(sec / 60) + '′';

export function TeamPanel({ lm, md, ti, kids, now, onGoal, onSwap, big }: {
  lm: LiveMatch; md: Matchday; ti: number; kids: Kid[]; now: number; big: boolean;
  onGoal: (ti: number, who: 'us' | 'them') => void; onSwap: (ti: number) => void;
}) {
  const t = lm.teams[ti];
  const kid = (id: string) => kids.find((k) => k.id === id);
  const sw = nextSwap(t, now);
  const play = lm.phase === 'play';
  const bench = t.order.filter((k) => !t.onField.includes(k));
  const hs = hints(lm, md, now, ti).filter((h) => h !== 'Tageslimit erreicht');
  const Person = ({ id, on }: { id: string; on: boolean }) => {
    const k = kid(id); if (!k) return null;
    return (
      <div class={'lp ' + (on ? 'on' : 'off') + (sw && (sw.out === id || sw.in === id) ? ' next' : '')} data-live-kid={id} data-on={on ? '1' : '0'}>
        <KidAvatar kid={k} size={big ? 52 : 40} />
        <span class="lp-name">{firstName(k)}</span>
        <span class="lp-min num">{mins(playedSec(t, id, now))}</span>
      </div>
    );
  };
  return (
    <section class={'team-panel' + (big ? ' big' : '')} data-team-panel={ti}>
      <div class="tp-head">
        <div class="grow"><div class="label">{md.teams[ti]?.name}</div><div class="tp-score num soft" data-score>{t.goalsUs}:{t.goalsThem}</div></div>
        <a class="icon-btn" href={`#/spiele/taktik/neu?md=${md.id}&team=${ti}`} aria-label={'Taktiktafel ' + (md.teams[ti]?.name || '')} data-taktik><Icon name="field" /></a>
        <div class="tp-field" data-field={t.field}><span class="label">Feld</span><b class="num">{t.field}</b></div>
      </div>
      <div class="tp-row" aria-label="Auf dem Feld">{t.onField.map((id) => <Person id={id} on />)}</div>
      {bench.length > 0 && <div class="tp-row bench" aria-label="Wechselbank">{bench.map((id) => <Person id={id} on={false} />)}</div>}
      <p class="tp-next" data-next-swap>{sw ? <>Nächster Wechsel: <b>{kid(sw.out) ? firstName(kid(sw.out)!) : '–'}</b> raus, <b>{kid(sw.in) ? firstName(kid(sw.in)!) : '–'}</b> rein</> : 'Keine Wechselspieler'}</p>
      {hs.length > 0 && <ul class="warn-list" data-live-hint>{hs.map((h) => <li><Icon name="alert" />{h}</li>)}</ul>}
      <div class="tp-btns">
        <button type="button" class="btn primary l" data-goal="us" disabled={!play} onClick={() => onGoal(ti, 'us')}>Tor wir</button>
        <button type="button" class="btn secondary l" data-goal="them" disabled={!play} onClick={() => onGoal(ti, 'them')}>Tor Gegner</button>
        <button type="button" class="btn secondary l" data-swap disabled={!play || !sw} onClick={() => onSwap(ti)} aria-label="Wechseln ohne Tor"><Icon name="swap" />{big && 'Wechseln'}</button>
      </div>
    </section>
  );
}
