import React from 'react';
import ReactDOM from 'react-dom/client';
import '@fontsource/cinzel';
import '@fontsource/inter';
import '@fontsource/jetbrains-mono';
import './index.css';
import App from './App';
import { ErrorBoundary } from './ui/components/ErrorBoundary';

declare global {
  interface Window {
    __APP_MOUNTED__?: boolean;
  }
}

window.__APP_MOUNTED__ = true;
const bootStatus = document.getElementById('boot-status');
if (bootStatus) bootStatus.remove();

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </React.StrictMode>,
);
