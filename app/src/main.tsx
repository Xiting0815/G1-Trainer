import { render } from 'preact';
import './ui/theme.css';
import { App } from './app';
import { applyTheme } from './theme';

applyTheme('auto');
render(<App />, document.getElementById('app')!);
