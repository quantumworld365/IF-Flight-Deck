/* IF Flight Deck service worker — GitHub Pages project-site aware. */
const CACHE_PREFIX = 'if-flight-deck-';
const CACHE_VERSION = 'v2';
const APP_CACHE = `${CACHE_PREFIX}${CACHE_VERSION}`;
const RUNTIME_CACHE = `${CACHE_PREFIX}runtime-${CACHE_VERSION}`;

function appUrl(path) {
  return new URL(path, self.registration.scope).href;
}

const APP_SHELL = [
  appUrl('./'),
  appUrl('index.html'),
  appUrl('manifest.json'),
  appUrl('airplane.png'),
  appUrl('icon.png'),
  appUrl('icon-192.png'),
  appUrl('dragon-studio-light-switch-382712.mp3'),
  appUrl('freesound_community-082499_thermal-receipt-print-amp-cut-48054.mp3'),
  appUrl('freesound_community-cash-drawer-and-receipt-105386.mp3'),
  appUrl('justsomesounds-click-sound-432501.mp3'),
  appUrl('soundshelfstudio-ui-click-deep-512211.mp3'),
  appUrl('tunetank.com_hi-tech-interface.wav'),
  appUrl('virtual_vibes-single-mouse-click-sound-hd-379373.mp3')
];

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(APP_CACHE);
    // A single optional asset failure should not prevent the worker installing.
    await Promise.allSettled(APP_SHELL.map(async url => {
      try {
        const response = await fetch(url, { cache: 'reload' });
        if (response.ok) await cache.put(url, response);
      } catch (_) { /* Network may be unavailable during installation. */ }
    }));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith(CACHE_PREFIX) &&
      key !== APP_CACHE && key !== RUNTIME_CACHE).map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  const scopeUrl = new URL(self.registration.scope);

  // App assets: cache-first for offline reliability; navigations refresh from network.
  if (url.origin === scopeUrl.origin && url.href.startsWith(self.registration.scope)) {
    event.respondWith((async () => {
      const cache = await caches.open(APP_CACHE);
      const cached = await cache.match(request);

      // Navigation is network-first so a new GitHub Pages deployment appears
      // promptly; the cached app shell remains the offline fallback.
      if (request.mode === 'navigate') {
        try {
          const response = await fetch(request);
          if (response.ok) await cache.put(request, response.clone());
          return response;
        } catch (_) {
          return cached || await cache.match(appUrl('index.html')) || Response.error();
        }
      }

      if (cached) return cached;
      const response = await fetch(request);
      if (response.ok) await cache.put(request, response.clone());
      return response;
    })());
    return;
  }

  // Cache Tailwind and Google Fonts after the first successful online load.
  if (url.hostname === 'cdn.tailwindcss.com' ||
      url.hostname === 'fonts.googleapis.com' ||
      url.hostname === 'fonts.gstatic.com') {
    const runtimeUpdate = caches.open(RUNTIME_CACHE).then(cache =>
      fetch(request).then(response => {
        if (response && (response.ok || response.type === 'opaque')) {
          cache.put(request, response.clone()).catch(() => {});
        }
        return response;
      })
    );
    event.waitUntil(runtimeUpdate.then(() => {}).catch(() => {}));
    event.respondWith((async () => {
      const cache = await caches.open(RUNTIME_CACHE);
      const cached = await cache.match(request);
      return cached || await runtimeUpdate;
    })());
  }
});
