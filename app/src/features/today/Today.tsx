import { Button, Card, Chip } from '../../ui/components';
import wappen from '../../assets/wappen.png';
import { Icon } from '../../ui/icons';
import { useNow } from '../../ui/hooks';
import { setupMinutes } from '../../logic/generator';
import { fmtDay, packList, planCount, relDay } from '../../logic/plan';
import { fmtClock, remainingMs } from '../../logic/time';
import { todayCards, type Card as TCard } from '../../logic/today';
import { matLabel, techLabel } from '../../content';
import { state } from '../../state/store';
import { FOCUS_OPTIONS } from '../plan/PlanNew';

function Running({ plan }: { plan: NonNullable<Extract<TCard, { kind: 'running' }>['plan']> }) {
  const lt = state.value.liveTimer!;
  const now = useNow(1000);
  const b = plan.blocks[lt.idx];
  return (
    <Card class="hero" data-card="running">
      <div class="label">Training läuft · {b?.label}</div>
      <div class="hero-num num">{fmtClock(remainingMs(lt, now) / 1000)}</div>
      <Button variant="primary" size="l" block icon="play" href="#/timer">Fortsetzen</Button>
    </Card>
  );
}

function Training({ c, second }: { c: Extract<TCard, { kind: 'training' }>; second?: boolean }) {
  const s = state.value;
  const p = c.plan;
  if (!p) {
    return (
      <Card data-card="training">
        <div class="label">Nächstes Training</div>
        <h2>{fmtDay(c.day, { weekday: 'long', day: '2-digit', month: '2-digit' })}</h2>
        <p class="soft" style={{ margin: '4px 0 14px' }} data-today-focus>{relDay(c.day)} · noch nicht geplant{c.focus ? ` · Schwerpunkt ${techLabel(c.focus)}` : ''}</p>
        {c.rehearsal && <p class="small" style={{ margin: '-6px 0 14px' }} data-today-probe><Icon name="whistle" /> Spielfest am {fmtDay(c.rehearsal.date, { weekday: 'short', day: '2-digit', month: '2-digit' })}: Generalprobe mit Funino und Wechseln üben</p>}
        <Button variant={second ? 'secondary' : 'primary'} size="l" block icon="plus" href="#/planen/neu">Training vorbereiten</Button>
      </Card>
    );
  }
  const count = planCount(p, s);
  const pack = packList(p, s);
  const focus = FOCUS_OPTIONS.find((f) => f.key === p.focus)?.label;
  return (
    <Card data-card="training">
      <div class="label">Nächstes Training · {relDay(p.day)}</div>
      <h2>{fmtDay(p.day, { weekday: 'long', day: '2-digit', month: '2-digit' })} · {p.venue === 'halle' ? 'Halle' : 'Draußen'}</h2>
      <div class="facts">
        <span><Icon name="clock" />{p.blocks.reduce((a, b) => a + b.minutes, 0)} min</span>
        {p.stations && <span><Icon name="field" />Aufbau ca. {setupMinutes(p)} min</span>}
        <span><Icon name="kinder" />{count} Kinder</span>
      </div>
      {focus && <div class="chips" style={{ marginBottom: '10px' }}><Chip active>{focus}</Chip></div>}
      <p class="soft small" style={{ marginBottom: '14px' }}>Mitnehmen: {pack.map(([m, v]) => `${v} ${matLabel(m)}`).join(' · ')}</p>
      <Button variant={second ? 'secondary' : 'primary'} size="l" block icon="right" href={'#/planen/' + p.id}>Training öffnen</Button>
    </Card>
  );
}

export function Today() {
  const s = state.value;
  const now = new Date();
  const cards = todayCards(s, now);
  return (
    <div class="stack-l">
      <header class="pagehead today-head">
        <div>
          <div class="label">{s.settings.club} · {s.settings.team}</div>
          <h1>{now.toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long' })}</h1>
        </div>
        <img class="crest" src={wappen} alt="Wappen 1. FC Hochstadt" width={52} height={52} data-crest />
      </header>
      {cards.map((c) => {
        if (c.kind === 'running') return <Running plan={c.plan} />;
        if (c.kind === 'training') return <Training c={c} second={cards[0].kind === 'running'} />;
        if (c.kind === 'matchday') {
          const m = c.matchday;
          return (
            <Card href={'#/spiele/' + m.id} data-card="matchday">
              <div class="label">Spieltag · {relDay(m.date)}</div>
              <h2>{fmtDay(m.date, { weekday: 'long', day: '2-digit', month: '2-digit' })}</h2>
              <p class="soft">{[m.place, m.meet && 'Treffpunkt ' + m.meet, m.time && 'Anstoß ' + m.time].filter(Boolean).join(' · ')}</p>
              <p class="small" style={{ marginTop: '6px' }}>{m.teams.map((t) => `${t.name}: ${t.order.length}`).join(' · ')} Kinder</p>
            </Card>
          );
        }
        if (c.key === 'unrated') return <a class="todo" href="#/kinder" data-card="todo-unrated"><Icon name="star" /><span class="grow"><b>{c.count} {c.count === 1 ? 'Kind' : 'Kinder'} noch nicht bewertet</b><span class="soft small db">Bewertung steuert Schwerpunkt und Varianten</span></span><Icon name="right" /></a>;
        return <a class="todo" href="#/mehr" data-card="todo-backup"><Icon name="download" /><span class="grow"><b>Sicherung fällig</b><span class="soft small db">{c.days == null ? 'Noch nie gesichert' : `Letzte vor ${c.days} Tagen`} – die Daten liegen nur auf diesem Gerät</span></span><Icon name="right" /></a>;
      })}
    </div>
  );
}
