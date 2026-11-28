import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';
import { createFirebaseServices } from './adapters/firebase';
import { App } from './App';
import { ServicesProvider } from './app/services';
import './ui/global.css';

// Composition root: l'únic lloc que sap que fem servir Firebase.
const services = createFirebaseServices();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ServicesProvider services={services}>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </ServicesProvider>
  </StrictMode>,
);
