import { useState } from 'preact/hooks';
import { backupInfo, exportFull, exportKids, hasBackup, importFile, markExported, resetAll, restoreBackup } from '../../state/backup';
import { shareFile } from '../../logic/share';
import { todayIso } from '../../logic/plan';
import { Button, PageHead, Sheet } from '../../ui/components';

export function DataPage() {
  const [msg, setMsg] = useState<{ text: string; bad?: boolean } | null>(null);
  const [busy, setBusy] = useState(false);
  const [reset, setReset] = useState<0 | 1 | 2>(0);
  const [restoreOpen, setRestoreOpen] = useState(false);
  const run = async (fn: () => Promise<string>) => {
    setBusy(true);
    try { setMsg({ text: await fn() }); } catch (e) { setMsg({ text: (e as Error).message, bad: true }); }
    setBusy(false);
  };
  const json = (t: string) => new Blob([t], { type: 'application/json' });
  const shareFull = () => run(async () => {
    const r = await shareFile(json(await exportFull()), `g1-trainer-sicherung-${todayIso()}.json`, 'G1 Trainer Sicherung');
    if (r === 'cancelled') return 'Abgebrochen – keine Sicherung erstellt.';
    markExported();
    return r === 'shared' ? 'Sicherung geteilt.' : 'Sicherungsdatei gespeichert.';
  });
  const shareKids = () => run(async () => {
    const r = await shareFile(json(exportKids()), `g1-kinderliste-${todayIso()}.json`, 'G1 Kinderliste');
    if (r === 'cancelled') return 'Abgebrochen.';
    return (r === 'shared' ? 'Kinderliste geteilt.' : 'Kinderliste gespeichert.') + ' Ohne Fotos und Passnummern.';
  });
  const onFile = (e: Event) => {
    const f = (e.target as HTMLInputElement).files?.[0];
    (e.target as HTMLInputElement).value = '';
    if (!f) return;
    if (f.size > 25e6) { setMsg({ text: 'Datei ist zu groß (über 25 MB).', bad: true }); return; }
    run(async () => {
      const r = await importFile(await f.text());
      if (r.kind === 'full' && (r.photosFailed || r.boardsFailed)) throw new Error('Sicherung eingespielt, aber nicht vollständig: ' + [r.photosFailed && `${r.photosFailed} ${r.photosFailed === 1 ? 'Foto fehlt' : 'Fotos fehlen'}`, r.boardsFailed && 'die Taktik-Vorlagen wurden nicht übernommen'].filter(Boolean).join(', ') + '. Vermutlich ist der Speicher voll.');
      if (r.kind === 'full') return 'Sicherung eingespielt. Der vorherige Stand liegt als Sicherung bereit.';
      const parts = [`${r.added} neu`, `${r.updated} aktualisiert`];
      if (r.skipped) parts.push(`${r.skipped} übersprungen (G2)`);
      return `Kinderliste: ${parts.join(', ')}.` + (r.noElig?.length ? ` Ohne Angabe zur Spielberechtigung: ${r.noElig.join(', ')}.` : '');
    });
  };
  const bak = backupInfo();
  return (
    <div class="stack-l" data-data-page>
      <PageHead label="Mehr" title="Daten" />
      {msg && <p class={'banner' + (msg.bad ? ' bad' : '')} role="status" data-import-msg>{msg.text}</p>}
      <section class="card stack">
        <h2>Sichern</h2>
        <p class="soft small" style={{ margin: 0 }}>Die Sicherungsdatei enthält Kinder mit Fotos und Passnummern, Trainings, Spieltage, Saisonplan, Challenges und Taktik-Vorlagen. Lege sie an einem sicheren Ort ab.</p>
        <Button variant="primary" icon="share" data-export-full disabled={busy} onClick={shareFull}>Sicherung teilen</Button>
        <p class="soft small" style={{ margin: 0 }}>Die Kinderliste ist für die anderen Trainer: Namen, Geburtsdatum, Spielberechtigung, Bewertungen mit Verlauf und Notizen, ohne Fotos und Passnummern.</p>
        <Button variant="secondary" icon="kinder" data-export-kids disabled={busy} onClick={shareKids}>Kinderliste teilen</Button>
      </section>
      <section class="card stack" data-import>
        <h2>Einspielen</h2>
        <p class="soft small" style={{ margin: 0 }}>Sicherungsdatei oder Kinderliste wählen. Vorher legt die App automatisch eine Sicherung an.</p>
        <label class="btn secondary" style={{ alignSelf: 'start' }}><input type="file" accept=".json,application/json" hidden onChange={onFile} />Datei wählen</label>
        {hasBackup() && <Button variant="ghost" icon="undo" data-restore onClick={() => setRestoreOpen(true)}>Sicherung vom {bak ? new Date(bak).toLocaleString('de-DE', { dateStyle: 'short', timeStyle: 'short' }) : '–'} wiederherstellen</Button>}
      </section>
      <section class="card stack">
        <h2>Alles löschen</h2>
        <p class="soft small" style={{ margin: 0 }}>Löscht Kinder, Trainings, Spieltage, Fotos und Taktik-Vorlagen auf diesem Gerät.</p>
        <Button variant="danger" icon="trash" data-reset onClick={() => setReset(1)}>Alles löschen …</Button>
      </section>
      <Sheet open={restoreOpen} onClose={() => setRestoreOpen(false)} title="Sicherung wiederherstellen?">
        <div class="stack">
          <p>Die Sicherung ersetzt den aktuellen Stand. Der aktuelle Stand wird dabei zur neuen Sicherung, du kannst also zurückwechseln.</p>
          <Button variant="primary" data-restore-ok onClick={() => { setRestoreOpen(false); run(async () => { restoreBackup(); return 'Sicherung wiederhergestellt.'; }); }}>Wiederherstellen</Button>
        </div>
      </Sheet>
      <Sheet open={reset > 0} onClose={() => setReset(0)} title="Alles löschen?">
        <div class="stack" data-reset-sheet>
          <p>Die Daten der alten App bleiben unberührt.</p>
          {reset === 1 && <>
            <p>Die App legt vorher automatisch eine Sicherung auf diesem Gerät an. Für den Notfall zusätzlich eine Sicherungsdatei teilen.</p>
            <Button variant="secondary" data-reset-1 onClick={() => setReset(2)}>Ja, weiter</Button>
          </>}
          {reset === 2 && <>
            <p><b>Wirklich alle Kinder, Trainings, Spieltage, Fotos und Vorlagen löschen?</b></p>
            <Button variant="danger" data-reset-2 onClick={() => { setReset(0); run(async () => { await resetAll(); return 'Alles gelöscht. Kinder, Trainings und Spieltage holst du über „Sicherung wiederherstellen“ zurück, Fotos und Taktik-Vorlagen nur aus einer Sicherungsdatei.'; }); }}>Endgültig löschen</Button>
          </>}
          <Button variant="ghost" onClick={() => setReset(0)}>Abbrechen</Button>
        </div>
      </Sheet>
    </div>
  );
}
