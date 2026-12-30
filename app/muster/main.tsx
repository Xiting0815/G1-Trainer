/* Musterseite zum Ansehen, gehört nicht zur App */
import { render } from 'preact';
import { useState } from 'preact/hooks';
import '../src/ui/theme.css';
import { byId } from '../src/content';
import { PLAYS } from '../src/content/plays';
import { film } from '../src/features/pitch/play';
import { PitchView } from '../src/features/pitch/PitchView';

const mq = matchMedia('(prefers-color-scheme: light)'), root = document.documentElement;
const theme = () => { if (!root.dataset.theme) root.dataset.theme = mq.matches ? 'light' : 'dark'; };
theme();
const SHORT = ['Slalom', 'Funino 2:2', 'Haifischbecken'];
function Page() {
  const [n, setN] = useState(0), p = PLAYS[n], ex = byId(p.id)!;
  return (
    <main style={{ maxWidth: '640px', margin: '0 auto', padding: '14px 14px 32px', display: 'grid', gap: '12px' }}>
      <div class="pt-bar" role="group" aria-label="Übung wählen">{PLAYS.map((q, i) => <button type="button" data-pick={i} aria-pressed={i === n ? 'true' : 'false'} onClick={() => setN(i)}>{SHORT[i]}</button>)}</div>
      <h1 style={{ margin: 0, fontSize: '26px', lineHeight: 1.1 }}>{ex.name}</h1>
      <PitchView key={p.id} play={p} sketch={ex.sketch} name={ex.name} />
    </main>
  );
}
render(<Page />, document.getElementById('app')!);
// Für die Bildkontrolle einzelner Zeitpunkte
import('../src/features/pitch/pitch3d').then((api) => { (window as any).__muster = { api, film, PLAYS }; });
