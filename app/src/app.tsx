import { route, TABS } from './router';
import { Icon } from './ui/icons';
import { Empty, PageHead } from './ui/components';

function Placeholder({ title }: { title: string }) {
  return <><PageHead title={title} /><Empty icon="info" title="Kommt gleich" /></>;
}

export function App() {
  const r = route.value;
  const page = <Placeholder title={TABS.find((t) => t.key === r.tab)!.label} />;
  return (
    <div class="shell">
      <nav class="nav" aria-label="Hauptnavigation">
        {TABS.map((t) => (
          <a href={'#/' + t.key} data-tab={t.key} aria-current={r.tab === t.key ? 'page' : undefined}>
            <span class="navpill"><Icon name={t.key} /></span>{t.label}
          </a>
        ))}
      </nav>
      <main class="main">{page}</main>
    </div>
  );
}
