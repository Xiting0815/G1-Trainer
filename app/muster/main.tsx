/* Musterseite zum Ansehen, gehört nicht zur App */
import { render } from 'preact';
import { useState } from 'preact/hooks';
import '../src/ui/theme.css';
import { byId } from '../src/content';
import { DRAFTS, playFor } from '../src/content/plays';
import { film } from '../src/features/pitch/play';
import { PitchView } from '../src/features/pitch/PitchView';

const mq = matchMedia('(prefers-color-scheme: light)'), root = document.documentElement;
if (!root.dataset.theme) root.dataset.theme = mq.matches ? 'light' : 'dark';
const IDS = Object.keys(DRAFTS), GROUPS: [string, string][] = [['d-', 'Draußen'], ['x-', 'Eltern und Spaß'], ['f-', 'Funino'], ['h-', 'Halle'], ['v-', 'Verteilen'], ['t-', 'Technik']];
function Page() {
  const [n, setN] = useState(Math.max(0, IDS.indexOf(location.hash.slice(1)))), id = IDS[n], ex = byId(id)!;
  const go = (i: number) => { const q = (i + IDS.length) % IDS.length; setN(q); try { history.replaceState(null, '', '#' + IDS[q]); } catch { /* im Rahmen gesperrt */ } };
  return (
    <main style={{ maxWidth: '640px', margin: '0 auto', padding: '14px 14px 32px', display: 'grid', gap: '12px' }}>
      <div style={{ display: 'grid', gridTemplateColumns: '48px minmax(0,1fr) 48px', gap: '8px' }} class="pt-bar">
        <button type="button" onClick={() => go(n - 1)} aria-label="Vorige Übung">‹</button>
        <select id="uebung" aria-label="Übung wählen" value={id} onChange={(e) => go(IDS.indexOf(e.currentTarget.value))} style={{ minHeight: '44px', fontSize: '16px', borderRadius: '22px', padding: '0 14px', background: 'var(--card)', color: 'var(--ink)', border: '1px solid var(--line)' }}>
          {GROUPS.map(([k, t]) => { const l = IDS.filter((i) => i.startsWith(k)); return l.length ? <optgroup label={t}>{l.map((i) => <option value={i}>{byId(i)!.name}</option>)}</optgroup> : null; })}
        </select>
        <button type="button" onClick={() => go(n + 1)} aria-label="Nächste Übung">›</button>
      </div>
      <h1 style={{ margin: 0, fontSize: '26px', lineHeight: 1.1 }}>{ex.name}</h1>
      <PitchView key={id} play={playFor(id)!} sketch={ex.sketch} name={ex.name} />
      <p class="soft small" style={{ margin: 0 }}>Übung {n + 1} von {IDS.length}</p>
    </main>
  );
}
render(<Page />, document.getElementById('app')!);
// Für die Bildkontrolle einzelner Zeitpunkte
import('../src/features/pitch/pitch3d').then((api) => { (window as any).__muster = { api, film, playFor, IDS }; });
