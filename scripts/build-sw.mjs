import { createHash } from 'node:crypto';
import { readFile, readdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const dist = new URL('../dist/', import.meta.url);
const filenames = (await readdir(dist, { recursive: true, withFileTypes: true }))
  .filter((entry) => entry.isFile() && entry.name !== 'sw.js' && !entry.name.startsWith('.'))
  .map((entry) => join(entry.parentPath, entry.name))
  .sort();
const directory = fileURLToPath(dist);
const paths = filenames.map((filename) => filename.slice(directory.length).split('\\').join('/'));
const sha = createHash('sha256').update(await readFile(new URL(import.meta.url)));
for (const [index, filename] of filenames.entries()) {
  sha.update(paths[index]);
  sha.update(await readFile(filename));
}

await writeFile(new URL('sw.js', dist), `
const prefix = 'nutri-space:' + self.registration.scope + ':';
const name = prefix + ${JSON.stringify(sha.digest('hex').slice(0, 16))};
const assets = ${JSON.stringify(paths)}.map((path) => new URL(path, self.registration.scope).href);
const index = new URL('index.html', self.registration.scope).href;
self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(name).then((cache) =>
    cache.addAll(assets.map((url) => new Request(url, { cache: 'reload' })))));
});
self.addEventListener('activate', (event) => {
  event.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((key) => key.startsWith(prefix) && key !== name)
      .map((key) => caches.delete(key))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin || !url.href.startsWith(self.registration.scope)) return;
  if (event.request.mode === 'navigate' && (url.pathname === new URL(self.registration.scope).pathname || url.pathname === new URL(index).pathname)) {
    event.respondWith(caches.open(name).then((cache) => cache.match(index)).then((response) => response || fetch(event.request)));
  } else if (assets.includes(url.href)) {
    event.respondWith(caches.open(name).then((cache) => cache.match(event.request)).then((response) => response || fetch(event.request)));
  }
});
`);
