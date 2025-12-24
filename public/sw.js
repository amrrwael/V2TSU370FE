// Simplified Service Worker for TSU360
const CACHE_NAME = 'tsu360-v1.0.0';

// Install event - cache critical assets
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => {
        console.log('Service Worker: Cache opened');
        // Only cache essential files
        return cache.addAll([
          '/',
          '/index.html',
          '/manifest.json',
          // Add your main JS and CSS files
          // '/src/main.jsx',
          // '/src/styles/main.css'
        ]);
      })
      .catch(err => {
        console.log('Service Worker: Cache failed', err);
      })
  );
});

// Fetch event - network first strategy
self.addEventListener('fetch', event => {
  // Skip chrome-extension and other non-http requests
  if (!event.request.url.startsWith('http')) {
    return;
  }

  event.respondWith(
    fetch(event.request)
      .then(response => {
        // Cache successful responses for GET requests
        if (response.status === 200 && event.request.method === 'GET') {
          const responseClone = response.clone();
          caches.open(CACHE_NAME)
            .then(cache => {
              cache.put(event.request, responseClone);
            });
        }
        return response;
      })
      .catch(() => {
        // If network fails, try cache
        return caches.match(event.request)
          .then(cachedResponse => {
            if (cachedResponse) {
              return cachedResponse;
            }
            // If not in cache and offline, show fallback
            if (event.request.mode === 'navigate') {
              return caches.match('/');
            }
            return new Response('Network error happened', {
              status: 408,
              headers: { 'Content-Type': 'text/plain' },
            });
          });
      })
  );
});

// Activate event - clean up old caches
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.map(cacheName => {
          if (cacheName !== CACHE_NAME) {
            console.log('Service Worker: Deleting old cache', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
});

// Optional: Background sync example
self.addEventListener('sync', event => {
  if (event.tag === 'sync-posts') {
    console.log('Background sync for posts');
    // Implement your background sync logic here
  }
});