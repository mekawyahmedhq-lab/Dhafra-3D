// Optional integration checks. Requires Playwright 1.45+ and Google Chrome.
// Run with node tests/browser-smoke.mjs. No account, deployment or live shop needed.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createServer} from 'node:http';
import {createRequire} from 'node:module';
import {extname} from 'node:path';
import test from 'node:test';

const {chromium} = createRequire(import.meta.url)('playwright');
const root = new URL('../', import.meta.url);
const types = {
  '.js':'text/javascript', '.css':'text/css', '.html':'text/html', '.webmanifest':'application/manifest+json',
  '.woff2':'font/woff2', '.webp':'image/webp', '.svg':'image/svg+xml', '.png':'image/png', '.md':'text/plain',
  '.mp4':'video/mp4', '.vtt':'text/vtt'
};

// Match the GitHub Pages subdirectory, including the service worker's scope.
async function serve(req, res) {
  const path = new URL(req.url, 'http://localhost').pathname;
  const file = path.slice('/Dhafra-3D/'.length) || 'index.html';
  if (path.startsWith('/Dhafra-3D/') && /^((assets|docs)\/([\w-]+\/)*)?[\w-]+\.\w+$/.test(file)) {
    const data = await readFile(new URL(file, root)).catch(() => null);
    if (data) {
      res.writeHead(200, {'Content-Type':types[extname(file)] || 'application/octet-stream'});
      return res.end(data);
    }
  }
  res.writeHead(404).end();
}

