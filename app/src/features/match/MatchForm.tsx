import { useState } from 'preact/hooks';
import { buildTeams, candidates, newMatchday } from '../../logic/match';
import { todayIso } from '../../logic/plan';
import { navigate } from '../../router';
import { state, uid, update } from '../../state/store';
import { Button, PageHead, Stepper } from '../../ui/components';

export function MatchForm({ id }: { id?: string }) {
  const old = id ? state.value.matchdays.find((m) => m.id === id) : undefined;
  const base = old ?? newMatchday(todayIso());
  const [f, setF] = useState({ date: old?.date ?? '', time: base.time, place: base.place, organizer: base.organizer, meet: base.meet, playMin: base.playMin, pauseMin: base.pauseMin, maxRounds: base.maxRounds, fields: base.fields });
  const [err, setErr] = useState('');
  const set = (k: keyof typeof f) => (e: Event) => setF({ ...f, [k]: (e.target as HTMLInputElement).value });
  const submit = (e: Event) => {
    e.preventDefault();
    if (!/^\d{4}-\d{2}-\d{2}$/.test(f.date)) return setErr('Bitte das Datum eintragen.');
    const mid = old?.id ?? 'md' + uid();
    update((s) => {
      const m = s.matchdays.find((x) => x.id === mid);
      if (m) { Object.assign(m, f); return; }
      const md = { ...newMatchday(f.date, mid), ...f };
      const kids = candidates(md, s);
      md.teamCount = kids.filter((k) => k.eligible).length >= 8 ? 2 : 1;
      md.teams = buildTeams(kids, md.teamCount).teams;
      s.matchdays.push(md);
    });
    navigate('#/spiele/' + mid);
  };
  const del = () => {
    if (!old || !confirm('Spieltag löschen?')) return;
    update((s) => { s.matchdays = s.matchdays.filter((m) => m.id !== old.id); if (s.liveMatch?.matchdayId === old.id) s.liveMatch = null; });
    navigate('#/spiele');
  };
  return (
    <form class="stack-l" onSubmit={submit} data-match-form>
      <PageHead label="Spiele" title={old ? 'Spieltag bearbeiten' : 'Neuer Spieltag'} />
      <div class="grid2">
        <div class="field"><label for="mDate">Datum</label><input class="input" id="mDate" type="date" value={f.date} onInput={set('date')} /></div>
        <div class="field"><label for="mTime">Beginn</label><input class="input" id="mTime" type="time" value={f.time} onInput={set('time')} /></div>
      </div>
      <div class="field"><label for="mPlace">Ort / Halle</label><input class="input" id="mPlace" value={f.place} onInput={set('place')} placeholder="z. B. Sporthalle am Park" /></div>
      <div class="field"><label for="mMeet">Treffpunkt</label><input class="input" id="mMeet" value={f.meet} onInput={set('meet')} placeholder="z. B. 9:30 Uhr am Halleneingang" /></div>
      <div class="field"><label for="mOrg">Veranstalter</label><input class="input" id="mOrg" value={f.organizer} onInput={set('organizer')} placeholder="z. B. SV Beispiel" /></div>
      <details class="card flat"><summary class="summary">Spielregeln (Standard HFV)</summary>
        <div class="stack" style={{ marginTop: '10px' }}>
          <div class="row between"><span>Spielzeit (min)</span><Stepper label="Spielzeit" value={f.playMin} min={3} max={15} onChange={(v) => setF({ ...f, playMin: v })} /></div>
          <div class="row between"><span>Pause (min)</span><Stepper label="Pause" value={f.pauseMin} min={0} max={15} onChange={(v) => setF({ ...f, pauseMin: v })} /></div>
          <div class="row between"><span>Runden höchstens</span><Stepper label="Runden" value={f.maxRounds} min={1} max={12} onChange={(v) => setF({ ...f, maxRounds: v })} /></div>
          <div class="row between"><span>Felder</span><Stepper label="Felder" value={f.fields} min={1} max={30} onChange={(v) => setF({ ...f, fields: v })} /></div>
        </div>
      </details>
      {err && <p class="banner bad" role="alert">{err}</p>}
      <div class="row">
        {old && <Button variant="danger" icon="trash" onClick={del}>Löschen</Button>}
        <span class="grow" />
        <Button variant="ghost" onClick={() => history.back()}>Abbrechen</Button>
        <button type="submit" class="btn primary" data-save-match>Speichern</button>
      </div>
    </form>
  );
}
