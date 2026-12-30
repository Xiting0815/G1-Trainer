import { matLabel, techLabel, type Exercise } from '../../content';
import { Chip } from '../../ui/components';
import { Icon } from '../../ui/icons';
import { state, update } from '../../state/store';
import { Ablauf } from '../pitch/Ablauf';
import { SketchView } from './SketchView';
import { LegacyAnimation } from './LegacyAnimation';

export const roleLabel = (ex: Exercise) => (ex.funino ? (ex.funino.type === 'lernen' ? `Funino lernen · Schritt ${ex.funino.step}` : 'Funino spielen') : ex.phase === 'aufwaermen' ? 'Aufwärmen / Station' : 'Station');

export function Visual({ ex, compact }: { ex: Exercise; compact?: boolean }) {
  if (ex.sketch) return compact ? <SketchView sketch={ex.sketch} compact /> : <Ablauf key={ex.id} ex={ex} />;
  if (ex.animation) return <LegacyAnimation animation={ex.animation} autoplay={!compact} />;
  return null;
}

export function FavButton({ id }: { id: string }) {
  const fav = state.value.favorites.includes(id);
  return (
    <button type="button" class={'fav' + (fav ? ' on' : '')} aria-pressed={fav ? 'true' : 'false'} aria-label={fav ? 'Aus Favoriten entfernen' : 'Als Favorit merken'} data-fav={id}
      onClick={(e) => { e.preventDefault(); update((s) => { s.favorites = fav ? s.favorites.filter((x) => x !== id) : [...s.favorites, id]; }); }}>
      <Icon name="star" />
    </button>
  );
}

/** Übungskarte: compact = Listenzeile, sonst voller Steckbrief */
export function ExerciseCard({ exercise: ex, compact }: { exercise: Exercise; compact?: boolean }) {
  if (compact) {
    return (
      <a class="ex-item" href={'#/planen/uebungen/' + ex.id} data-ex-item={ex.id} data-tech={ex.tech.join(',')}>
        <div class="ex-thumb"><Visual ex={ex} compact /></div>
        <div class="grow">
          <div class="soft small">{roleLabel(ex)}</div>
          <b class="ex-name">{ex.name}</b>
          <div class="soft small">{ex.tech.map(techLabel).join(' · ')} · Aufbau {ex.setupMin} min · {ex.venue.map((v) => (v === 'halle' ? 'Halle' : 'draußen')).join('/')}</div>
        </div>
        <FavButton id={ex.id} />
      </a>
    );
  }
  const calls = ex.calls?.length ? ex.calls : ex.tips;
  return (
    <article class="stack-l ex-card" data-ex-card={ex.id}>
      <div class="chips" data-steckbrief>
        {ex.tech.map((t) => <Chip active>{techLabel(t)}</Chip>)}
        <Chip>Aufbau {ex.setupMin} min</Chip>
        <Chip>{ex.players[0]}–{ex.players[1]} Kinder</Chip>
        <Chip>{ex.duration} min</Chip>
        {ex.material.map((m) => <Chip>{matLabel(m)}</Chip>)}
      </div>
      <Visual ex={ex} />
      {(ex as any).short && <p class="ex-short">{(ex as any).short}</p>}
      <section><h3>Aufbau</h3><p class="soft">{ex.setup}</p></section>
      <section><h3>Ablauf</h3><ol class="ex-steps">{ex.steps.map((s) => <li>{s}</li>)}</ol></section>
      {calls.length > 0 && <section><h3>Zurufe</h3><ul class="ex-calls">{calls.map((c) => <li>{c}</li>)}</ul></section>}
      <details class="card flat"><summary class="summary">Geschichte für die Kinder</summary><p style={{ marginTop: '8px' }}>{ex.story}</p></details>
      <div class="var-grid">
        <div class="card flat"><div class="label">Leichter</div><p>{ex.easier}</p></div>
        <div class="card flat"><div class="label">Schwerer</div><p>{ex.harder}</p></div>
      </div>
      {ex.source && <p class="soft small">Quelle: {ex.source}</p>}
    </article>
  );
}