test('Al Dhafra 3D visitor journey', {timeout: 60000}, async t => {
  const server = createServer(serve);
  await new Promise((resolve,reject) => server.once('error',reject).listen(0,'127.0.0.1',resolve));
  t.after(() => server.close());
  const origin = 'http://127.0.0.1:' + server.address().port;
  const atlas = origin + '/Dhafra-3D/';
  const browser = await chromium.launch({channel:'chrome'});
  t.after(() => browser.close());

  async function newPage(t, options) {
    const context = await browser.newContext(options);
    t.after(() => context.close());
    const page = await context.newPage();
    page.setDefaultTimeout(8000);
    const errors = [];
    function recordError(message) {
      t.diagnostic(message);
      errors.push(message);
    }
    page.on('pageerror', e => recordError(e.message));
    page.on('console', m => { if (m.type()==='error') recordError(m.text()); });
    await context.route(url => /^https?:$/.test(url.protocol) && url.origin !== origin, route => {
      recordError(route.request().url());
      return route.abort();
    });
    t.after(() => assert.deepEqual(errors, [], 'Browser errors or unexpected external requests'));
    return page;
  }

  async function visit(t, options, {simulate = false} = {}) {
    const page = await newPage(t, options);
    if (simulate) {
      await page.clock.install();
      await page.addInitScript(() => {
        const get = HTMLCanvasElement.prototype.getContext;
        HTMLCanvasElement.prototype.getContext = function(type, ...args) {
          return type.includes('webgl') ? null : get.call(this,type,...args);
        };
      });
    }
    await page.goto(atlas+'#demo');
    await page.locator('#terrain:is([data-render-mode="software"],[data-render-mode="models"])').waitFor();
    return page;
  }

  await t.test('the film plays with timed English captions', async t => {
    const page = await newPage(t, {viewport:{width:375,height:812}});
    await page.goto(atlas+'watch.html');
    await page.locator('video').evaluate(video => {
      video.textTracks[0].mode = 'showing';
      video.muted = true;
      return video.play();
    });
    await page.waitForFunction(() => {
      const video = document.querySelector('video');
      return video.currentTime > 0 && video.textTracks[0].cues?.length;
    });
    const media = await page.locator('video').evaluate(v => [Math.round(v.duration), v.textTracks[0].language]);
    assert.deepEqual(media, [44,'en']);
  });

  await t.test('all three demo stops without WebGL, then a read-only route preview', async t => {
    const page = await visit(t, {reducedMotion:'no-preference'}, {simulate:true});
    assert.equal(await page.locator('#terrain').getAttribute('data-render-mode'),'software');
    for (const stop of ['Moreeb Dune','Liwa Oasis','Liwa Dates']) {
      assert.equal(await page.locator('#detail-title').innerText(),stop);
      assert.ok(await page.locator('#demo-caption').innerText());
      await page.clock.fastForward(8000);
    }
    assert.equal(await page.locator('#demo').isVisible(),false);
    assert.equal(await page.locator('#results ol li').count(),3);
    assert.equal(await page.locator('#trip-count').isVisible(),false);
    assert.equal(await page.locator('#saved-count').isVisible(),false);
    await page.locator('nav [data-view="explore"]').click();
    await page.locator('#featured .play-demo').click();
    await page.locator('#demo').waitFor();
  });

  await t.test('demo takeover, reorder, share, earn a stamp and find the saved shop offline', async t => {
    const page = await visit(t,{viewport:{width:1366,height:800},reducedMotion:'no-preference'});
    const find = selector => page.locator(selector);
    assert.match(await find('#demo-caption').innerText(), /Moreeb Dune/);
    await find('#demo-exit').click();
    assert.equal(await find('#trip-count').isVisible(), false);
    assert.match(await find('.itinerary h2').innerText(), /73 km/);
    await find('#import').click();
    await find('[data-card="liwa-oasis"] [data-move="-1"]').click();
    assert.match(await find('.itinerary h2').innerText(), /90 km/);
    assert.equal(await find('.numbered[data-place="liwa-oasis"] .marker-body').textContent(),'1');

    // Exercise manual copy without invoking the OS share sheet or changing the clipboard.
    await page.evaluate(() => {
      Object.defineProperty(navigator, 'share', {value:undefined});
      Object.defineProperty(navigator, 'clipboard', {value:undefined});
    });
    await find('#share-trip').click();
    assert.equal(await find('#share-dialog textarea').inputValue(),atlas+'#trip=liwa-oasis,moreeb-dune,liwa-dates');
    await page.keyboard.press('Escape');

    await find('#results [data-place="liwa-oasis"]').click();
    await page.getByRole('button',{name:'A river'}).click();
    assert.equal(await find('#feedback').innerText(),'Try again');
    await page.getByRole('button',{name:'Groundwater'}).click();
    await find('#quiz [data-view="passport"]').click();
    await find('.earned[data-place="liwa-oasis"]').waitFor();
    await find('nav [data-view="trip"]').click();
    await find('#results [data-place="liwa-dates"]').click();
    await find('.producer [data-save]').click();
    assert.equal(await find('.producer [data-save]').getAttribute('aria-pressed'),'true');

    await page.waitForFunction(() => !!navigator.serviceWorker.controller);
    await page.context().setOffline(true);
    await page.goto(atlas);
    const response = await page.reload();
    assert.equal(await page.evaluate(() => navigator.onLine), false);
    assert.ok(response.fromServiceWorker(), 'The service worker served the offline atlas');
    assert.equal(await find('.return-shop a').getAttribute('href'),'https://liwadates.com/shop/');
    await find('.return-shop a').click();
    assert.match(await find('#toast').textContent(),/Offline/);
    await find('nav [data-view="saved"]').click();
    await find('#results [data-place="liwa-dates"]').click();
    assert.equal(await find('.producer a.source-link').getAttribute('href'),'https://liwadates.com/shop/');
    const save = find('.producer [data-save]');
    assert.equal(await save.getAttribute('aria-pressed'),'true');
    await save.click();
    assert.equal(await save.getAttribute('aria-pressed'),'false');
    await save.click();
    assert.ok((await page.reload()).fromServiceWorker());
    await find('nav [data-view="saved"]').click();
    await find('#results [data-place="liwa-dates"]').waitFor();
    assert.equal(await find('#results .saved-store').getAttribute('href'),'https://liwadates.com/shop/');
    await find('nav [data-view="passport"]').click();
    await find('.earned[data-place="liwa-oasis"]').waitFor();
    await find('nav [data-view="trip"]').click();
    assert.match(await find('.itinerary h2').innerText(), /90 km/);
  });

  await t.test('touch, reduced motion, invalid links, bilingual search and Arabic contact download', async t => {
    const page = await visit(t,{viewport:{width:375,height:812},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
    const find = selector => page.locator(selector);
    assert.equal(await find('#demo').isVisible(),false);
    assert.equal(await find('#results ol li').count(),3);
    await page.emulateMedia({reducedMotion:'no-preference'});
    await page.waitForFunction(()=>document.querySelector('#play-route')?.textContent==='24s tour');
    await page.emulateMedia({reducedMotion:'reduce'});
    await page.waitForFunction(()=>document.querySelector('#play-route')?.textContent==='Play route');
    await page.goto(atlas+'#trip=liwa-dates,unknown');
    await find('#route-preview').waitFor();
    assert.equal(await find('#toast').textContent(),'Trip link is invalid');
    assert.equal(await find('.play-demo').isVisible(),false);
    assert.equal(await find('#trip-count').isVisible(),false);
    await find('#language').tap();
    assert.equal(await find('html').getAttribute('dir'),'rtl');
    await find('#guide-size').tap();
    assert.equal(await find('#guide-size').getAttribute('aria-expanded'),'true');
    await find('#guide-size').tap();
    assert.equal(await find('#guide-size').getAttribute('aria-expanded'),'false');
    for (const query of ['تمور ليوا','Liwa Dates','palm fronds','خوص النخيل']) {
      if (await find('#back').isVisible()) await find('#back').tap();
      await find('#search').fill(query);
      await find('#results [data-place="liwa-dates"]').tap();
      assert.equal(await find('#detail-title').innerText(),'تمور ليوا');
      assert.equal(await find('.producer a.source-link').getAttribute('href'),'https://liwadates.com/ar/shop/');
    }
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      find('.producer a[download]').tap(),
    ]);
    assert.match(download.suggestedFilename(),/\.vcf$/i);
    const card = await readFile(await download.path(),'utf8');
    const lines = card.split(/\r?\n/);
    assert.ok(lines.includes('FN:تمور ليوا'));
    assert.ok(lines.includes('URL:https://liwadates.com/ar/shop/'));
    await page.reload();
    await find('html[dir="rtl"]').waitFor();
  });

  await t.test('activity search, keyboard access and storage denial leave the atlas usable', async t => {
    const page = await newPage(t, {reducedMotion:'reduce'});
    await page.addInitScript(() => {
      Object.defineProperty(window, 'localStorage', {get() { throw new DOMException('Storage disabled','SecurityError'); }});
    });
    await page.goto(atlas);
    const search = page.locator('#search');
    await search.fill('weaving');
    await search.press('Enter');
    assert.equal(await page.locator('#detail-title').innerText(),'Moreeb Dune');
    await page.keyboard.press('Escape');
    await search.fill('Mezairaa Fort');
    await search.press('Enter');
    assert.equal(await page.locator('#detail-title').innerText(),'Mezaira’a Fort');
    await page.keyboard.press('Escape');
    await search.fill('Liwa Dates');
    await search.press('Enter');
    assert.equal(await page.locator('#detail-title').innerText(),'Liwa Dates');
    await page.locator('.producer [data-save]').click();
    assert.match(await page.locator('#toast').innerText(),/session only/);
    await page.locator('nav [data-view="explore"]').click();
    await page.locator('.return-shop button').click();
    assert.equal(await page.locator('.producer [data-save]').getAttribute('aria-pressed'),'true');
  });
});
