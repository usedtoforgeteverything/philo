// Rappels par Web Push (décision de Conatus du 2026-12-02, SPEC §5.3). Importé
// dans le service worker généré par vite-plugin-pwa (`workbox.importScripts`).
//
// Le push porte un texte générique — « C’est l’heure de réviser. » —, rien de
// la progression ni du contenu ; sans charge, le texte par défaut sert. Le
// toucher ouvre l'Étude : la fenêtre déjà ouverte reçoit un message, sinon
// l'app s'ouvre sur `?ouvrir=parcours` (config/rappels.ts).
const TEXTE = 'C’est l’heure de réviser.';

self.addEventListener('push', (e) => {
  let corps = TEXTE;
  try {
    corps = (e.data && e.data.text()) || TEXTE;
  } catch {
    // Une charge illisible : le texte par défaut.
  }
  e.waitUntil(
    self.registration.showNotification('Philo', {
      body: corps,
      tag: 'rappel',
      icon: new URL('icons/icon-192.png', self.registration.scope).href,
    }),
  );
});

self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const cible = new URL('?ouvrir=parcours', self.registration.scope).href;
  e.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((fenetres) => {
      const ouverte = fenetres.find((f) => typeof f.focus === 'function');
      if (!ouverte) return self.clients.openWindow(cible);
      ouverte.postMessage({ ouvrir: 'parcours' });
      return ouverte.focus();
    }),
  );
});
