import '@toeverything/theme/style.css';
import '@toeverything/theme/fonts.css';
import './styles/app.css';

import { I18nProvider } from '@thinkboard/i18n/react';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import { App } from './App.js';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <I18nProvider>
      <App />
    </I18nProvider>
  </StrictMode>
);
