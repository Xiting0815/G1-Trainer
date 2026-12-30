import { kidMatchNotes, seasonMinutes } from '../../logic/match';
import { kidBadges } from '../../logic/challenge';
import { KidBadges } from '../challenges/Challenges';
import { useState } from 'preact/hooks';
import { attendanceInfo, previousValue, RATING_AREAS } from '../../logic/rating';
import { fmtDay } from '../../logic/plan';
import { photosAvailable, setPhoto, cachedPhoto } from '../../state/photos';
import { state, update } from '../../state/store';
import type { Kid } from '../../state/types';
import { Button, Empty, PageHead } from '../../ui/components';
import { Icon } from '../../ui/icons';
import { KidAvatar, resizePhoto } from './KidAvatar';
import { RateDots, SCALE_HINT } from './RateSheet';
import { KidDrills } from '../drills/Einzel';
import { GoalCard } from './GoalCard';

/** Netz-Diagramm der 8 Bereiche */
export function Radar({ kid }: { kid: Kid }) {
  const C = 130, R = 92, n = RATING_AREAS.length;
  const pt = (i: number, v: number) => { const a = -Math.PI / 2 + (i * 2 * Math.PI) / n; return [C + Math.cos(a) * R * (v / 5), 120 + Math.sin(a) * R * (v / 5)]; };
  const vals = RATING_AREAS.map((a) => kid.ratings?.[a.key] ?? 0);
  const poly = vals.map((v, i) => pt(i, v).map((x) => x.toFixed(1)).join(',')).join(' ');
  return (
    <svg class="radar" viewBox="-34 0 328 240" data-radar role="img" aria-label={'Bewertung: ' + RATING_AREAS.map((a, i) => `${a.short} ${vals[i] || 'offen'}`).join(', ')}>
      {[1, 2, 3, 4, 5].map((r) => <polygon class={'r-grid' + (r === 3 ? ' mid' : '')} points={RATING_AREAS.map((_, i) => pt(i, r).join(',')).join(' ')} />)}
      {RATING_AREAS.map((_, i) => { const [x, y] = pt(i, 5); return <line class="r-grid" x1={C} y1={120} x2={x} y2={y} />; })}
      {vals.some(Boolean) && <polygon class="r-area" points={poly} />}
      {RATING_AREAS.map((a, i) => {
        const v = vals[i]; const [x, y] = pt(i, v || 0.0001); const [lx, ly] = pt(i, 6.15);
        return (
          <g data-area={a.key} data-value={String(v)}>
            {v > 0 && <circle class={'r-dot' + (a.tech ? ' tech' : '')} cx={x} cy={y} r="4" />}
            <text class={'r-lab' + (a.tech ? ' tech' : '')} x={lx} y={ly}>{a.short}</text>
          </g>
        );
      })}
    </svg>
  );
}

function Trend({ kid, area }: { kid: Kid; area: (typeof RATING_AREAS)[number]['key'] }) {
  const now = kid.ratings?.[area];
  if (!now || !kid.updatedAt) return null;
  const prev = previousValue(kid.history, area, kid.updatedAt);
  if (prev == null || prev === now) return null;
  return <span class={'trend ' + (now > prev ? 'up' : 'down')} title={`vorher ${prev}`} aria-label={`vorher ${prev}`}>{now > prev ? '▲ +' : '▼ '}{now - prev}</span>;
}

