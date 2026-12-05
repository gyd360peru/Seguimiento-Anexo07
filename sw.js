// Service worker del sistema Anexo 07.
// Guarda solo el "cascarón" de la app (HTML, íconos y la librería de Excel) para abrir rápido.
// NUNCA guarda datos de casos: las llamadas al servidor (Apps Script) no pasan por la caché.
const CACHE_NAME = 'anexo07-v2';
const ARCHIVOS = ['./index.html', './manifest.json', './icon-192.png', './icon-512.png'];
const LIBS = ['https://cdnjs.cloudflare.com/ajax/libs/exceljs/4.4.0/exceljs.min.js','https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js','https://cdnjs.cloudflare.com/ajax/libs/jspdf-autotable/3.5.31/jspdf.plugin.autotable.min.js'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE_NAME).then(c => c.addAll(ARCHIVOS)));
  self.skipWaiting();
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ns => Promise.all(ns.filter(n => n !== CACHE_NAME).map(n => caches.delete(n)))));
  self.clients.claim();
});
self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET') return;
  if (LIBS.includes(req.url)) { // librería fija: primero caché
    e.respondWith(caches.match(req).then(c => c || fetch(req).then(r => { const copia = r.clone(); caches.open(CACHE_NAME).then(x => x.put(req, copia)); return r; })));
    return;
  }
  if (url.origin !== self.location.origin) return; // todo lo externo (incluido Apps Script) va directo a la red
  e.respondWith(fetch(req).then(r => { const copia = r.clone(); caches.open(CACHE_NAME).then(x => x.put(req, copia)); return r; }).catch(() => caches.match(req)));
});
