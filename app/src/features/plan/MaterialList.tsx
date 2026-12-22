import { MATERIAL, matLabel, type MaterialKey } from '../../content';
import { Chip } from '../../ui/components';
import { packList } from '../../logic/plan';
import type { Plan, State } from '../../state/types';

/** Mitnehmliste mit Mengen */
export function PackList({ plan, s, count }: { plan: Plan; s: State; count: number }) {
  const pack = packList(plan, s);
  return (
    <section class="card" data-pack>
      <div class="row between"><h3>Mitnehmen</h3><span class="soft small">für {count} Kinder</span></div>
      <ul class="pack">
        {pack.map(([m, v]) => <li><b class="num">{v}</b> {matLabel(m)}</li>)}
        {!isSoloPack(plan) && <li>Leibchen in 3 Farben</li>}
      </ul>
    </section>
  );
}
const isSoloPack = (p: Plan) => p.mode === 'solo';

/** Auswahl, welches Material vorhanden ist */
export function MaterialPicker({ value, onChange }: { value: MaterialKey[]; onChange: (v: MaterialKey[]) => void }) {
  const set = new Set(value);
  return (
    <div class="chips" data-material>
      {MATERIAL.map((m) => (
        <Chip active={set.has(m.key)} data-mat={m.key} onClick={() => onChange(set.has(m.key) ? value.filter((x) => x !== m.key) : [...value, m.key])}>{m.label}</Chip>
      ))}
    </div>
  );
}
