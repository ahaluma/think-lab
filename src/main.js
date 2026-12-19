import '@fontsource-variable/fredoka';
import './ui/app.js';

// Offline: the service worker caches the game on the first visit (only in the built game).
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));
}