export function KidProfile({ id }: { id: string }) {
  const kid = state.value.kids.find((k) => k.id === id);
  const [note, setNote] = useState('');
  const [msg, setMsg] = useState('');
  if (!kid) return <><PageHead title="Kind" /><Empty icon="alert" title="Kind nicht gefunden"><Button href="#/kinder">Zur Liste</Button></Empty></>;
  const att = attendanceInfo(state.value, kid.id);
  const hasPhoto = !!cachedPhoto(kid.id);
  const addNote = () => {
    const t = note.trim(); if (!t) return;
    update((s) => { s.kids.find((k) => k.id === id)!.notes.push({ date: new Date().toISOString(), text: t.slice(0, 500) }); });
    setNote('');
  };
  const onPhoto = async (e: Event) => {
    const f = (e.target as HTMLInputElement).files?.[0]; if (!f) return;
    try { setMsg((await setPhoto(kid.id, await resizePhoto(f))) ? 'Foto gespeichert' : 'Foto konnte nicht gespeichert werden.'); }
    catch (err) { setMsg((err as Error).message); }
  };
  const sm = seasonMinutes(state.value)[kid.id];
  const meta = [kid.year ? 'Jahrgang ' + kid.year : '', kid.eligible ? 'spielberechtigt' : 'nicht spielberechtigt', kid.active ? '' : 'inaktiv'].filter(Boolean).join(' · ');
  return (
    <div class="stack-l" data-kid-profile={kid.id}>
      <div class="row kid-head">
        <div class="kid-photo">
          <KidAvatar kid={kid} size={88} />
          {photosAvailable.value && <label class="photo-btn" aria-label={hasPhoto ? 'Foto ändern' : 'Foto aufnehmen'}><Icon name="camera" /><input type="file" accept="image/*" hidden onChange={onPhoto} /></label>}
        </div>
        <div class="grow"><div class="label">Kind</div><h1 class="kid-title">{kid.name}</h1><div class="soft small">{meta}</div></div>
      </div>
      {msg && <p class="soft small" role="status">{msg}</p>}
      <div class="facts" data-facts>
        {kid.passNr && <span title="nur auf diesem Gerät">Pass {kid.passNr}</span>}
        <span>{att.expected ? `${att.present} von ${att.expected} Trainings (${att.rate} %)` : 'noch kein Training'}</span>
        {att.last && <span>zuletzt {fmtDay(att.last)}</span>}
        {sm && <span data-season-minutes>Spieltage: {sm.matchdays} · Minuten: {sm.minutes}</span>}
        {att.missedInRow >= 2 && <span class="warn-text">{att.missedInRow}× in Folge gefehlt</span>}
      </div>
      <GoalCard kid={kid} />
      <KidDrills kid={kid} key={kid.id} />
      <KidBadges kid={kid} badges={kidBadges(state.value, kid.id)} />
      <section class="card stack">
        <div class="row"><h2 class="grow">Bewertung</h2><span class="soft small">{kid.updatedAt ? 'Stand ' + new Date(kid.updatedAt).toLocaleDateString('de-DE') : 'noch offen'}</span></div>
        <Radar kid={kid} />
        <p class="soft small">{SCALE_HINT}. Tippen speichert sofort.</p>
        {RATING_AREAS.map((a, i) => (
          <div class={'rate-block' + (i === 4 ? ' sep' : '')}>
            <div class="rate-row"><span>{a.label} <Trend kid={kid} area={a.key} /></span><RateDots kid={kid} area={a.key} /></div>
            <details class="soft small"><summary>Woran erkenne ich die Stufe?</summary><p>1: {a.scale[1]}<br />3: {a.scale[3]}<br />5: {a.scale[5]}</p></details>
          </div>
        ))}
      </section>
      {kid.history.length > 1 && (
        <details class="card flat"><summary class="summary">Verlauf ({kid.history.length})</summary>
          <ul class="hist">{kid.history.slice().reverse().slice(0, 12).map((h) => (
            <li><span class="soft small">{new Date(h.date).toLocaleDateString('de-DE')}</span> {RATING_AREAS.filter((a) => h.ratings[a.key]).map((a) => `${a.short} ${h.ratings[a.key]}`).join(' · ')}</li>
          ))}</ul></details>
      )}
      <section class="stack">
        <h2>Notizen</h2>
        <div class="row nowrap">
          <input class="input grow" value={note} placeholder="z. B. erstes Tor mit links" onInput={(e) => setNote((e.target as HTMLInputElement).value)} onKeyDown={(e) => e.key === 'Enter' && addNote()} aria-label="Neue Notiz" />
          <Button icon="plus" aria-label="Notiz speichern" onClick={addNote} />
        </div>
        {kid.notes.slice().reverse().map((n) => <p class="note"><span class="soft small">{new Date(n.date).toLocaleDateString('de-DE')}</span> {n.text}</p>)}
        {kid.note && <p class="note"><span class="soft small">Allgemein</span> {kid.note}</p>}
        {kidMatchNotes(state.value, kid.id).map((n) => <p class="note" data-match-note><a class="soft small" href={'#/spiele/' + n.mdId + '/auswertung'}>Spieltag {fmtDay(n.date, { day: '2-digit', month: '2-digit' })}</a> {n.text}</p>)}
      </section>
      <div class="row"><Button variant="secondary" icon="pen" href={`#/kinder/${kid.id}/bearbeiten`} data-edit-kid>Daten bearbeiten</Button><span class="grow" /><Button variant="ghost" href="#/kinder">Zur Liste</Button></div>
    </div>
  );
}
