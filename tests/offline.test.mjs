import assert from 'node:assert/strict';
import test from 'node:test';
import {readFile, readdir} from 'node:fs/promises';
import {runInNewContext} from 'node:vm';

test('the offline atlas covers the deployed files and caches deep links under one scoped URL', async () => {
  const scope = 'https://example.org/Dhafra-3D/';
  const root = new URL('../', import.meta.url);
  const handlers = {}, urls = [];
  let promoted = false;
  const self = {registration: {scope}, skipWaiting: async () => { promoted = true; }, addEventListener: (type, handler) => handlers[type] = handler};
  const caches = {
    open: async () => ({addAll: requests => urls.push(...requests.map(r => r.url))}),
    match: async key => key,
  };
  runInNewContext(await readFile(new URL('sw.js', root), 'utf8'), {URL, Request, self, caches});
  let installed;
  handlers.install({waitUntil: promise => { installed = promise; }});
  await installed;
  assert.equal(promoted,true);

  const files = (await readdir(root)).filter(f => f !== 'sw.js' && /\.(js|css|webmanifest)$/.test(f));
  const assets = await readdir(new URL('assets/', root), {recursive: true});
  for (const file of assets) {
    if (/\.(webp|svg|woff2|png|bin)$/.test(file)) files.push('assets/' + file.replaceAll('\\', '/'));
  }
  const expected = ['./', 'CREDITS.md', 'MAP-CREDITS.md', ...files].map(file => new URL(file + (/\.(js|css)$/.test(file) ? '?v=10' : ''), scope).href);
  assert.deepEqual(urls.sort(), expected.sort());

  function fetch(url) {
    let response;
    handlers.fetch({request: {method: 'GET', url}, respondWith: promise => response = promise});
    return response;
  }
  assert.equal(await fetch(scope + 'index.html?lang=ar#liwa-oasis'), scope);
  assert.equal(await fetch(scope + '#moreeb-dune'), scope);
  assert.equal(await fetch(scope + 'app.js?v=10'), scope + 'app.js?v=10');
  assert.equal(fetch('https://example.org/app.js'), undefined);
});

test('the entry page, all module imports and offline cache agree on a single release', async () => {
  const root = new URL('../', import.meta.url);
  const html = await readFile(new URL('index.html',root), 'utf8');
  const refs = [...html.matchAll(/(?:href|src)="(\.\/[^"]+\.(?:js|css)[^"]*)"/g)].map(match=>match[1]);
  assert.ok(refs.includes('./app.js?v=10') && refs.includes('./style.css?v=10'));
  for(const file of (await readdir(root)).filter(f=>f.endsWith('.js') && f!=='sw.js')) {
    const js = await readFile(new URL(file,root),'utf8');
    for(const match of js.matchAll(/from ['"](\.\/[^'"]+\.js[^'"]*)['"]/g)) refs.push(match[1]);
  }
  for (const ref of refs) {
    assert.ok(ref.endsWith('?v=10'), ref);
    await readFile(new URL(ref,root));
  }
});

test('a failed install preserves the active atlas and activation cleans only this scope', async () => {
  const scope = 'https://example.org/Dhafra-3D/';
  const prefix = 'al-dhafra-3d:' + scope + ':';
  const events = {}, deleted = [];
  let claimed = false, cacheName;
  const self = {
    registration: {scope},
    skipWaiting: () => assert.fail("An incomplete release cannot take over"),
    clients: {claim: async () => { claimed = true; }},
    addEventListener: (name, listener) => events[name] = listener,
  };
  const caches = {
    open: async name => {
      cacheName = name;
      return {addAll: async () => { throw new Error('connection lost'); }};
    },
    keys: async () => [prefix + 'v9', prefix + 'v10', 'al-dhafra-3d:https://example.org/other/:v2', 'unrelated'],
    delete: async name => deleted.push(name),
  };
  runInNewContext(await readFile(new URL('../sw.js',import.meta.url), 'utf8'), {URL, Request, self, caches});
  let pending;
  const event = {waitUntil: promise => { pending = promise; }};
  events.install(event);
  await assert.rejects(pending, /connection lost/);
  assert.equal(cacheName, prefix+'v10');
  assert.deepEqual(deleted, []);
  assert.equal(claimed, false);

  // Exercise activation separately, as after a later successful install.
  events.activate(event);
  await pending;
  assert.deepEqual(deleted, [prefix+'v9']);
  assert.equal(claimed, true);
});
