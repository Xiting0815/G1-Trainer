import { useState } from 'preact/hooks';
import { CHECKLIST, endRound } from '../../logic/match';
import { downloadIcs } from '../../logic/ics';
import { fmtDay, relDay } from '../../logic/plan';
import { matchdayText, shareText } from '../../logic/share';
import { state, update } from '../../state/store';
import { Button, Empty, PageHead } from '../../ui/components';
import { MatchAttendance, TeamBuilder } from './TeamBuilder';
import { goLive } from './MatchLive';

export function MatchView({ id }: { id: string }) {
  const s = state.value;
  const md = s.matchdays.find((m) => m.id === id);
  const [msg, setMsg] = useState('');
  if (!md) return <><PageHead title="Spieltag" /><Empty icon="alert" title="Spieltag nicht gefunden"><Button href="#/spiele">Zu den Spielen</Button></Empty></>;
  const text = matchdayText(md, s);
  const done = CHECKLIST.filter((c) => md.check[c.key]).length;
  return (
    <div class="stack-l" data-match={md.id}>
      <PageHead label={`${fmtDay(md.date, { weekday: 'short', day: '2-digit', month: '2-digit' })} · ${relDay(md.date)}`} title={md.place || 'Spielfest'}>
        <Button variant="secondary" icon="pen" href={`#/spiele/${md.id}/bearbeiten`} aria-label="Bearbeiten" />
      </PageHead>
      <div class="row">
        <Button variant="primary" size="l" icon="play" data-go-live disabled={!md.teams.some((t) => t.order.length)} onClick={() => {
          if (s.liveMatch && s.liveMatch.matchdayId !== md.id && !confirm('Ein anderer Spieltag läuft noch. Beenden und diesen starten?')) return;
          if (s.liveMatch && s.liveMatch.matchdayId !== md.id) update((st) => { const o = st.matchdays.find((x) => x.id === st.liveMatch!.matchdayId); if (o) endRound(st.liveMatch!, o, Date.now()); st.liveMatch = null; });
          goLive(md.id);
        }}>{s.liveMatch?.matchdayId === md.id ? 'Live fortsetzen' : 'Live starten'}</Button>
        {md.log.length > 0 && <Button variant="secondary" href={`#/spiele/${md.id}/auswertung`} data-summary-link>Auswertung</Button>}
      </div>
      <div class="facts"><span>Beginn {md.time} Uhr</span>{md.meet && <span>Treffpunkt {md.meet}</span>}{md.organizer && <span>{md.organizer}</span>}<span>{md.playMin}′ Spiel · {md.pauseMin}′ Pause · bis {md.maxRounds} Runden</span></div>
      <MatchAttendance md={md} />
      <TeamBuilder md={md} />
      <section class="card stack" data-checklist>
        <div class="row between"><h2>Checkliste</h2><span class="soft small">{done} von {CHECKLIST.length}</span></div>
        {CHECKLIST.map((c) => (
          <button type="button" class="check-row" role="checkbox" aria-checked={md.check[c.key] ? 'true' : 'false'} data-check={c.key}
            onClick={() => update((st) => { const m = st.matchdays.find((x) => x.id === id)!; m.check[c.key] = !m.check[c.key]; })}>
            <span class="box" aria-hidden="true" />{c.label}
          </button>
        ))}
      </section>
      <section class="card stack" data-share-card>
        <h2>Nachricht an die Eltern</h2>
        <pre class="share-text" data-share-text>{text}</pre>
        <div class="row">
          <Button variant="primary" icon="share" data-share onClick={async () => { const ok = await shareText(text); setMsg(ok ? 'Geteilt oder kopiert.' : 'Teilen nicht möglich. Text bitte markieren und kopieren.'); if (ok) update((st) => { st.matchdays.find((x) => x.id === id)!.check.eltern = true; }); }}>Teilen</Button>
          <Button variant="secondary" icon="calendar" data-ics onClick={() => downloadIcs(md)}>Kalender</Button>
        </div>
        {msg && <p class="soft small" role="status">{msg}</p>}
      </section>
    </div>
  );
}
