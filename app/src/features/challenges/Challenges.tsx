import { useState } from 'preact/hooks';
import { challengeById, CHALLENGES, LEVEL_LABEL, type Challenge, type Level } from '../../content/challenges';
import { techLabel } from '../../content';
import { addAttempt, best, levelFor, pauleTotal, visibleAttempts, type Badge } from '../../logic/challenge';
import { firstName, fmtDay, todayIso } from '../../logic/plan';
import { shareFile } from '../../logic/share';
import { state, update } from '../../state/store';
import type { Kid } from '../../state/types';
import { Button, Card, Empty, PageHead } from '../../ui/components';
import { Icon } from '../../ui/icons';
import { KidAvatar } from '../kids/KidAvatar';
import { certificatePng } from './Certificate';

export function LevelBadge({ level, small }: { level: Level; small?: boolean }) {
  if (!level) return null;
  return <span class={'lvl lvl-' + level + (small ? ' s' : '')} data-level={level}>{LEVEL_LABEL[level]}</span>;
}

const byName = (a: Kid, b: Kid) => a.name.localeCompare(b.name, 'de');
const scaleText = (c: Challenge) => c.kind === 'paule' ? `0–${c.max} Punkte · Paule gesamt: 1–10 Bronze, 11–20 Silber, 21–30 Gold`
  : c.input === 'geschafft' ? 'Geschafft = Gold' : `Bronze ab ${c.thresholds![0]} · Silber ab ${c.thresholds![1]} · Gold ab ${c.thresholds![2]}`;

export function ChallengeList() {
  const s = state.value, att = visibleAttempts(s);
  const kidsWith = (id: string) => new Set(att.filter((a) => a.challengeId === id).map((a) => a.kidId)).size;
  const row = (c: Challenge) => (
    <Card href={'#/kinder/challenges/' + c.id} data-challenge={c.id}>
      <div class="row nowrap"><div class="grow"><b>{c.name}</b><div class="soft small">{c.tech ? techLabel(c.tech) + ' · ' : ''}{kidsWith(c.id) ? `${kidsWith(c.id)} Kinder eingetragen` : 'noch niemand'}</div></div><Icon name="right" /></div>
    </Card>
  );
  return (
    <div class="stack-l" data-challenges>
      <PageHead label="Kinder" title="Challenges" />
      <p class="soft">Kurze Aufgaben, die jedes Kind für sich schafft. Ab 1 Punkt gibt es Bronze, eine Rangliste gibt es nicht.</p>
      <section class="stack"><h3 class="label">Paule-Abzeichen (3 Teile)</h3>{CHALLENGES.filter((c) => c.kind === 'paule').map(row)}</section>
      <section class="stack"><h3 class="label">Eigene Challenges</h3>{CHALLENGES.filter((c) => c.kind === 'eigene').map(row)}</section>
    </div>
  );
}

