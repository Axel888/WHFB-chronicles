/* ==========================================================================
 * Проект: Летопись Старого Света (WHFB Chronicles)
 * Автор: AxelXander (https://github.com/AxelXander/WHFB-chronicles)
 * Все права на интерфейс, компиляцию карты и исходный код принадлежат автору.
 * Service Worker для работы офлайн (PWA)
 * ========================================================================== */

const CACHE_NAME = 'warhammer-chronicles-v21';
const ASSETS = [
    './',
    './index.html',
    './style.css',
    './data.js',
    './i18n.js',
    './tools.js',
    './provinces.js',
    './app.js',
    './logo_hammer.png',
    './manifest.json',
    './icon-192.png',
    './icon-512.png',
    'https://fonts.googleapis.com/css2?family=Lora:wght@700&family=Yeseva+One&display=swap',
];

self.addEventListener('install', (e) => {
    e.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)));
    self.skipWaiting();
});

self.addEventListener('activate', (e) => {
    e.waitUntil(
        caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))),
    );
    self.clients.claim();
});

function fetchWithTimeout(req, ms) {
    return new Promise((resolve, reject) => {
        const timer = setTimeout(() => reject(new Error('timeout')), ms);
        fetch(req)
            .then((res) => {
                clearTimeout(timer);
                resolve(res);
            })
            .catch((err) => {
                clearTimeout(timer);
                reject(err);
            });
    });
}

self.addEventListener('fetch', (e) => {
    const url = new URL(e.request.url);
    const isCodeFile =
        url.origin === self.location.origin &&
        (url.pathname.endsWith('/') || /\.(html|css|js|json)$/i.test(url.pathname)) &&
        !url.pathname.endsWith('provinces.js');

    if (isCodeFile) {
        e.respondWith(
            fetchWithTimeout(e.request, 2500)
                .then((resp) => {
                    if (resp && resp.ok) {
                        const copy = resp.clone();
                        caches.open(CACHE_NAME).then((cache) => cache.put(e.request, copy));
                    }
                    return resp;
                })
                .catch(() => caches.match(e.request, { ignoreSearch: true })),
        );
        return;
    }

    e.respondWith(
        caches.match(e.request, { ignoreSearch: true }).then((cached) => {
            if (cached) return cached;
            return fetch(e.request).then((resp) => {
                if (
                    resp &&
                    resp.ok &&
                    (e.request.url.startsWith('https://fonts.gstatic.com') || url.pathname.endsWith('.webp'))
                ) {
                    const copy = resp.clone();
                    caches.open(CACHE_NAME).then((cache) => cache.put(e.request, copy));
                }
                return resp;
            });
        }),
    );
});
