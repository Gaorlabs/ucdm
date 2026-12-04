import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { registerSW } from 'virtual:pwa-register';

// Registro automático del Service Worker con actualización fluida
registerSW({
  immediate: true,
  onNeedRefresh() {
    console.log('[PWA] Nueva versión disponible');
  },
  onOfflineReady() {
    console.log('[PWA] Aplicación lista para funcionar 100% offline');
  },
});

createRoot(document.getElementById('root')!).render(<App />);
