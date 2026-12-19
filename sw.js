// Hace que Abandoned Holeway funcione como app y sin internet.
// Primero intenta bajar lo más nuevo de internet; si no hay internet, usa lo guardado.
// Si añades archivos nuevos al juego no hace falta tocar esto: se guardan solos al usarse.
const CACHE = 'holeway-v1';
const ARCHIVOS = [
  './',
  'index.html',
  'manifest.webmanifest',
  'src/style.css',
  'src/adornos.js',
  'src/adviento.js',
  'src/almohadas.js',
  'src/andares.js',
  'src/audio.js',
  'src/characters.js',
  'src/coins.js',
  'src/config.js',
  'src/especiales.js',
  'src/game.js',
  'src/i18n.js',
  'src/input.js',
  'src/intro.js',
  'src/level.js',
  'src/lobby.js',
  'src/main.js',
  'src/maps.js',
  'src/music.js',
  'src/sound.js',
  'src/tapes.js',
  'src/title.js',
  'src/touch.js',
  'src/trinkets.js',
  'src/ui.js',
  'src/cuervo.js',
  'src/reliquias.js',
  'assets/sprites/cintas/cinta-1-draila.webp',
  'assets/sprites/cintas/cinta-1-fondo.webp',
  'assets/sprites/cintas/cinta-1-gec.webp',
  'assets/sprites/cintas/cinta-1.webp',
  'assets/sprites/cintas/cinta-2-fondo.webp',
  'assets/sprites/cintas/cinta-2-hoppy.webp',
  'assets/sprites/cintas/cinta-2-mama.webp',
  'assets/sprites/cintas/cinta-2-papa.webp',
  'assets/sprites/cintas/cinta-2.webp',
  'assets/sprites/cintas/tele.webp',
  'assets/sprites/fichas/carot.webp',
  'assets/sprites/fichas/draila.webp',
  'assets/sprites/fichas/drake.webp',
  'assets/sprites/fichas/froggy.webp',
  'assets/sprites/fichas/gek.webp',
  'assets/sprites/fichas/hoppy.webp',
  'assets/sprites/fichas/jely.webp',
  'assets/sprites/fichas/katy.webp',
  'assets/sprites/fichas/oct.webp',
  'assets/sprites/fichas/reno.webp',
  'assets/sprites/fichas/tarda.webp',
  'assets/sprites/tienda/tienda.webp',
  'assets/sonidos/cintas/cinta1-01-tarda.mp3',
  'assets/sonidos/cintas/cinta1-02-draila.mp3',
  'assets/sonidos/cintas/cinta1-03-gec.mp3',
  'assets/sonidos/cintas/cinta1-04-tarda.mp3',
  'assets/sonidos/cintas/cinta1-05-draila.mp3',
  'assets/sonidos/cintas/cinta1-06-draila.mp3',
  'assets/sonidos/cintas/cinta1-07-draila.mp3',
  'assets/sonidos/cintas/cinta2-01-tarda.mp3',
  'assets/sonidos/cintas/cinta2-02-papa.mp3',
  'assets/sonidos/cintas/cinta2-03-mama.mp3',
  'assets/sonidos/cintas/cinta2-04-hoppy.mp3',
  'assets/sonidos/cintas/cinta2-05-tarda.mp3',
  'assets/sonidos/cintas/cinta2-06-papa.mp3',
  'assets/sonidos/cintas/cinta2-07-mama.mp3',
  'assets/sonidos/cintas/cinta2-08-papa.mp3',
  'assets/icono/icono-180.png',
  'assets/icono/icono-192.png',
  'assets/icono/icono-512.png'
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => Promise.all(ARCHIVOS.map((a) => c.add(a).catch(() => null)))));
  self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

// El iPhone pide los sonidos a trozos ("Range"): se corta el trozo del sonido guardado.
async function trozo(req, resp) {
  const m = /bytes=(\d*)-(\d*)/.exec(req.headers.get('range') || '');
  const buf = await resp.arrayBuffer();
  const ini = m && m[1] ? Number(m[1]) : 0;
  const fin = m && m[2] ? Number(m[2]) : buf.byteLength - 1;
  return new Response(buf.slice(ini, fin + 1), {
    status: 206,
    headers: {
      'Content-Type': resp.headers.get('Content-Type') || 'audio/mpeg',
      'Content-Range': `bytes ${ini}-${fin}/${buf.byteLength}`,
      'Content-Length': String(fin - ini + 1),
      'Accept-Ranges': 'bytes',
    },
  });
}

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  const sinTrozo = new Request(req.url);
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    let resp = null;
    try {
      const red = await fetch(sinTrozo, { cache: 'no-cache' });
      if (red.ok) { await cache.put(sinTrozo, red.clone()); resp = red; }
    } catch (err) { /* sin internet */ }
    if (!resp) resp = await cache.match(sinTrozo, { ignoreSearch: true });
    if (!resp) return fetch(req);
    if (req.headers.has('range')) return trozo(req, resp);
    return resp;
  })());
});
