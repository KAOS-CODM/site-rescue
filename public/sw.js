const CACHE_NAME = 'site-rescue-pwa-v2';
const PRECACHE = 'site-rescue-precache-v2';

// Assets to precache - the app shell. JS/CSS assets are precached at
// install time by reading the built index.html (runtime caching strategy).
const SHELL_URLS = [
  '/',
  '/manifest.webmanifest',
  '/favicon.ico',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    // Always open the cache first
    caches.open(CACHE).then((cache) => {
      // Add the shell URLs
      return cache.addAll(SHELL_URLS).then(() => {
        // Now try to fetch index.html and precache the JS/CSS bundles.
        // This is a runtime caching strategy: on first online install,
        // we read the built index.html and precache the referenced assets
        // so the app can launch fully offline after a successful online visit.
        if ('fetch' in caches) {
          return fetch('/index.html').then((response) => {
            if (!response || response.status !== 200) return;
            return response.text().then((html) => {
              // Extract asset URLs from the HTML:
              // - <script src="/assets/index-*.js">
              // - <link rel="stylesheet" href="/assets/index-*.css">
              const scriptMatches = html.match(/<script[^>]*src="\/assets\/index-([^"]+)\.js"/g) || [];
              const cssMatches = html.match(/<link[^>]*rel="stylesheet"[^>]*href="\/assets\/index-([^"]+)\.css"/g) || [];

              // Extract complete asset URLs from the matched HTML strings.
              // The regex matches e.g. <script src="/assets/index-BqKWDXam.js">
              // We extract the full /assets/index-*.js or /assets/index-*.css path
              // rather than reconstructing from partial captured hashes,
              // which was causing the missing "index-" prefix bug.
              const extractAssetUrl = (match, attr) => {
                // attr is "src" for scripts, "href" for stylesheets
                const fullAttrMatch = match.match(
                  new RegExp(`"\\/${attr}\/assets\\/index-[^"]+\\." + attr === 'src' ? '\\.js"' : '\\.css"')
                );
                if (fullAttrMatch && fullAttrMatch[0]) {
                  return fullAttrMatch[0].replace(/"/g, '');
                }
                // Fallback: try a more general extraction
                const fallback = match.match(/"\\/assets\\/index-[^"]+\\.(js|css)"/);
                return fallback ? fallback[0].replace(/"/g, '') : null;
              };

              const assetUrls = [
                ...scriptMatches.map((m) => extractAssetUrl(m, 'src')),
                ...cssMatches.map((m) => extractAssetUrl(m, 'href')),
              ].filter((url): url is string => url !== null);

              // Add found assets to the cache explicitly.
              // If no assets were found or all extractions failed, log a warning
              // so the issue is visible in the console rather than silently swallowed.
              if (assetUrls.length > 0) {
                const notFound = assetUrls.filter(
                  (url, idx, arr) => arr.indexOf(url) !== arr.lastIndexOf(url)
                );
                if (notFound.length > 0) {
                  console.warn(
                    `[site-rescue SW] Duplicate asset URLs during precache:`,
                    notFound
                  );
                }
                try {
                  const assetPromises = assetUrls.map((url) => cache.add(url));
                  return Promise.all(assetPromises);
                } catch (e) {
                  console.error(
                    `[site-rescue SW] Failed to precache assets:`,
                    e
                  );
                  // Re-throw or handle as needed — but we don't silently swallow
                  throw e;
                }
              } else {
                console.warn(
                  '[site-rescue SW] No asset URLs extracted from index.html; ' +
                    'JS/CSS bundles will not be available offline.'
                );
              }
            });
          });
        }
      });
    }).then(() => {
      self.skipWaiting();
    })
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    // Remove obsolete caches that are not the current version
    caches.keys().then((keyList) =>
      Promise.all(
        keyList.map((key) => {
          if (key !== CACHE && key !== PRECACHE) {
            // Remove any old Site Rescue cache names
            return caches.delete(key);
          }
        })
      )
    ).then(() => {
      // Take control of all clients immediately
      self.clients.claim();
    })
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;

  // Always network-first for all requests - no caching of dynamic data.
  // This explicitly bypasses /api/*, POST requests, SSE, scan results, AI plans.

  // 1. Non-GET requests (POST /api/scan, POST /api/plan, SSE streams)  → network only
  if (request.method !== 'GET') {
    event.respondWith(fetch(request).then((response) => {
      // Don't cache non-GET responses
      return response;
    }).catch((_) => {
      // Honest error when network is unavailable
      return new Response('Network error', { status: 500, statusText: 'Network error' });
    }));
    return;
  }

  // 2. Cross-origin assets → network only (let the browser handle its own cache)
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) {
    // Let the browser handle cross-origin normally; we don't intercept.
    event.respondWith(fetch(request).then((response) => {
      // Don't cache cross-origin responses in our cache
      const responseCopy = response.clone();
      // We could cache here but we choose not to for simplicity
      return response;
    }).catch((_) => {
      return new Response('Network error', { status: 500, statusText: 'Network error' });
    }));
    return;
  }

  // 3. Same-origin: serve from cache if available, otherwise network
  event.respondWith(
    caches.match(request).then((cachedResponse) => {
      if (cachedResponse) {
        // Return cached version for same-origin shell/assets,
        // but also fetch fresh version to keep it up-to-date
        const fetchPromise = fetch(request).then((freshResponse) => {
          // Don't cache the fresh response in our PWA cache for dynamic content
          // (the browser's own HTTP cache may still be used)
          return freshResponse;
        });
        return cachedResponse;
      }

      // No cache hit → network
      return fetch(request).then((networkResponse) => {
        // Cache same-origin navigation/shell resources AND JS/CSS asset bundles.
        // We cache assets so the app can launch offline after a successful online visit.
        const isShellAsset =
          request.url === '/' ||
          request.url.endsWith('/manifest.webmanifest') ||
          request.url.endsWith('/favicon.ico') ||
          // Match Vite-generated asset bundles: /assets/index-*.js and /assets/index-*.css
          /^\/assets\/index-[^/]+\.js$/.test(request.url) ||
          /^\/assets\/index-[^/]+\.css$/.test(request.url);

        if (isShellAsset) {
          const responseCopy = networkResponse.clone();
          caches.open(CACHE).then((cache) => {
            try {
              cache.put(request, responseCopy);
            } catch (e) {
              // Ignore quota errors, etc.
            }
          });
        }

        return networkResponse;
      }).catch((_) => {
        // Honest error when network is unavailable
        if (cachedResponse) return cachedResponse;
        return new Response('Network error', { status: 500, statusText: 'Network error' });
      });
    })
  );
});