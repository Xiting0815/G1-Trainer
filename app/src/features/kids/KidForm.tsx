import { useEffect, useState } from 'preact/hooks';
import { removeKid } from '../../logic/match';
import { navigate } from '../../router';
import { setPhoto } from '../../state/photos';
import { normKid } from '../../state/normalize';
import { state, uid, update } from '../../state/store';
import type { Kid } from '../../state/types';
import { Button, PageHead, Segmented, Toggle } from '../../ui/components';
import { todayIso } from '../../logic/plan';

const ageOf = (birth: string, now = new Date()) => {
  if (!birth) return null;
  const b = new Date(birth + 'T12:00:00'); let a = now.getFullYear() - b.getFullYear();
  if (now.getMonth() < b.getMonth() || (now.getMonth() === b.getMonth() && now.getDate() < b.getDate())) a--;
  return a;
};

export function KidForm({ id }: { id?: string }) {
  const old = id ? state.value.kids.find((k) => k.id === id) : undefined;
  const isNew = !old;
  const [name, setName] = useState(old?.name ?? '');
  const [year, setYear] = useState(old?.year ? String(old.year) : '');
  const [elig, setElig] = useState<'ja' | 'nein' | ''>(old ? (old.eligible ? 'ja' : 'nein') : '');
  const [pass, setPass] = useState(old?.passNr ?? '');
  const [birth, setBirth] = useState(old?.birthdate ?? '');
  const [note, setNote] = useState(old?.note ?? '');
  const [active, setActive] = useState(old?.active ?? true);
  const [err, setErr] = useState('');
  useEffect(() => { if (birth) setYear(birth.slice(0, 4)); }, [birth]);
  const y0 = new Date().getFullYear() - 2;
  const years = Array.from({ length: 9 }, (_, i) => String(y0 - i));
  if (year && !years.includes(year)) years.push(year);
  const submit = (e: Event) => {
    e.preventDefault();
    if (!name.trim()) return setErr('Bitte den Namen eintragen.');
    if (!year) return setErr('Bitte den Jahrgang wählen.');
    if (!elig) return setErr('Bitte auswählen, ob das Kind spielberechtigt ist.');
    const newId = old?.id ?? uid();
    const fields = { name: name.trim().slice(0, 80), year: +year, eligible: elig === 'ja', passNr: pass.replace(/[^0-9-]/g, '').slice(0, 20), birthdate: birth, note: note.trim(), active };
    const ok = update((s) => {
      const k = s.kids.find((x) => x.id === newId);
      if (k) { Object.assign(k, fields); if (!k.passNr) delete k.passNr; }
      else { const n = normKid({ id: newId, ...fields, createdAt: new Date().toISOString() }); if (n) s.kids.push(n); }
    });
    if (ok) navigate('#/kinder/' + newId);
  };
  const del = () => {
    if (!old || !confirm(`${old.name} endgültig löschen (mit Foto)? Nur ausblenden: „Aktiv im Team“ ausschalten, dann bleibt der Verlauf.`)) return;
    update((s) => removeKid(s, old.id, Date.now()));
    setPhoto(old.id, null);
    navigate('#/kinder');
  };
  const age = ageOf(birth);
  return (
    <form class="stack-l" onSubmit={submit} data-kid-form>
      <PageHead label={isNew ? 'Kinder' : old!.name} title={isNew ? 'Neues Kind' : 'Daten bearbeiten'} />
      <div class="field"><label for="kName">Name</label><input class="input" id="kName" value={name} onInput={(e) => setName((e.target as HTMLInputElement).value)} placeholder="Vorname Nachname" autocomplete="off" autoFocus={isNew} /></div>
      <div class="field"><label for="kYear">Jahrgang</label>
        <select class="input" id="kYear" value={year} onChange={(e) => setYear((e.target as HTMLSelectElement).value)}>
          <option value="">Bitte wählen</option>{years.map((y) => <option value={y}>{y}</option>)}
        </select></div>
      <div class="field" data-elig><label>Spielberechtigt?</label>
        <Segmented label="Spielberechtigt" value={elig} onChange={(v) => setElig(v)} options={[{ value: 'ja', label: 'Ja' }, { value: 'nein', label: 'Nein' }]} /></div>
      <div class="field"><label for="kPass">Passnummer (optional)</label>
        <input class="input" id="kPass" inputMode="numeric" value={pass} onInput={(e) => setPass((e.target as HTMLInputElement).value)} placeholder="z. B. 0821-5112" autocomplete="off" />
        <span class="soft small">Bleibt nur auf diesem Gerät, nicht in der geteilten Kinderliste.</span></div>
      <div class="field"><label for="kBirth">Geburtsdatum (optional)</label>
        <input class="input" id="kBirth" type="date" value={birth} max={todayIso()} onChange={(e) => setBirth((e.target as HTMLInputElement).value)} />
        {age != null && <span class="soft small">{age} Jahre · Jahrgang {birth.slice(0, 4)}</span>}</div>
      <div class="field"><label for="kNote">Allgemeine Notiz</label><textarea class="input" id="kNote" value={note} onInput={(e) => setNote((e.target as HTMLTextAreaElement).value)} placeholder="z. B. Allergie, Abholung durch Oma" /></div>
      {!isNew && <div class="row"><span class="grow">Aktiv im Team (erscheint in der Anwesenheit)</span><Toggle checked={active} onChange={setActive} label="Aktiv im Team" /></div>}
      {err && <p class="banner bad" role="alert">{err}</p>}
      <div class="row">
        {!isNew && <Button variant="danger" icon="trash" data-delete-kid onClick={del}>Löschen</Button>}
        <span class="grow" />
        <Button variant="ghost" onClick={() => history.back()}>Abbrechen</Button>
        <button type="submit" class="btn primary" data-save-kid>Speichern</button>
      </div>
    </form>
  );
}
