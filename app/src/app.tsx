import { Component, type ComponentChildren } from 'preact';
import { route, TABS } from './router';
import { Icon } from './ui/icons';
import { Button, Empty, PageHead } from './ui/components';
import { loadProblem, saveError } from './state/store';
import { photosAvailable } from './state/photos';
import { PlanList } from './features/plan/PlanList';
import { PlanNew } from './features/plan/PlanNew';
import { PlanView } from './features/plan/PlanView';
import { NavTimer, Timer } from './features/timer/Timer';
import { Today } from './features/today/Today';
import { ExerciseDetail, Library } from './features/exercises/Library';
import { KidList } from './features/kids/KidList';
import { KidProfile } from './features/kids/KidProfile';
import { KidForm } from './features/kids/KidForm';
import { Finish } from './features/plan/Finish';
import { MatchList } from './features/match/MatchList';
import { Season } from './features/season/Season';
import { ChallengeList, ChallengeRecord } from './features/challenges/Challenges';
import { BoardEditor, BoardList } from './features/board/Board';
import { More } from './features/more/More';
import { DataPage } from './features/more/DataPage';
import { ChantsPage } from './features/more/ChantsPage';
import { UpdateBanner } from './features/more/UpdateBanner';
import { MatchForm } from './features/match/MatchForm';
import { MatchView } from './features/match/MatchView';
import { MatchLive } from './features/match/MatchLive';
import { MatchSummary } from './features/match/MatchSummary';

function Placeholder({ title }: { title: string }) {
  return <><PageHead title={title} /><Empty icon="info" title="Kommt gleich" /></>;
}

function Page() {
  const r = route.value;
  const [tab, a] = r.path;
  if (tab === 'timer') return <Timer />;
  if (r.tab === 'heute') return <Today />;
  if (tab === 'planen' || r.tab === 'planen') {
    if (a === 'neu') return <PlanNew />;
    if (a === 'saison') return <Season />;
    if (a === 'uebungen') return r.path[2] ? <ExerciseDetail id={r.path[2]} /> : <Library />;
    if (a && r.path[2] === 'abschluss') return <Finish id={a} />;
    if (a && a !== 'uebungen' && a !== 'saison') return <PlanView id={a} />;
    if (!a) return <PlanList />;
  }
  if (r.tab === 'kinder') {
    if (a === 'challenges') return r.path[2] ? <ChallengeRecord id={r.path[2]} /> : <ChallengeList />;
    if (!a) return <KidList />;
    if (a === 'neu') return <KidForm />;
    return r.path[2] === 'bearbeiten' ? <KidForm id={a} /> : <KidProfile id={a} />;
  }
  if (r.tab === 'spiele') {
    if (!a) return <MatchList />;
    if (a === 'neu') return <MatchForm />;
    if (a === 'taktik') return r.path[2] ? <BoardEditor id={r.path[2]} /> : <BoardList />;
    if (r.path[2] === 'live') return <MatchLive id={a} />;
    if (r.path[2] === 'auswertung') return <MatchSummary id={a} />;
    return r.path[2] === 'bearbeiten' ? <MatchForm id={a} /> : <MatchView id={a} />;
  }
  if (r.tab === 'mehr') {
    if (a === 'daten') return <DataPage />;
    if (a === 'rufe') return <ChantsPage />;
    return <More />;
  }
  return <Placeholder title={TABS.find((t) => t.key === r.tab)!.label} />;
}

/** Fehlergrenze: Ein Fehler auf einer Seite legt nicht die ganze App lahm */
class Guard extends Component<{ children: ComponentChildren }, { err: boolean }> {
  state = { err: false };
  componentDidCatch(e: unknown) { console.error(e); this.setState({ err: true }); }
  render() {
    if (!this.state.err) return this.props.children;
    return (
      <Empty icon="alert" title="Etwas ist schiefgelaufen" data-crash>
        <p class="soft">Deine Daten sind gespeichert. Lade die Seite neu oder geh zurück zur Startseite.</p>
        <div class="row"><Button variant="primary" onClick={() => location.reload()}>Neu laden</Button><Button variant="secondary" href="#/heute" onClick={() => this.setState({ err: false })}>Zur Startseite</Button></div>
      </Empty>
    );
  }
}

export function App() {
  const r = route.value;
  return (
    <div class="shell">
      <nav class="nav" aria-label="Hauptnavigation">
        {TABS.map((t) => (
          <a href={'#/' + t.key} data-tab={t.key} aria-current={r.tab === t.key ? 'page' : undefined}>
            <span class="navpill"><Icon name={t.key} /></span>{t.label}
          </a>
        ))}
        <NavTimer />
      </nav>
      <main class="main">
        {loadProblem.value && <div class="banner bad" role="alert" data-load-problem><Icon name="alert" /><span>{loadProblem.value}</span></div>}
        {saveError.value && <div class="banner bad" role="alert" data-save-error><Icon name="alert" /><span>{saveError.value}</span></div>}
        {r.tab !== 'mehr' && <UpdateBanner />}
        {!photosAvailable.value && (r.tab === 'kinder' || r.path[1] === 'taktik') && <div class="banner" role="status" data-photo-problem><Icon name="info" /><span>Fotos und Taktik-Vorlagen können auf diesem Gerät gerade nicht gespeichert werden (privater Modus oder Speicher voll). Alles andere wird gespeichert.</span></div>}
        <Guard key={r.path.join('/')}><Page /></Guard>
      </main>
    </div>
  );
}
