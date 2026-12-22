import { useState } from 'preact/hooks';
import { TECH, techLabel } from '../../content';
import { addBlock, addDays, blockEnd, mondayOf, rechain, weeksOverview } from '../../logic/season';
import { fmtDay, todayIso } from '../../logic/plan';
import { state, update } from '../../state/store';
import type { Season as S, TechArea, Venue } from '../../state/types';
import { Button, Chip, PageHead, Segmented, Stepper } from '../../ui/components';
import { Icon } from '../../ui/icons';

const editSeason = (fn: (se: S) => void) => update((s) => fn(s.season));
const short = (d: string) => fmtDay(d, { day: '2-digit', month: '2-digit' });
const kw = (monday: string) => { const d = new Date(monday + 'T12:00'); d.setDate(d.getDate() + 3); const y = new Date(d.getFullYear(), 0, 4); return 1 + Math.round(((d.getTime() - y.getTime()) / 86400000 - 3 + ((y.getDay() + 6) % 7)) / 7); };
const VENUE: Record<Venue, string> = { halle: 'Halle', draussen: 'Draußen' };

function Timeline() {
  const s = state.value, rows = weeksOverview(s), thisWeek = mondayOf(todayIso());
  let month = '';
  return (
    <div class="season-tl" data-timeline>
      <div class="tl-legend">{TECH.map((t) => <span><i style={{ background: `var(--t-${t.key})` }} />{t.short}</span>)}<span><i class="hol" />Ferien</span></div>
      {rows.map((r) => {
        const m = fmtDay(r.week, { month: 'long', year: 'numeric' });
        const head = m !== month ? (month = m) : null;
        const md = r.matchday ? s.matchdays.find((x) => x.id === r.matchday) : null;
        return (
          <>
            {head && <div class="tl-month">{head}</div>}
            <div class={'tl-week' + (r.week === thisWeek ? ' now' : '') + (r.holiday ? ' hol' : '')} data-week={r.week}>
              <span class="tl-kw num">KW {kw(r.week)}<span class="soft"> · {short(r.week)}</span></span>
              <span class="tl-band" style={r.tech && !r.holiday ? { background: `var(--t-${r.tech})` } : undefined} />
              <span class="tl-what grow">{r.holiday ? <span class="soft">{r.holiday}</span> : r.tech ? techLabel(r.tech) : <span class="soft">kein Block</span>}
                {md && <a class="tl-md" href={'#/spiele/' + md.id}><Icon name="whistle" />Spielfest {fmtDay(md.date, { weekday: 'short' })}</a>}</span>
              <span class="tl-venue soft small">{r.venue ? VENUE[r.venue] : ''}</span>
              <span class="tl-count num small" aria-label={r.trainings + ' Trainings'}>{r.trainings ? r.trainings + '×' : ''}</span>
            </div>
          </>
        );
      })}
    </div>
  );
}

function Blocks() {
  const se = state.value.season;
  const blocks = se.blocks.slice().sort((a, b) => a.start.localeCompare(b.start));
  const ed = (id: string, fn: (b: S['blocks'][number]) => void) => editSeason((x) => { const b = x.blocks.find((y) => y.id === id); if (b) fn(b); });
  return (
    <div class="stack">
      <p class="soft small">Ein Block legt den Technik-Schwerpunkt für 3–4 Wochen fest. „Automatisch“ beim Planen nimmt ihn. Änderungen verschieben die anderen Blöcke nicht – dafür gibt es „Folgende anschließen“.</p>
      {blocks.map((b, i) => {
        const overlap = blocks[i + 1] && blockEnd(b) >= blocks[i + 1].start;
        return (
          <section class="card stack block-card" data-block={b.id} style={{ borderLeftColor: `var(--t-${b.tech})` }}>
            <div class="row between"><b>Block {i + 1}</b><span class="soft small num">{short(b.start)} – {short(blockEnd(b))}</span></div>
            <div class="chips">{TECH.map((t) => <Chip active={b.tech === t.key} data-block-tech={t.key} onClick={() => ed(b.id, (x) => { x.tech = t.key as TechArea; })}>{t.short}</Chip>)}</div>
            <div class="row between wrap">
              <div class="row"><span class="small">Wochen</span><Stepper label="Wochen" value={b.weeks} min={1} max={12} onChange={(v) => ed(b.id, (x) => { x.weeks = v; })} /></div>
              <div class="row">
                <Button variant="ghost" aria-label="Eine Woche früher" onClick={() => ed(b.id, (x) => { x.start = addDays(x.start, -7); })}>−1 Wo.</Button>
                <Button variant="ghost" aria-label="Eine Woche später" onClick={() => ed(b.id, (x) => { x.start = addDays(x.start, 7); })}>+1 Wo.</Button>
              </div>
            </div>
            {overlap && <p class="warn-text small">Überschneidet sich mit dem nächsten Block.</p>}
            <div class="row">
              {i < blocks.length - 1 && <Button variant="secondary" data-rechain onClick={() => editSeason((x) => rechain(x, x.blocks.sort((p, q) => p.start.localeCompare(q.start)).findIndex((y) => y.id === b.id)))}>Folgende anschließen</Button>}
              <span class="grow" />
              <Button variant="ghost" icon="trash" aria-label="Block löschen" onClick={() => editSeason((x) => { x.blocks = x.blocks.filter((y) => y.id !== b.id); })} />
            </div>
          </section>
        );
      })}
      <Button variant="secondary" icon="plus" onClick={() => editSeason((x) => addBlock(x))}>Block anhängen</Button>
    </div>
  );
}

