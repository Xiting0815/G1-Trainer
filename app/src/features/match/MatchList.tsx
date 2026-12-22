import { past, upcoming } from '../../logic/match';
import { fmtDay, relDay, todayIso } from '../../logic/plan';
import { state } from '../../state/store';
import type { Matchday } from '../../state/types';
import { Button, Card, Empty, PageHead } from '../../ui/components';
import { Icon } from '../../ui/icons';

function Row({ md }: { md: Matchday }) {
  const n = md.teams.reduce((a, t) => a + t.order.length, 0);
  return (
    <Card href={'#/spiele/' + md.id} data-md={md.id}>
      <div class="row nowrap">
        <div class="date-tile"><b>{fmtDay(md.date, { day: '2-digit' })}</b><span>{fmtDay(md.date, { month: 'short' })}</span></div>
        <div class="grow"><b>{md.place || 'Spielfest'}</b><div class="soft small">{relDay(md.date)} · {md.time} Uhr · {md.teams.length} {md.teams.length === 1 ? 'Mannschaft' : 'Mannschaften'} · {n} Kinder</div></div>
        <Icon name="right" />
      </div>
    </Card>
  );
}

export function MatchList() {
  const s = state.value, t = todayIso();
  const up = upcoming(s, t), old = past(s, t);
  return (
    <div class="stack-l">
      <PageHead title="Spiele"><Button variant="primary" icon="plus" href="#/spiele/neu" data-new-match>Spieltag</Button></PageHead>
      {s.liveMatch && <Card href={`#/spiele/${s.liveMatch.matchdayId}/live`} data-live-card><div class="row nowrap"><span class="live-dot" /><b class="grow">Spieltag läuft – Runde {s.liveMatch.round}</b><Icon name="right" /></div></Card>}
      {!s.matchdays.length && <Empty icon="spiele" title="Noch kein Spieltag" text="Lege das nächste Spielfest an: Mannschaften, Checkliste und Nachricht an die Eltern."><Button variant="primary" icon="plus" href="#/spiele/neu">Spieltag anlegen</Button></Empty>}
      <a class="card card-link row between" href="#/spiele/taktik" data-board-link><span><b>Taktiktafel</b><span class="soft small db">Funino-Feld mit Kinderfotos, zum Zeigen auf dem Tablet</span></span><Icon name="right" /></a>
      {up.length > 0 && <section class="stack"><h3 class="label">Kommend</h3>{up.map((m) => <Row md={m} />)}</section>}
      {old.length > 0 && <details class="card flat"><summary class="summary">Vergangen ({old.length})</summary><div class="stack" style={{ marginTop: '10px' }}>{old.map((m) => <Row md={m} />)}</div></details>}
    </div>
  );
}
