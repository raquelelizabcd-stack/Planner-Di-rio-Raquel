import { cleanLegacyCredentialCaches } from './lib/credentialSafety';
import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

try { cleanLegacyCredentialCaches(localStorage); } catch { /* Browser storage unavailable. */ }

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
