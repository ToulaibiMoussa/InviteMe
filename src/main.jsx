import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import ErrorBoundary from './lib/ErrorBoundary.jsx';
import './index.css';

// createRoot remplace le contenu statique SEO de #root (index.html) par
// l'application interactive dès que le JavaScript est prêt. Les moteurs et
// assistants IA qui n'exécutent pas le JS lisent la version statique complète.
const container = document.getElementById('root');
createRoot(container).render(
  <React.StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </React.StrictMode>,
);
