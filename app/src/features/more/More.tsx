import { useEffect, useState } from 'preact/hooks';
import { DFB_INFO } from '../../content/dfb-info';
import { applyTheme, type ThemePref } from '../../theme';
import { state, update } from '../../state/store';
import { Card, PageHead, Segmented, Toggle } from '../../ui/components';
import { Icon } from '../../ui/icons';
import { APP_VERSION } from '../../version';
import { MaterialPicker } from '../plan/MaterialList';
import { UpdateCheck } from './UpdateBanner';
import wappen from '../../assets/wappen.png';

const DAYS = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];
const fmtBytes = (n: number) => (n > 1e9 ? (n / 1e9).toFixed(1).replace('.', ',') + ' GB' : n > 1e6 ? (n / 1e6).toFixed(1).replace('.', ',') + ' MB' : Math.round(n / 1e3) + ' KB');

function StorageInfo() {
  const [est, setEst] = useState<{ usage: number; quota: number } | null>(null);
  useEffect(() => { navigator.storage?.estimate?.().then((e) => e.usage != null && e.quota && setEst({ usage: e.usage, quota: e.quota })).catch(() => {}); }, []);
  if (!est) return null;
  return <span class="soft small" data-storage>Speicher: {fmtBytes(est.usage)} von {fmtBytes(est.quota)} belegt</span>;
}

export function More() {
  const s = state.value, st = s.settings;
  const set = (fn: (x: typeof st) => void) => update((x) => fn(x.settings));
  const setTheme = (t: ThemePref) => { set((x) => { x.theme = t; }); applyTheme(t); };
  return (
    <div class="stack-l" data-more>
      <PageHead title="Mehr" />
      <section class="card stack">
        <h2>Ansicht</h2>
        <div class="field"><span>Thema</span>
          <div data-theme-pref><Segmented label="Thema" value={st.theme} onChange={setTheme} options={[{ value: 'auto', label: 'Automatisch' }, { value: 'dark', label: 'Dunkel' }, { value: 'light', label: 'Hell' }]} /></div>
          <span class="soft small">Dunkel schont in der Halle die Augen, Hell ist draußen in der Sonne besser lesbar.</span>
        </div>
        <div class="row between"><span>Ton bei Zeitende</span><Toggle label="Ton" checked={st.sound} onChange={(v) => set((x) => { x.sound = v; })} /></div>
      </section>
      <section class="card stack">
        <h2>Training</h2>
        <div class="field"><span>Fester Trainingstag</span>
          <div class="chips" data-training-day>{[1, 2, 3, 4, 5, 6, 0].map((d) => <button type="button" class="chip" aria-pressed={st.trainingDay === d ? 'true' : 'false'} data-day={d} onClick={() => set((x) => { x.trainingDay = d; })}>{DAYS[d]}</button>)}</div>
        </div>
        <details><summary class="summary">Standard-Material</summary>
          <div style={{ marginTop: '10px' }}><MaterialPicker value={st.material} onChange={(v) => set((x) => { x.material = v; })} /></div>
          <p class="soft small">Neue Trainings nehmen nur Übungen, für die dieses Material da ist.</p>
        </details>
        <label class="field"><span>Verein</span><input class="input" value={st.club} onChange={(e) => set((x) => { x.club = (e.target as HTMLInputElement).value.replace(/[<>"'`&]/g, '').slice(0, 60); })} /></label>
      </section>
      <div class="stack">
        <Card href="#/mehr/rufe" data-link-chants><div class="row nowrap"><Icon name="sound" /><div class="grow"><b>Rufe</b><div class="soft small">Begrüßung und Abschluss im Kreis</div></div><Icon name="right" /></div></Card>
        <Card href="#/mehr/daten" data-link-data><div class="row nowrap"><Icon name="download" /><div class="grow"><b>Daten und Sicherung</b><div class="soft small">{st.lastExport ? 'Zuletzt gesichert ' + new Date(st.lastExport).toLocaleDateString('de-DE') : 'Noch keine Sicherungsdatei'}</div></div><Icon name="right" /></div></Card>
      </div>
      <details class="card flat" data-dfb><summary class="summary">DFB-Leitlinien für die G-Jugend</summary>
        <ul class="t-tips" style={{ marginTop: '10px' }}>{DFB_INFO.map((t) => <li>{t}</li>)}</ul>
      </details>
      <section class="card stack" data-version>
        <div class="row between"><div class="row nowrap"><img class="crest small" src={wappen} alt="" width={36} height={36} /><b>G1 Trainer</b></div><span class="soft small num">Version {APP_VERSION}</span></div>
        <UpdateCheck />
        <StorageInfo />
        <span class="soft small">Alle Daten bleiben auf diesem Gerät. Fotos und Passnummern verlassen es nur in deiner eigenen Sicherungsdatei.</span>
      </section>
    </div>
  );
}
