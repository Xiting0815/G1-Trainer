import { buildTeams, candidates, mdAttendees, syncLive, teamName, teamWarnings } from '../../logic/match';
import { state, update } from '../../state/store';
import type { Kid, Matchday, State } from '../../state/types';
import { Button, Segmented } from '../../ui/components';
import { Icon } from '../../ui/icons';
import { KidAvatar } from '../kids/KidAvatar';

const edit = (id: string, fn: (m: Matchday, s: State) => void) => update((s) => {
  const m = s.matchdays.find((x) => x.id === id); if (!m) return;
  fn(m, s);
  // Läuft dieser Spieltag gerade, übernimmt der Live-Stand die Änderung sofort (nachgemeldete Kinder, Verletzte)
  if (s.liveMatch?.matchdayId === id) syncLive(s.liveMatch, m, Date.now(), new Set(s.kids.map((k) => k.id)));
});

/** Warnungen für die aktuelle Aufstellung */
export function matchWarnings(md: Matchday, s: State): string[] {
  const placed = new Set(md.teams.flatMap((t) => t.order));
  const att = mdAttendees(md, s).map((id) => s.kids.find((k) => k.id === id)!).filter(Boolean);
  const w: string[] = [];
  att.filter((k) => !k.eligible).forEach((k) => w.push(`${k.name} ist nicht spielberechtigt`));
  const bench = att.filter((k) => k.eligible && !placed.has(k.id)).length;
  if (bench) w.push(md.teamCount === 1 ? `${bench} Kinder haben keinen Platz – zweite Mannschaft einschalten?` : `${bench} Kinder ohne Platz`);
  return w.concat(teamWarnings(md.teams));
}

function rebuild(md: Matchday, count: 1 | 2) {
  edit(md.id, (m, s) => { m.teamCount = count; m.teams = buildTeams(candidates(m, s), count).teams; });
}
/** Tippen auf ein Kind: Mannschaft 1 → Mannschaft 2 → ohne Platz → Mannschaft 1 */
function moveKid(md: Matchday, kidId: string) {
  edit(md.id, (m) => {
    while (m.teams.length < m.teamCount) m.teams.push({ name: teamName(m.teams.length, m.teamCount), order: [] });
    const from = m.teams.findIndex((t) => t.order.includes(kidId));
    m.teams.forEach((t) => { t.order = t.order.filter((x) => x !== kidId); });
    const to = from + 1;
    if (from === -1) m.teams[0].order.push(kidId);
    else if (to < m.teams.length) m.teams[to].order.push(kidId);
  });
}
function moveUp(md: Matchday, ti: number, i: number) {
  edit(md.id, (m) => { const o = m.teams[ti].order; if (i > 0) [o[i - 1], o[i]] = [o[i], o[i - 1]]; });
}

export function TeamBuilder({ md }: { md: Matchday }) {
  const s = state.value;
  const kid = (id: string) => s.kids.find((k) => k.id === id) as Kid;
  const placed = new Set(md.teams.flatMap((t) => t.order));
  const bench = mdAttendees(md, s).filter((id) => !placed.has(id)).map(kid);
  const warn = matchWarnings(md, s);
  const live = s.liveMatch?.matchdayId === md.id;
  if (!md.teams.length) md = { ...md, teams: [{ name: teamName(0, 1), order: [] }] };
  return (
    <section class="card stack" data-teams>
      <div class="row between"><h2>Mannschaften</h2>
        {!live && <div data-teamcount><Segmented label="Anzahl Mannschaften" value={md.teamCount} onChange={(v) => rebuild(md, v)} options={[{ value: 1, label: '1 Mannschaft' }, { value: 2, label: '2 Mannschaften' }]} /></div>}
      </div>
      {live && <p class="banner" data-live-lock>Spieltag läuft: Die Anzahl der Mannschaften bleibt. Kinder dazunehmen oder herausnehmen geht, die Live-Ansicht übernimmt es sofort.</p>}
      <p class="soft small">Je Mannschaft 5 Kinder: 3 spielen, 2 wechseln. Reihenfolge = Wechselreihenfolge. Tippen auf ein Kind schiebt es weiter.</p>
      {warn.length > 0 && <ul class="warn-list" data-match-warn>{warn.map((w) => <li><Icon name="alert" />{w}</li>)}</ul>}
      <div class={'teams teams-' + md.teams.length}>
        {md.teams.map((t, ti) => (
          <div class="team" data-team={ti}>
            <div class="team-head"><b>{t.name}</b><span class="soft small">{t.order.length} Kinder</span></div>
            {t.order.map((id, i) => {
              const k = kid(id); if (!k) return null;
              return (
                <div class="team-kid">
                  <button type="button" class="team-move" data-team-kid={id} onClick={() => moveKid(md, id)} aria-label={`${k.name} verschieben`}>
                    <span class="team-no">{i + 1}</span><KidAvatar kid={k} size={32} />
                    <span class="grow"><span class="db">{k.name}</span><span class="soft small">{[i < 3 ? 'beginnt' : 'wechselt ein', k.passNr ? 'Pass ' + k.passNr : '', k.eligible ? '' : 'nicht spielberechtigt'].filter(Boolean).join(' · ')}</span></span>
                  </button>
                  {i > 0 && <button type="button" class="team-up" onClick={() => moveUp(md, ti, i)} aria-label={`${k.name} nach vorn`}>↑</button>}
                </div>
              );
            })}
          </div>
        ))}
      </div>
      {bench.length > 0 && (
        <div class="stack" data-bench><span class="label">Ohne Platz</span>
          <div class="chips">{bench.map((k) => <button type="button" class="chip" data-bench-kid={k.id} onClick={() => moveKid(md, k.id)}>{k.name}{!k.eligible && ' (n. s.)'}</button>)}</div></div>
      )}
      {!live && <Button variant="ghost" icon="swap" onClick={() => rebuild(md, md.teamCount)}>Neu einteilen</Button>}
    </section>
  );
}

/** Wer kommt? Auswahl der angemeldeten Kinder */
export function MatchAttendance({ md }: { md: Matchday }) {
  const s = state.value, att = new Set(mdAttendees(md, s));
  const toggle = (id: string) => edit(md.id, (m, st) => {
    const cur = new Set(mdAttendees(m, st));
    if (cur.has(id)) { cur.delete(id); m.teams.forEach((t) => { t.order = t.order.filter((x) => x !== id); }); } else cur.add(id);
    m.attendees = [...cur];
  });
  const active = s.kids.filter((k) => k.active);
  return (
    <details class="card flat" data-md-attendance><summary class="summary">Wer kommt? ({att.size} von {active.length})</summary>
      <div class="chips" style={{ marginTop: '10px' }}>{active.map((k) => <button type="button" class="chip" aria-pressed={att.has(k.id) ? 'true' : 'false'} data-md-att={k.id} onClick={() => toggle(k.id)}>{k.name}{!k.eligible && ' (n. s.)'}</button>)}</div>
    </details>
  );
}
