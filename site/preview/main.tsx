/**
 * Einstieg der Vorschau (Vite). Die eigentliche App liegt in src/shell/preview.
 */
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from '@shell/App';
import { startRouter } from '@shell/router';
import '@/styles/globals.css';

startRouter();

const container = document.getElementById('root');
if (container) {
  createRoot(container).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
}
