// SPDX-License-Identifier: AGPL-3.0-or-later
// La copia del campus en el dispositivo, para instalarlo y abrirlo sin conexión (ADR 0006).
// Con conexión, todo llega como sin ella: la página y los datos se piden siempre primero a la red, así que cada versión
// y cada aplicación nueva se ven al momento; la copia solo se usa si no hay red o si tarda más de ESPERA. Lo que lleva
// versión en la dirección (?v=) no cambia nunca y se sirve de la copia; lo demás (capturas, iconos, letra) se sirve de la
// copia y se pone al día por detrás. Solo se guarda lo del propio sitio y lo que se pide con GET: la gente del campus
// (bilateria.org) y las aplicaciones de cada cuadro siguen yendo directamente a la red.
const CACHE = 'campus-1';
const ESPERA = 4000;
const INICIO = new URL('./', self.location).href;

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('campus-') && k !== CACHE) await caches.delete(k);
  await self.clients.claim();
})()));

const esPagina = (req, url) => req.mode === 'navigate' || url.href.split(/[?#]/)[0] === INICIO || /\/campus\/(index\.html)?$/.test(url.pathname);
const clave = (req, url) => (esPagina(req, url) ? INICIO : url.href);

// Guarda una respuesta buena; de lo que lleva versión, solo la última (la anterior ya no la pide nadie)
const guarda = async (url, k, r) => {
  if (!r || !r.ok || r.redirected || r.type !== 'basic') return;
  const cache = await caches.open(CACHE);
  if (url.searchParams.has('v')) {
    for (const p of await cache.keys()) { const u = new URL(p.url); if (u.pathname === url.pathname && u.href !== url.href) await cache.delete(p); }
  }
  await cache.put(k, r);
};

// Primero la red; la copia, si no hay red o si tarda
const primeroRed = async (e, url) => {
  const k = clave(e.request, url);
  const red = fetch(e.request).then((r) => { e.waitUntil(guarda(url, k, r.clone())); return r; });
  e.waitUntil(red.then(() => {}, () => {}));
  const copia = await caches.match(k);
  if (!copia) return red;
  return Promise.race([red.catch(() => copia), new Promise((ok) => setTimeout(() => ok(copia), ESPERA))]);
};

// Primero la copia; lo que no tiene versión se pone al día por detrás
const primeroCopia = async (e, url) => {
  const copia = await caches.match(url.href);
  const red = () => fetch(e.request).then((r) => { e.waitUntil(guarda(url, url.href, r.clone())); return r; });
  if (!copia) return red();
  if (!url.searchParams.has('v')) e.waitUntil(red().then(() => {}, () => {}));
  return copia;
};

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== self.location.origin) return;
  e.respondWith(esPagina(e.request, url) || url.pathname.endsWith('.json') ? primeroRed(e, url) : primeroCopia(e, url));
});

// En la primera visita, la página se cargó antes de que existiera la copia: nos dice lo que ya ha cargado y se guarda
self.addEventListener('message', (e) => {
  const lista = Array.isArray(e.data?.guarda) ? e.data.guarda : [];
  e.waitUntil((async () => {
    for (const d of lista) {
      try {
        const url = new URL(d, self.location.href);
        if (url.origin !== self.location.origin) continue;
        const k = clave({}, url);
        if (await caches.match(k)) continue;
        await guarda(url, k, await fetch(k));
      } catch { /* sin red: ya se guardará en la próxima visita */ }
    }
  })());
});
