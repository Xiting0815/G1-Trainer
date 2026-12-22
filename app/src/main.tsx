import { render } from 'preact';
import './ui/theme.css';
import { App } from './app';
import { applyTheme } from './theme';
import { init, state } from './state/store';

applyTheme('auto');
init().finally(() => {
  applyTheme(state.value.settings.theme);
  render(<App />, document.getElementById('app')!);
});
