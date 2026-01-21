// Service Worker for eBook
const CACHE_NAME = 'ebook-v1';
const urlsToCache = [
    './',
    './index.html',
    './style.css',
    './app.js',
    './manifest.json',
    './icon.png',
    './chapter1.html',
    './chapter2.html',
    './chapter3.html'
];

// Install
self.addEventListener('install', event => {
    event.waitUntil(
        caches.open(CACHE_NAME)
        .then(cache => cache.addAll(urlsToCache))
        .then(() => self.skipWaiting())
    );
});

// Activate
self.addEventListener('activate', event => {
    event.waitUntil(
        caches.keys().then(keys => {
            return Promise.all(
                keys.map(key => {
                    if (key !== CACHE_NAME) {
                        return caches.delete(key);
                    }
                })
            );
        }).then(() => self.clients.claim())
    );
});

// Fetch
self.addEventListener('fetch', event => {
    if (!event.request.url.startsWith(self.location.origin)) return;

    event.respondWith(
        caches.match(event.request)
        .then(cached => {
            if (cached) return cached;

            return fetch(event.request)
                .then(network => {
                    if (!network || !network.ok) return network;

                    const clone = network.clone();
                    caches.open(CACHE_NAME)
                        .then(cache => cache.put(event.request, clone));

                    return network;
                })
                .catch(() => {
                    if (event.request.url.includes('.html')) {
                        return caches.match('./index.html');
                    }
                    return new Response('Offline');
                });
        })
    );
});