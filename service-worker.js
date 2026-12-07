// =============================================================
// SERVICE WORKER
// Guarda una copia de la app en el dispositivo para que funcione
// sin internet.
//
// Estrategia "stale-while-revalidate":
//   1. Responde al instante con la copia guardada.
//   2. En segundo plano descarga la versión nueva y actualiza la copia.
//   → Los cambios que publiques aparecen la SIGUIENTE vez que se abra la app.
//
// Si agregas archivos nuevos, añádelos a APP_FILES y sube CACHE_VERSION.
// =============================================================

const CACHE_VERSION = 'v2';
const CACHE_NAME = `vn-task-manager-${CACHE_VERSION}`;

const APP_FILES = [
    './',
    './index.html',
    './manifest.webmanifest',

    './css/main.css',
    './css/apps.css',

    './js/utils.js',
    './js/store.js',
    './js/sound.js',
    './js/dialogue.js',
    './js/pwa.js',
    './js/data/activity-log.js',
    './js/data/tasks.js',
    './js/data/events.js',
    './js/data/habits.js',
    './js/data/backup.js',
    './js/settings.js',
    './js/companion.js',
    './js/apps/notes.js',
    './js/apps/todo.js',
    './js/apps/calendar.js',
    './js/apps/pomodoro.js',
    './js/apps/habits.js',
    './js/apps/stats.js',
    './js/apps/settings.js',
    './js/apps/credits.js',
    './js/main.js',

    './assets/icons/icon-192.png',
    './assets/icons/icon-512.png',
    './assets/icons/apple-touch-icon.png',
    './assets/Char/Eileen_Sprite_Template.png',
    './assets/Background/FREE_BG_2.jpg',
    './assets/Background/Classroom_05_evening.jpg',
    './assets/Nature-themed Dialogue Boxes by ppppantsu/01 - Mother Nature.png',
    './assets/Nature-themed Dialogue Boxes by ppppantsu/02 - Blooming.png',
    './assets/Nature-themed Dialogue Boxes by ppppantsu/03 - Victorian.png',
    './assets/Nature-themed Dialogue Boxes by ppppantsu/04 - Summer-Fall.png',
    './assets/Nature-themed Dialogue Boxes by ppppantsu/05 - Winter.png',
];

// Al instalarse: guarda todos los archivos de la app
self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => cache.addAll(APP_FILES))
            .then(() => self.skipWaiting())
    );
});

// Al activarse: borra las copias de versiones anteriores
self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys()
            .then(names => Promise.all(
                names
                    .filter(name => name.startsWith('vn-task-manager-') && name !== CACHE_NAME)
                    .map(name => caches.delete(name))
            ))
            .then(() => self.clients.claim())
    );
});

// En cada petición: copia guardada primero, y se actualiza en segundo plano
self.addEventListener('fetch', (event) => {
    const request = event.request;
    const isSameOrigin = new URL(request.url).origin === self.location.origin;
    if (request.method !== 'GET' || !isSameOrigin) return;

    event.respondWith(
        caches.open(CACHE_NAME).then(async (cache) => {
            const cached = await cache.match(request);

            const fromNetwork = fetch(request)
                .then((response) => {
                    if (response.ok) cache.put(request, response.clone());
                    return response;
                })
                .catch(() => cached); // sin internet: se queda con la copia

            // Mantiene vivo el service worker hasta que termine la actualización
            event.waitUntil(fromNetwork);

            return cached || fromNetwork;
        })
    );
});