function Phases() {
  const se = state.value.season;
  const ed = (i: number, fn: (p: S['phases'][number]) => void) => editSeason((x) => { const p = x.phases[i]; if (p) fn(p); });
  const date = (v: string, set: (d: string) => void) => <input class="input" type="date" value={v} onChange={(e) => { const d = (e.target as HTMLInputElement).value; if (d) set(d); }} />;
  return (
    <div class="stack">
      <p class="soft small">Bestimmt, ob ein neues Training für die Halle (60 min) oder draußen (90 min) geplant wird.</p>
      {se.phases.map((p, i) => (
        <section class="card stack" data-phase={i}>
          <Segmented label="Ort" value={p.venue} onChange={(v) => ed(i, (x) => { x.venue = v; })} options={[{ value: 'halle', label: 'Halle' }, { value: 'draussen', label: 'Draußen' }]} />
          <div class="grid2"><label class="field"><span>von</span>{date(p.from, (d) => ed(i, (x) => { x.from = d; }))}</label><label class="field"><span>bis</span>{date(p.to, (d) => ed(i, (x) => { x.to = d; }))}</label></div>
          <div class="row"><span class="grow" /><Button variant="ghost" icon="trash" aria-label="Phase löschen" onClick={() => editSeason((x) => { x.phases.splice(i, 1); })} /></div>
        </section>
      ))}
      <Button variant="secondary" icon="plus" onClick={() => editSeason((x) => { const last = x.phases.at(-1); const from = last ? addDays(last.to, 1) : x.start; x.phases.push({ from, to: addDays(from, 90), venue: last?.venue === 'halle' ? 'draussen' : 'halle' }); })}>Phase anhängen</Button>
      <h3 class="label">Ferien (Hessen)</h3>
      <div class="list">{se.holidays.map((h) => <div class="row between small"><span>{h.name}</span><span class="soft num">{short(h.from)} – {short(h.to)}</span></div>)}</div>
    </div>
  );
}

function Stats() {
  const s = state.value;
  const per = TECH.map((t) => ({ t, n: s.sessions.filter((p) => p.focus === t.key).length }));
  const withAtt = s.sessions.filter((p) => p.attendees && p.attendees.length);
  const active = s.kids.filter((k) => k.active).length;
  const rate = withAtt.length && active ? Math.round((withAtt.reduce((a, p) => a + p.attendees!.length, 0) / withAtt.length / active) * 100) : null;
  if (!s.sessions.length) return null;
  return (
    <section class="card stack" data-season-stats>
      <h2>Bisher</h2>
      <div class="facts"><span>{s.sessions.length} Trainings</span>{per.filter((x) => x.n).map(({ t, n }) => <span>{t.short}: {n}</span>)}{rate != null && <span>Anwesenheit Ø {rate} %</span>}</div>
    </section>
  );
}

export function Season() {
  const [tab, setTab] = useState<'zeit' | 'bloecke' | 'phasen'>('zeit');
  return (
    <div class="stack-l" data-season>
      <PageHead label="Planen" title="Saison" />
      <div data-season-tab><Segmented label="Ansicht" value={tab} onChange={setTab} options={[{ value: 'zeit', label: 'Zeitachse' }, { value: 'bloecke', label: 'Blöcke' }, { value: 'phasen', label: 'Halle/Draußen' }]} /></div>
      {tab === 'zeit' && <><Stats /><Timeline /></>}
      {tab === 'bloecke' && <Blocks />}
      {tab === 'phasen' && <Phases />}
    </div>
  );
}
