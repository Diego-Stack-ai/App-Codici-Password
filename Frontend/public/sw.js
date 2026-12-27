const CACHE_NAME = 'codex-shell-v1.2.311';
const APP_CACHE_PREFIX = 'codex-shell-v';

importScripts('./offline-assets.js');

// Manifest generato dalla build: tutte le pagine e dipendenze statiche della
// release sono disponibili senza richiedere che l'utente le visiti prima.
const APP_SHELL = self.__OFFLINE_ASSETS || [];
const APP_SHELL_PATHS = new Set(APP_SHELL.map(asset => `/${asset.replace(/^\.\//, '')}`));
const NAVIGATION_ALIASES = new Map([
    ['/', 'index.html'],
    ['/home', 'home_page.html'],
    ['/login-v115.html', 'login.html']
]);

self.addEventListener('install', (event) => {
    event.waitUntil((async () => {
        const cache = await caches.open(CACHE_NAME);
        if (!APP_SHELL.length) throw new Error('Manifest offline vuoto');
        async function download(request) {
            const response = await fetch(request, { cache: 'reload' });
            if (!response.ok || response.redirected) throw new Error(`Risorsa offline non disponibile: ${request}`);
            await cache.put(request, response.clone());
        }
        try {
            for (let i = 0; i < APP_SHELL.length; i += 8) {
                const results = await Promise.all(APP_SHELL.slice(i, i + 8).map(async asset => {
                    try {
                        await download(asset);
                        return null;
                    } catch (error) {
                        return {error};
                    }
                }));
                const failure = results.find(Boolean);
                if (failure) throw failure.error;
            }
        } catch (error) {
            await caches.delete(CACHE_NAME);
            throw error;
        }
        await self.skipWaiting();
    })());
});

self.addEventListener('activate', (event) => {
    event.waitUntil((async () => {
        const cacheNames = await caches.keys();
        await Promise.all(cacheNames
            .filter(name => name.startsWith(APP_CACHE_PREFIX) && name !== CACHE_NAME)
            .map(name => caches.delete(name)));
        await self.clients.claim();
    })());
});

async function navigationFallback(request) {
    const cache = await caches.open(CACHE_NAME);
    const exact = await cache.match(new URL(request.url).pathname.slice(1));
    if (exact) return exact;

    const url = new URL(request.url);
    const alias = NAVIGATION_ALIASES.get(url.pathname);
    if (alias) return (await cache.match(alias)) || Response.error();
    const isHome = url.pathname.endsWith('/home_page.html');
    return (await cache.match(isHome ? 'home_page.html' : 'login.html')) || Response.error();
}

self.addEventListener('fetch', (event) => {
    const request = event.request;
    if (request.method !== 'GET' || !request.url.startsWith('http')) return;

    const url = new URL(request.url);
    if (url.origin !== self.location.origin) return;

    // HTML e alias Hosting: sempre rete prima; offline usa la pagina canonica.
    if (request.mode === 'navigate' &&
        (APP_SHELL_PATHS.has(url.pathname) || NAVIGATION_ALIASES.has(url.pathname))) {
        event.respondWith(fetch(request).catch(() => navigationFallback(request)));
        return;
    }

    // Solo le risorse dichiarate nella shell possono entrare nella Cache API.
    // Evita di conservare accidentalmente future risposte private same-origin.
    if (!APP_SHELL_PATHS.has(url.pathname)) return;

    // Codice e stili usano la copia canonica della cache attiva.
    if (url.pathname.endsWith('.js') || url.pathname.endsWith('.mjs') || url.pathname.endsWith('.css')) {
        event.respondWith(fetch(request).catch(async () => {
            const cache = await caches.open(CACHE_NAME);
            return (await cache.match(url.pathname.slice(1))) || Response.error();
        }));
        return;
    }

    // La cache installata rimane immutabile fino alla prossima attivazione.
    event.respondWith((async () => {
        const cache = await caches.open(CACHE_NAME);
        return (await cache.match(url.pathname.slice(1))) || fetch(request);
    })());
});

self.addEventListener('message', (event) => {
    if (event.data === 'SKIP_WAITING') self.skipWaiting();
});