/** Eintragen: Kinder der Reihe nach (alphabetisch) */
export function ChallengeRecord({ id }: { id: string }) {
  const s = state.value, c = challengeById(id);
  const kids = s.kids.filter((k) => k.active).sort(byName);
  const [cur, setCur] = useState<string | null>(kids[0]?.id ?? null);
  const [val, setVal] = useState(0);
  const [done, setDone] = useState<Record<string, number>>({});
  if (!c) return <Empty icon="alert" title="Challenge nicht gefunden"><Button href="#/kinder/challenges">Zu den Challenges</Button></Empty>;
  const kid = kids.find((k) => k.id === cur);
  const save = (v: number) => {
    if (!kid) return;
    update((st) => { addAttempt(st, kid.id, c.id, v, todayIso()); });
    setDone({ ...done, [kid.id]: v });
    const i = kids.findIndex((k) => k.id === kid.id), next = kids.slice(i + 1).concat(kids.slice(0, i)).find((k) => done[k.id] == null && k.id !== kid.id);
    setCur(next ? next.id : null); setVal(0);
  };
  return (
    <div class="stack-l" data-challenge-record={c.id}>
      <PageHead label="Challenge" title={c.name} />
      <section class="card stack">
        <p style={{ margin: 0 }}>{c.how}</p>
        <div class="soft small">{c.setup}</div>
        <div class="soft small">{scaleText(c)}</div>
      </section>
      {kid ? (
        <section class="card stack ch-entry" data-entry={kid.id}>
          <div class="row nowrap"><KidAvatar kid={kid} size={48} /><div class="grow"><div class="label">Jetzt dran</div><h2 style={{ margin: 0 }}>{kid.name}</h2></div>
            <span class="soft small">Bisher {best(s.attempts, kid.id, c.id) ?? '–'}</span></div>
          {c.input === 'geschafft' ? (
            <div class="grid2">
              <Button variant="secondary" size="l" block data-result="0" onClick={() => save(0)}>Noch nicht</Button>
              <Button variant="primary" size="l" block data-result={String(c.max)} onClick={() => save(c.max)}>Geschafft</Button>
            </div>
          ) : (
            <>
              <div class="ch-counter">
                <button type="button" class="btn secondary l ch-step" aria-label="Eins weniger" data-minus disabled={val <= 0} onClick={() => setVal(Math.max(0, val - 1))}><Icon name="minus" /></button>
                <span class="ch-val num" data-val aria-live="polite">{val}</span>
                <button type="button" class="btn secondary l ch-step" aria-label="Eins mehr" data-plus disabled={val >= c.max} onClick={() => setVal(Math.min(c.max, val + 1))}><Icon name="plus" /></button>
              </div>
              <Button variant="primary" size="l" block data-save-attempt onClick={() => save(val)}>Eintragen{levelFor(c, val) ? ' · ' + LEVEL_LABEL[levelFor(c, val)!] : ''}</Button>
            </>
          )}
          <Button variant="ghost" onClick={() => { const i = kids.findIndex((k) => k.id === kid.id); setCur(kids[(i + 1) % kids.length].id); setVal(0); }}>Überspringen</Button>
        </section>
      ) : kids.length ? <p class="banner" data-all-done>Alle Kinder sind eingetragen. Tippe ein Kind an, um es noch einmal zu versuchen.</p> : <Empty icon="kinder" title="Noch keine Kinder" />}
      <section class="stack" data-ch-kids>
        <h3 class="label">Kinder</h3>
        {kids.map((k) => {
          const b = best(s.attempts, k.id, c.id);
          const lv = c.kind === 'paule' ? pauleTotal(s.attempts, k.id).level : levelFor(c, b);
          return (
            <button type="button" class={'ch-kid' + (k.id === cur ? ' cur' : '')} data-ch-kid={k.id} onClick={() => { setCur(k.id); setVal(0); }}>
              <KidAvatar kid={k} size={36} /><span class="grow">{k.name}</span>
              {done[k.id] != null && <Icon name="check" />}
              <span class="num soft">{b ?? '–'}</span><LevelBadge level={lv} small />
            </button>
          );
        })}
      </section>
    </div>
  );
}

/** Abzeichen im Kinderprofil */
export function KidBadges({ kid, badges }: { kid: Kid; badges: Badge[] }) {
  const [msg, setMsg] = useState('');
  if (!badges.length) return (
    <section class="card stack" data-badges><div class="row between"><h2>Abzeichen</h2><a class="small" href="#/kinder/challenges">Challenges</a></div><p class="soft small" style={{ margin: 0 }}>Noch keine Challenge eingetragen.</p></section>
  );
  const cert = async (b: Badge) => {
    try {
      const blob = await certificatePng(firstName(kid), b.name, b.level, fmtDay(todayIso(), { day: '2-digit', month: 'long', year: 'numeric' }), state.value.settings.club || '1. FC Hochstadt');
      const r = await shareFile(blob, `urkunde-${firstName(kid).toLowerCase()}-${b.id}.png`);
      setMsg(r === 'shared' ? 'Urkunde geteilt.' : r === 'downloaded' ? 'Urkunde gespeichert.' : '');
    } catch (e) { setMsg((e as Error).message); }
  };
  return (
    <section class="card stack" data-badges>
      <div class="row between"><h2>Abzeichen</h2><a class="small" href="#/kinder/challenges">Challenges</a></div>
      {badges.map((b) => (
        <div class="badge-row" data-badge={b.id}>
          <div class="grow"><b>{b.name}</b><div class="soft small num">Bestwert {b.best} von {b.max} · {b.history.length} {b.history.length === 1 ? 'Versuch' : 'Versuche'}, zuletzt {fmtDay(b.history.at(-1)!.date, { day: '2-digit', month: '2-digit' })}</div></div>
          <LevelBadge level={b.level} />
          {b.level && <Button variant="ghost" icon="share" aria-label={'Urkunde ' + b.name} data-cert={b.id} onClick={() => cert(b)} />}
        </div>
      ))}
      {msg && <p class="soft small" role="status">{msg}</p>}
    </section>
  );
}
