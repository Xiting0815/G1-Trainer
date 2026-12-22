import { useState } from 'preact/hooks';
import { CHANT_END, CHANT_START } from '../../content/rituals';
import { state, update } from '../../state/store';
import { Button, PageHead } from '../../ui/components';

function ChantEdit({ k, label, def }: { k: 'chantStart' | 'chantEnd'; label: string; def: string }) {
  const cur = state.value.settings[k] || def;
  const [v, setV] = useState(cur);
  const [msg, setMsg] = useState('');
  const save = (text: string) => { update((s) => { s.settings[k] = text === def ? undefined : text.slice(0, 600); }); setV(text); setMsg('Gespeichert.'); };
  return (
    <section class="card stack" data-chant={k}>
      <h2>{label}</h2>
      <textarea class="input" rows={6} value={v} onInput={(e) => { setV((e.target as HTMLTextAreaElement).value); setMsg(''); }} />
      <div class="row">
        <Button variant="primary" data-save-chant disabled={v === cur || !v.trim()} onClick={() => save(v.trim())}>Speichern</Button>
        <Button variant="ghost" data-reset-chant disabled={cur === def && v === def} onClick={() => save(def)}>Zurücksetzen</Button>
        {msg && <span class="soft small" role="status">{msg}</span>}
      </div>
    </section>
  );
}

export function ChantsPage() {
  return (
    <div class="stack-l">
      <PageHead label="Mehr" title="Rufe" />
      <p class="soft">Erscheinen im Timer bei Begrüßung und Abschlusskreis. Eine Zeile pro Ruf.</p>
      <ChantEdit k="chantStart" label="Begrüßung" def={CHANT_START} />
      <ChantEdit k="chantEnd" label="Abschluss" def={CHANT_END} />
    </div>
  );
}
