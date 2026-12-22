import { useState } from 'preact/hooks';
import { Button } from '../../ui/components';
import { APP_VERSION } from '../../version';
import { applyUpdate, checkUpdate, dismissed, waiting } from './updates';

export function UpdateBanner({ force }: { force?: boolean }) {
  const w = waiting.value;
  if (!w || (dismissed.value && !force)) return null;
  return (
    <section class="update-banner card stack" role="status" data-update-banner>
      <b>Neue Version{w.version ? ' ' + w.version : ''} bereit</b>
      {w.items.length > 0 && <ul class="t-tips">{w.items.map((t) => <li>{t}</li>)}</ul>}
      <div class="row">
        <Button variant="primary" data-apply-update onClick={applyUpdate}>Aktivieren</Button>
        {!force && <Button variant="ghost" data-dismiss-update onClick={() => { dismissed.value = true; }}>Später</Button>}
      </div>
      <span class="soft small">Deine Daten bleiben erhalten, ein laufender Timer auch.</span>
    </section>
  );
}

export function UpdateCheck() {
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  if (waiting.value) return <UpdateBanner force />;
  return (
    <div class="row">
      <Button variant="secondary" icon="refresh" data-check-update disabled={busy} onClick={async () => {
        setBusy(true); setMsg('Suche …');
        const r = await checkUpdate();
        setBusy(false);
        setMsg(r === 'none' ? `Die App ist aktuell (Version ${APP_VERSION}).` : r === 'error' ? 'Keine Verbindung oder nicht installiert – später nochmal versuchen.' : '');
      }}>Nach Updates suchen</Button>
      {msg && <span class="soft small" role="status" data-update-msg>{msg}</span>}
    </div>
  );
}
