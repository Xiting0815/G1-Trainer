import { useState } from 'preact/hooks';
import { techLabel } from '../../content';
import { attendanceRate } from '../../logic/rating';
import { state } from '../../state/store';
import type { Kid } from '../../state/types';
import { Button, Chip, Empty, PageHead } from '../../ui/components';
import { KidAvatar } from './KidAvatar';
import { RateSheet } from './RateSheet';

type F = 'alle' | 'ja' | 'nein' | 'unrated';
const ui = { f: 'alle' as F };

function KidRow({ kid }: { kid: Kid }) {
  const s = state.value, rate = attendanceRate(s, kid.id);
  return (
    <a class={'kid-row' + (kid.active ? '' : ' off')} href={'#/kinder/' + kid.id} data-kid={kid.id}>
      <KidAvatar kid={kid} size={44} />
      <span class="grow">
        <b class="kid-name">{kid.name}</b>
        <span class="soft small db">{[kid.year ? 'Jg. ' + kid.year : '', kid.eligible ? '' : 'nicht spielberechtigt', kid.ratings ? '' : 'nicht bewertet'].filter(Boolean).join(' · ') || '\u00a0'}</span>
      </span>
      {kid.goal && kid.goal.status === 'offen' && <span class="chip on small-chip" title="Förderziel">{techLabel(kid.goal.area)}</span>}
      {rate != null && <span class="soft small tnum">{rate} %</span>}
    </a>
  );
}

export function KidList() {
  const [f, setF] = useState(ui.f);
  const [rating, setRating] = useState(false);
  const all = state.value.kids;
  const active = all.filter((k) => k.active), inactive = all.filter((k) => !k.active);
  const unrated = active.filter((k) => !k.ratings);
  const nElig = active.filter((k) => k.eligible).length;
  const list = active.filter((k) => f === 'alle' || (f === 'ja' ? k.eligible : f === 'nein' ? !k.eligible : !k.ratings));
  const years = [...new Set(list.map((k) => k.year || 0))].sort((a, b) => b - a);
  const pick = (v: F) => { ui.f = v; setF(v); };
  if (!all.length) return (
    <>
      <PageHead title="Kinder" />
      <Empty icon="kinder" title="Noch keine Kinder" text="Lege das erste Kind an oder importiere die Kinderliste unter Mehr.">
        <Button variant="primary" icon="plus" href="#/kinder/neu">Kind anlegen</Button>
      </Empty>
    </>
  );
  return (
    <div class="stack-l">
      <PageHead label={`${active.length} aktiv`} title="Kinder">
        <Button variant="secondary" icon="medal" href="#/kinder/challenges" data-challenges-link aria-label="Challenges" />
        {unrated.length > 0 && <Button variant="secondary" icon="star" onClick={() => setRating(true)} data-rate-all>Bewerten</Button>}
        <Button variant="primary" icon="plus" href="#/kinder/neu" aria-label="Kind anlegen">Kind</Button>
      </PageHead>
      <div class="chips">
        <Chip active={f === 'alle'} onClick={() => pick('alle')}>Alle {active.length}</Chip>
        <Chip active={f === 'ja'} onClick={() => pick('ja')}>Spielberechtigt {nElig}</Chip>
        <Chip active={f === 'nein'} onClick={() => pick('nein')}>Nicht spielberechtigt {active.length - nElig}</Chip>
        {unrated.length > 0 && <Chip active={f === 'unrated'} onClick={() => pick('unrated')}>Nicht bewertet {unrated.length}</Chip>}
      </div>
      {list.length === 0 && <Empty icon="info" title="Kein Kind passt zum Filter" />}
      {years.map((y) => {
        const ks = list.filter((k) => (k.year || 0) === y);
        return (
          <section class="stack">
            {years.length > 1 && <h3 class="label">{y ? 'Jahrgang ' + y : 'Ohne Jahrgang'} · {ks.length}</h3>}
            <div class="kid-list">{ks.map((k) => <KidRow kid={k} />)}</div>
          </section>
        );
      })}
      {inactive.length > 0 && (
        <details class="card flat"><summary class="summary">Inaktiv ({inactive.length})</summary>
          <div class="kid-list" style={{ marginTop: '10px' }}>{inactive.map((k) => <KidRow kid={k} />)}</div></details>
      )}
      <RateSheet open={rating} onClose={() => setRating(false)} kidIds={unrated.map((k) => k.id)} title="Noch nicht bewertet" />
    </div>
  );
}
