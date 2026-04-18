self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open('stockops-store').then((cache) => cache.addAll([
      './',
      '/index.html',
      '/app.jsx',
      '/styles.css',
      '/mockData.js'
    ]))
  );
});

self.addEventListener('fetch', (e) => {
  e.respondWith(
    caches.match(e.request).then((response) => response || fetch(e.request))
  );
});
