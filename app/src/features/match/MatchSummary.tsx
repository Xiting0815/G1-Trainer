import { fairness, formerKids, totalSeconds } from '../../logic/match';
import { fmtDay } from '../../logic/plan';
import { state, update } from '../../state/store';
import { Button, Empty, PageHead } from '../../ui/components';
import { KidAvatar } from '../kids/KidAvatar';
import type { Matchday } from '../../state/types';

const AMPEL = { ok: 'passt', low: 'wenig gespielt', high: 'viel gespielt' };

export function MatchSummary({ id }: { id: string }) {
  const s = state.value, md = s.matchdays.find((m) => m.id === id);
  if (!md) return <Empty icon="alert" title="Spieltag nicht gefunden"><Button href="#/spiele">Zu den Spielen</Button></Empty>;
  const sec = totalSeconds(md);
  const edit = (fn: (m: Matchday) => void) => update((st) => { const m = st.matchdays.find((x) => x.id === id); if (m) fn(m); });
  return (
    <div class="stack-l" data-summary>
      <PageHead label={fmtDay(md.date, { weekday: 'short', day: '2-digit', month: '2-digit' })} title="Auswertung"><Button variant="secondary" href={'#/spiele/' + id}>Spieltag</Button></PageHead>
      {!md.log.length && <p class="soft">Noch keine Runde gespielt.</p>}
      {md.teams.map((t, ti) => {
        const ids = t.order, max = Math.max(60, ...ids.map((k) => sec[k] || 0)), f = fairness(sec, ids);
        const rounds = md.log.filter((l) => l.team === ti);
        return (
          <section class="card stack">
            <div class="row between"><h2>{t.name}</h2><span class="soft small">{rounds.length} {rounds.length === 1 ? 'Runde' : 'Runden'}</span></div>
            {ids.map((k) => {
              const kid = s.kids.find((x) => x.id === k); if (!kid) return null;
              const m = Math.round((sec[k] || 0) / 60);
              return (
                <div class="min-row" data-minutes={k}>
                  <KidAvatar kid={kid} size={32} />
                  <div class="grow"><div class="row between"><span>{kid.name}</span><span class="num">{m} min</span></div>
                    <div class="min-bar"><span style={{ width: ((sec[k] || 0) / max) * 100 + '%' }} class={f[k]} /></div>
                    {f[k] !== 'ok' && <span class={'small ampel ' + f[k]} data-ampel={f[k]}>{AMPEL[f[k]]}</span>}</div>
                </div>
              );
            })}
            {formerKids(md, ti, s).map((f) => (
              <div class="min-row" data-former>
                <span class="avatar" aria-hidden="true" style={{ width: "32px", height: "32px" }}>?</span>
                <div class="grow"><div class="row between"><span class="soft">ehemaliges Kind</span><span class="num">{Math.round(f.sec / 60)} min</span></div></div>
              </div>
            ))}
            {rounds.length > 0 && <div class="rounds soft small num">{rounds.map((l) => <span>R{l.round} · Feld {l.field} · {l.goalsUs}:{l.goalsThem} {l.result === 'win' ? '▲' : '▼'}</span>)}</div>}
          </section>
        );
      })}
      <section class="card stack">
        <h2>Notizen</h2>
        <textarea class="input" rows={3} placeholder="Was lief gut, was üben wir?" value={md.note} data-md-note onChange={(e) => edit((m) => { m.note = (e.target as HTMLTextAreaElement).value.slice(0, 2000); })} />
        <details><summary class="summary">Notiz zu einzelnen Kindern</summary>
          <div class="stack" style={{ marginTop: '10px' }}>
            {md.teams.flatMap((t) => t.order).map((k) => { const kid = s.kids.find((x) => x.id === k); return kid && (
              <label class="field"><span>{kid.name}</span><input class="input" value={md.kidNotes[k] || ''} data-kid-note={k} onChange={(e) => edit((m) => { const v = (e.target as HTMLInputElement).value.trim().slice(0, 500); if (v) m.kidNotes[k] = v; else delete m.kidNotes[k]; })} /></label>
            ); })}
          </div>
        </details>
      </section>
    </div>
  );
}
