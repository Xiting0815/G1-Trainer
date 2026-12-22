import { render } from 'preact';
import './ui/theme.css';
import { App } from './app';
import { applyTheme } from './theme';
import { init, state } from './state/store';
import { initUpdates } from './features/more/updates';

applyTheme('auto');
init().finally(() => {
  applyTheme(state.value.settings.theme);
  render(<App />, document.getElementById('app')!);
  initUpdates();
});
