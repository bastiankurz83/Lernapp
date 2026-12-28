// Macht die App offline nutzbar, wenn sie auf eigenem Webspace liegt. Bei Änderungen die Nummer erhöhen.
importScripts('woerter.js', 'abenteuer.js', 'bilder.js', 'welt.js');
const NAME = 'lesewache-10';
// KERN wird sofort geladen. REST (Räume, Geschichten, Wortbilder) kommt bei Bedarf oder nach und nach im Hintergrund.
const KERN = ['./', 'index.html', 'stil.css', 'woerter.js', 'abenteuer.js', 'bilder.js', 'welt.js', 'buehne.js', 'effekte.js', 'stimme.js', 'app.js', 'lernstand.js', 'lernen.js', 'lesen.js', 'zentrale.js', 'eltern.js', 'sprache.json', 'ton/satz.mp3', 'ton/wort.mp3', 'ton/silbe.mp3', 'ton/laut.mp3', 'ton/technik.mp3', 'ton/zentrale.mp3',
  'andika-latin-400-normal.woff2', 'andika-latin-700-normal.woff2', 'manifest.webmanifest', 'bildnachweis.txt', 'aufnahmen.csv', 'icon-180.png', 'icon-512.png', 'bild/marke.webp',
  ...['platz_b', 'platz_b-t', 'platz_h', 'platz_h-t', 'nilo-wache', 'kopf-wache', 'g-wache'].map(n => `bild/z/${n}.webp`)];
const REST = [...['nilo-hechtet', 'grund-stadion', 'grund-feuer', 'haus4-0', 'haus4-1', 'haus9-0', 'haus9-1', 'stadion', 'ball', 'feuer'].map(n => `bild/${n}.webp`),
  ...Object.entries(WELT).flatMap(([o, m]) => [...(o.startsWith('platz') ? [] : [o, o + '-t', 'nilo-' + o, 'kopf-' + o, 'g-' + o]), ...Object.keys(m.teile).map(t => `${o}-${t}`)]).map(n => `bild/z/${n}.webp`), 'bild/z/socken.webp', ...FREUNDE.map(f => `bild/z/freund-${f.id}.webp`),
  ...DINGE.map(d => `bild/z/k-${d.id}.webp`), 'ton/befehl.mp3', 'ton/zwilling.mp3', ...GESCHICHTEN.map(g => `ton/${g.id}.mp3`), ...ABENTEUER.flatMap(a => [`ton/${a.id}.mp3`, ...(a.ende.includes('/') ? [a.ende] : [])]), ...[...BILDER].map(h => `bild/w/${h}.webp`)].filter(d => !KERN.includes(d));
self.addEventListener('install', e => e.waitUntil(caches.open(NAME).then(c => c.addAll(KERN.map(d => new Request(d, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys()
  .then(k => Promise.all(k.filter(n => n.startsWith('lesewache-') && n !== NAME).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('message', e => { if (e.data === 'rest') e.waitUntil((async () => { const c = await caches.open(NAME); for (const d of REST) if (!await c.match(d)) try { await c.add(new Request(d, { cache: 'reload' })); } catch { /* beim nächsten Start */ } })()); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.location.origin)) return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request).then(a => { if (a.status === 200) { const k = a.clone(); e.waitUntil(caches.open(NAME).then(c => c.put(e.request, k))); } return a; })));
});
