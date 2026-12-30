import { useState } from 'preact/hooks';
import { ACTIVE, byId, TECH, type DrillArea, type TechArea } from '../../content';
import { drillById, DRILLS } from '../../content/drills';
import { AreaPick, DrillDetail, DrillList } from '../drills/Einzel';
import { Button, Chip, Empty, PageHead, Segmented } from '../../ui/components';
import { state } from '../../state/store';
import { ExerciseCard, FavButton, roleLabel } from './ExerciseCard';

type Role = 'station' | 'lernen' | 'spiel';
const ui = { drill: null as DrillArea | null, tech: null as TechArea | null, venue: 'alle' as 'alle' | 'halle' | 'draussen', quick: false, role: null as Role | null, fav: false, q: '' };

export function Library() {
  const [f, setF] = useState({ ...ui });
  const set = (p: Partial<typeof ui>) => { Object.assign(ui, p); setF({ ...ui }); };
  const favs = new Set(state.value.favorites);
  const q = f.q.trim().toLowerCase();
  const list = ACTIVE.filter((ex) =>
    (!f.tech || ex.tech.includes(f.tech)) &&
    (f.venue === 'alle' || ex.venue.includes(f.venue)) &&
    (!f.quick || ex.setupMin <= 2) &&
    (!f.role || (f.role === 'station' ? !ex.funino : ex.funino?.type === f.role)) &&
    (!f.fav || favs.has(ex.id)) &&
    (!q || (ex.name + ' ' + ((ex as any).short || '')).toLowerCase().includes(q)));
  return (
    <div class="stack-l">
      <PageHead label="Planen" title="Übungen"><Button variant="ghost" icon="left" href="#/planen">Zurück</Button></PageHead>
      <Segmented label="Art" value={f.drill ? 'einzel' : 'gruppe'} onChange={(v) => set({ drill: v === 'gruppe' ? null : f.drill || 'ballgefuehl' })} options={[{ value: 'gruppe', label: 'Gruppe' }, { value: 'einzel', label: 'Einzeln' }]} />
      {f.drill && <><AreaPick value={f.drill} onChange={(a) => set({ drill: a })} /><div class="soft small">{DRILLS.filter((d) => d.area === f.drill).length} Einzelübungen</div><DrillList area={f.drill} /></>}
      {!f.drill && <>
      <input class="input" type="search" placeholder="Übung suchen" value={f.q} onInput={(e) => set({ q: (e.target as HTMLInputElement).value })} />
      <div class="stack">
        <div class="chips">{TECH.map((t) => <Chip active={f.tech === t.key} data-filter-tech={t.key} onClick={() => set({ tech: f.tech === t.key ? null : t.key })}>{t.short}</Chip>)}</div>
        <Segmented label="Ort" value={f.venue} onChange={(v) => set({ venue: v })} options={[{ value: 'alle', label: 'Alle' }, { value: 'halle', label: 'Halle' }, { value: 'draussen', label: 'Draußen' }]} />
        <div class="chips">
          <Chip active={f.quick} onClick={() => set({ quick: !f.quick })}>Aufbau ≤ 2 min</Chip>
          {([['station', 'Station'], ['lernen', 'Funino lernen'], ['spiel', 'Funino spielen']] as [Role, string][]).map(([k, l]) => <Chip active={f.role === k} data-filter-role={k} onClick={() => set({ role: f.role === k ? null : k })}>{l}</Chip>)}
          <Chip active={f.fav} onClick={() => set({ fav: !f.fav })}>Favoriten</Chip>
        </div>
      </div>
      <div class="soft small">{list.length} Übungen</div>
      {list.length ? <div class="ex-list">{list.map((ex) => <ExerciseCard exercise={ex} compact />)}</div> : <Empty icon="info" title="Keine Übung passt" text="Filter lockern." />}
      </>}
    </div>
  );
}

export function ExerciseDetail({ id }: { id: string }) {
  if (drillById(id)) return <DrillDetail id={id} />;
  const ex = byId(id);
  if (!ex) return <><PageHead title="Übung" /><Empty icon="alert" title="Übung nicht gefunden"><Button href="#/planen/uebungen">Zur Übersicht</Button></Empty></>;
  return (
    <div class="stack-l">
      <PageHead label={roleLabel(ex)} title={ex.name}><FavButton id={ex.id} /></PageHead>
      <ExerciseCard exercise={ex} />
      <Button variant="secondary" icon="left" onClick={() => history.back()}>Zurück</Button>
    </div>
  );
}
