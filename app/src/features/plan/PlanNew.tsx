import { rehearsalFor, seasonFocus, venueFor } from '../../logic/season';
import { useState } from 'preact/hooks';
import { TECH, techLabel } from '../../content';
import { Button, Chip, PageHead, Segmented, Toggle } from '../../ui/components';
import { generate } from '../../logic/generator';
import { defaultVenueFor, fmtDay, nextFreeDay } from '../../logic/plan';
import { state, update } from '../../state/store';
import { navigate } from '../../router';
import { MaterialPicker } from './MaterialList';
import type { MaterialKey, RatingArea, Venue } from '../../state/types';

export const FOCUS_OPTIONS: { key: RatingArea | 'auto'; label: string }[] = [
  { key: 'auto', label: 'Automatisch' }, ...TECH.map((t) => ({ key: t.key, label: t.short })),
  { key: 'ballgefuehl', label: 'Ballgefühl' }, { key: 'koordination', label: 'Koordination' },
];

export function PlanNew() {
  const s = state.value;
  const [day, setDay] = useState(nextFreeDay(s));
  const [venue, setVenue] = useState<Venue>((venueFor(s.season, day) || defaultVenueFor(day)) as Venue);
  const [mode, setMode] = useState<'solo' | 'team'>(s.settings.lastMode || 'solo');
  const [focus, setFocus] = useState<RatingArea | 'auto'>('auto');
  const [probe, setProbe] = useState(!!rehearsalFor(s, day));
  const md = rehearsalFor(s, day);
  const sf = seasonFocus(s.season, day);
  const [material, setMaterial] = useState<MaterialKey[]>(s.settings.material);

  const create = () => {
    const plan = generate({ venue, attendees: null, focus, state: s, mode, material, day, rehearsal: probe && !!md });
    update((st) => { st.planned.push(plan); st.settings.lastMode = mode; });
    navigate('#/planen/' + plan.id);
  };
  return (
    <div class="stack-l">
      <PageHead label="Planen" title="Neues Training" />
      <label class="field"><span>Datum</span>
        <input class="input" type="date" value={day} onInput={(e) => { const v = (e.target as HTMLInputElement).value; if (v) { setDay(v); setVenue((venueFor(s.season, v) || defaultVenueFor(v)) as Venue); setProbe(!!rehearsalFor(s, v)); } }} />
      </label>
      <div class="field"><span>Ort</span>
        <div data-venue><Segmented label="Ort" value={venue} onChange={setVenue} options={[{ value: 'halle', label: 'Halle · 60 min' }, { value: 'draussen', label: 'Draußen · 90 min' }]} /></div>
      </div>
      <div class="field"><span>Trainer</span>
        <div data-mode><Segmented label="Trainer" value={mode} onChange={setMode} options={[{ value: 'solo', label: 'Allein' }, { value: 'team', label: 'Zu zweit' }]} /></div>
        <span class="soft small">{mode === 'solo' ? 'Eine Station mit allen, danach Funino lernen und spielen.' : 'Drei Stationen, Gruppen A/B/C wechseln.'}</span>
      </div>
      <div class="field"><span>Schwerpunkt</span>
        <div class="chips">
          {FOCUS_OPTIONS.map((f) => <Chip active={focus === f.key} data-focus={f.key} onClick={() => setFocus(f.key)}>{f.label}</Chip>)}
        </div>
        {focus === 'auto' && <span class="soft small" data-auto-hint>{sf ? `Saisonplan: ${techLabel(sf)}` : 'Kein Saisonblock – der schwächste Bereich der Kinder.'}</span>}
      </div>
      {md && <div class="row between card flat" data-probe><span><b>Spielfest-Generalprobe</b><span class="soft small db">Spielfest am {fmtDay(md.date, { weekday: 'short', day: '2-digit', month: '2-digit' })}: Funino 3 gegen 3, Wechsel alle 4 Min. üben</span></span><Toggle label="Generalprobe" checked={probe} onChange={setProbe} /></div>}
      <details class="card flat"><summary class="summary">Vorhandenes Material</summary>
        <div style={{ marginTop: '10px' }}><MaterialPicker value={material} onChange={setMaterial} /></div>
        <p class="soft small" style={{ marginTop: '8px' }}>Es kommen nur Übungen, für die alles Material da ist.</p>
      </details>
      <Button variant="primary" size="l" block icon="check" data-create onClick={create}>Training erstellen</Button>
    </div>
  );
}
