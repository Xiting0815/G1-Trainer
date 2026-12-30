import { useEffect, useState } from 'preact/hooks';
import type { Exercise } from '../../content';
import { SketchView } from '../exercises/SketchView';

type Mod = { View: typeof import('./PitchView').PitchView; playFor: typeof import('../../content/plays').playFor };
let mod: Mod | null = null, loading: Promise<Mod> | null = null;
const load = () => (loading ||= Promise.all([import('./PitchView'), import('../../content/plays')]).then(([v, p]) => (mod = { View: v.PitchView, playFor: p.playFor })).catch((e) => { loading = null; throw e; }));

/** 3D-Ablauf einer Übung, wird erst bei Bedarf geladen; klappt das nicht, bleibt die Skizze */
export function Ablauf({ ex }: { ex: Exercise }) {
  const [m, setM] = useState<Mod | null>(mod), [failed, setFailed] = useState(false);
  useEffect(() => { let live = true; if (!m) load().then((x) => { if (live) setM(x); }, () => { if (live) setFailed(true); }); return () => { live = false; }; }, []);
  if (!ex.sketch) return null;
  if (!m && !failed) return <figure class="pitch" aria-busy="true"><div class="dr-stage"><div class="pt-canvas" /></div></figure>;
  const play = m?.playFor(ex.id);
  return m && play ? <m.View key={ex.id} play={play} sketch={ex.sketch} name={ex.name} /> : <SketchView sketch={ex.sketch} />;
}

/** Zum Aufklappen im Timer; der Ablauf läuft nur, solange er offen ist */
export function AblaufKlappe({ ex, open, onToggle }: { ex: Exercise; open: boolean; onToggle: () => void }) {
  if (!ex.sketch) return null;
  return <div class="pt-klappe"><button type="button" class="pt-auf" data-ablauf={ex.id} aria-expanded={open ? 'true' : 'false'} onClick={onToggle}>{open ? 'Animation ausblenden' : 'Animation zeigen'}</button>{open && <Ablauf key={ex.id} ex={ex} />}</div>;
}
