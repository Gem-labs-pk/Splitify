const CACHE_NAME = 'splitify-v12-warm-pastel';
const LOCAL_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './icon.png'
];
const CDN_ASSETS = [
  'https://cdn.tailwindcss.com',
  'https://unpkg.com/lucide@latest',
  'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css',
  'https://fonts.googleapis.com/css2?family=Nunito:wght@600;700;800;900&family=Plus+Jakarta+Sans:wght@500;600;700;800&family=JetBrains+Mono:wght@600;700&display=swap'
];

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then(async (cache) => {
      await cache.addAll(LOCAL_ASSETS);
      await Promise.allSettled(
        CDN_ASSETS.map((url) =>
          fetch(url, { mode: 'cors' })
            .then((res) => {
              if (res && (res.ok || res.type === 'opaque')) {
                return cache.put(url, res);
              }
            })
            .catch(() => {
              return fetch(url, { mode: 'no-cors' })
                .then((res) => cache.put(url, res))
                .catch(() => {});
            })
        )
      );
    })
  );
});

function shouldBypassCache(requestUrl) {
  const url = new URL(requestUrl);
  const href = url.href;

  if (
    url.hostname === 'googleapis.com' ||
    url.hostname.endsWith('.googleapis.com') ||
    url.hostname === 'firebaseio.com' ||
    url.hostname.endsWith('.firebaseio.com') ||
    href.includes('identitytoolkit') ||
    href.includes('gstatic.com/firebasejs')
  ) {
    return true;
  }

  return false;
}

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  if (shouldBypassCache(event.request.url)) {
    return;
  }

  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      if (cachedResponse) {
        return cachedResponse;
      }
      return fetch(event.request).then((networkResponse) => {
        if (
          networkResponse &&
          (networkResponse.ok || networkResponse.type === 'opaque') &&
          (event.request.url.startsWith(self.location.origin) ||
            event.request.url.includes('cdn.tailwindcss.com') ||
            event.request.url.includes('unpkg.com/lucide') ||
            event.request.url.includes('fonts.googleapis.com') ||
            event.request.url.includes('fonts.gstatic.com') ||
            event.request.url.includes('cdnjs.cloudflare.com'))
        ) {
          const clone = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        }
        return networkResponse;
      });
    }).catch(() => {
      if (event.request.mode === 'navigate') {
        return caches.match('./index.html');
      }
    })
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cache) => {
          if (cache !== CACHE_NAME) {
            return caches.delete(cache);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});
