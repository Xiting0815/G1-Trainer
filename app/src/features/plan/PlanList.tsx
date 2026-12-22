import { seasonFocus } from '../../logic/season';
import { techLabel } from '../../content';
import { Button, Empty, PageHead } from '../../ui/components';
import { Icon } from '../../ui/icons';
import { setupMinutes } from '../../logic/generator';
import { fmtDay, planCount, relDay, todayIso } from '../../logic/plan';
import { state } from '../../state/store';
import { FOCUS_OPTIONS } from './PlanNew';
import type { Plan } from '../../state/types';

function PlanRow({ p, past }: { p: Plan; past?: boolean }) {
  const s = state.value;
  const focus = FOCUS_OPTIONS.find((f) => f.key === p.focus)?.label;
  return (
    <a class="li" href={'#/planen/' + p.id} data-plan={p.id}>
      <div class="date-tile"><b class="num">{p.day.slice(8, 10)}</b><span>{fmtDay(p.day, { month: 'short' })}</span></div>
      <div class="grow">
        <b>{fmtDay(p.day, { weekday: 'long' })} · {p.venue === 'halle' ? 'Halle' : 'Draußen'}</b>
        <div class="soft small">{past ? `${planCount(p, s)} Kinder` : relDay(p.day)}{focus ? ' · ' + focus : ''}{!past && p.stations ? ` · Aufbau ca. ${setupMinutes(p)} min` : ''}</div>
      </div>
      <Icon name="right" />
    </a>
  );
}

export function PlanList() {
  const s = state.value;
  const today = todayIso();
  const sf = seasonFocus(s.season, today);
  const upcoming = s.planned.slice().sort((a, b) => a.day.localeCompare(b.day));
  const past = s.sessions.slice().sort((a, b) => (b.date || b.day).localeCompare(a.date || a.day)).slice(0, 12);
  return (
    <div class="stack-l">
      <PageHead label="Planen" title="Trainings">
        <Button variant="primary" icon="plus" href="#/planen/neu">Neu</Button>
      </PageHead>
      {upcoming.length ? (
        <section><h2 class="section-title">Geplant</h2><div class="list">{upcoming.map((p) => <PlanRow p={p} past={p.day < today && false} />)}</div></section>
      ) : (
        <Empty icon="calendar" title="Kein Training geplant" text="Lege das nächste Training an – Übungen, Aufbau und Mitnehmliste kommen automatisch.">
          <Button variant="primary" icon="plus" href="#/planen/neu">Training planen</Button>
        </Empty>
      )}
      <a class="card card-link row between" href="#/planen/saison" data-season-link><span><b>Saison</b><span class="soft small db">{sf ? `Diese Woche: ${techLabel(sf)}` : 'Technik-Blöcke, Halle/Draußen, Ferien'}</span></span><Icon name="right" /></a>
      <a class="card card-link row between" href="#/planen/uebungen"><span><b>Übungen</b><span class="soft small db">Alle Übungen mit Skizze, nach Technik filtern</span></span><Icon name="right" /></a>
      {past.length > 0 && <section><h2 class="section-title">Zuletzt</h2><div class="list">{past.map((p) => <PlanRow p={p} past />)}</div></section>}
    </div>
  );
}
