import './shareBoot';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import { App } from './app/App';
import './styles/global.css';
import { db } from './data/db';
import { ensureSeed } from './features/morceaux/songs';

registerSW({ immediate: true });
void ensureSeed(db);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
