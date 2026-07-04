import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { useApp } from './store';
import './styles/theme.css';
import './styles/ui.css';

// Apply the persisted / preferred theme before the first paint.
document.documentElement.dataset.theme = useApp.getState().theme;

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
