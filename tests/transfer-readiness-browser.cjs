const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { chromium } = require('playwright');

const root = 'https://ziontechgroup.com';
const folder = '/depot-stock-balancer/';
const locales = require('../scripts/transfer-readiness-locales.json');
const routeName = locale => `transfer-readiness${locale.suffix}.html`;
const tabTo = async (page, locator) => {
  await page.keyboard.press('Tab');
  assert.equal(await locator.evaluate(el => el === document.activeElement), true);
};
const documentVisit = async (page, url) => {
  await page.goto('about:blank');
  assert.equal((await page.goto(url)).status(), 200);
};
(async () => {
  const browser = await chromium.launch();
  try {
    for (const width of [390, 1280]) {
      const page = await browser.newPage({viewport:{width,height:width===390?640:800}});
      const files = new Map([
        [folder, 'index.html'],
        [folder + 'transfer-readiness.css', 'transfer-readiness.css'],
        ...locales.map(d => [folder + routeName(d), routeName(d)]),
      ]);
      const targets = new Map(locales.map(d => {
        const file = d.lang === 'en' ? '' : `index-${d.lang.toLowerCase()}.html`;
        return ['/zion-ai-spare-parts-matcher/' + file, d.lang];
      }));
      await page.route('**/*', async route => {
        const url = new URL(route.request().url()), file = files.get(url.pathname);
        if (url.origin !== root) return route.abort();
        if (file) return route.fulfill({status:200,body:readFileSync(join(__dirname,'..',file)),
          contentType:file.endsWith('.css')?'text/css; charset=utf-8':'text/html; charset=utf-8'});
        const lang = targets.get(url.pathname);
        if (lang) return route.fulfill({status:200,body:`<html lang="${lang}"><main id="guide" tabindex="-1">Part guide</main></html>`,
          contentType:'text/html; charset=utf-8'});
        return route.abort();
      });
      await documentVisit(page, root + folder);
      const original = page.locator('#transfer-readiness-guide');
      assert.equal(await page.locator('a[href]').count(), 24);
      for (const href of ['https://ziontechgroup.com/', 'https://ziontechgroup.com/en/plans/',
                          'https://ziontechgroup.com/en/discovery/#dq']) {
        await page.keyboard.press('Tab');
        assert.equal(await page.locator(':focus').getAttribute('href'), href);
      }
      await tabTo(page, original);
      await page.keyboard.press('Enter');
      await page.waitForURL(root + folder + 'transfer-readiness.html#transfer-example');
      await page.locator('h2#transfer-example:focus').waitFor({state:'visible',timeout:5000});

      for (const d of locales) {
        const url = root + folder + routeName(d);
        await documentVisit(page, url);
        assert.equal(await page.locator('html').getAttribute('lang'), d.lang);
        assert.equal(await page.title(), d.title + ' | Zion Tech Group');
        assert.equal(await page.locator('meta[name=description]').getAttribute('content'), d.intro);
        assert.equal(await page.locator('link[rel=canonical]').getAttribute('href'), url);
        assert.equal(await page.locator('link[rel=alternate][hreflang]').count(), 6);
        assert.equal(await page.locator('script,form,input,textarea').count(), 0);
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
        assert.equal(await page.locator('tbody tr').count(), 3);
        assert.deepEqual(await page.locator('tbody th').allTextContents(), [d.depart,d.receive,d.ready]);
        for (const hour of [9, 15, 13]) assert.match(await page.locator('.card p').first().innerText(), new RegExp(String(hour)));
        const skip = page.locator('.skip');
        await tabTo(page, skip);
        await page.keyboard.press('Enter');
        const focusedExample = page.locator('h2#transfer-example:focus');
        assert.equal(await focusedExample.innerText(), d.exampleTitle);
        await tabTo(page, page.locator('#verify-part'));
        const href = await page.locator('#verify-part').getAttribute('href');
        await page.keyboard.press('Enter');
        await page.waitForURL(root + href);
        assert.equal(await page.locator('html').getAttribute('lang'),d.lang);
        await page.locator('main#guide:focus').waitFor({state:'visible',timeout:5000});
        const next = locales[(locales.indexOf(d)+1)%locales.length];
        await documentVisit(page, url);
        await tabTo(page, skip);
        for (const loc of locales) {
          const link = page.locator(`nav.languages a[hreflang="${loc.lang}"]`);
          await tabTo(page, link);
          if (loc === next) break;
        }
        await page.keyboard.press('Enter');
        await page.waitForURL(root + folder + routeName(next) + '#transfer-example');
        assert.equal(await page.locator('html').getAttribute('lang'), next.lang);
        assert.equal(await page.locator('h2#transfer-example:focus').innerText(), next.exampleTitle);
        console.log(`PASS ${d.lang} ${width}px: original route, skip, locale navigation, part guide, layout and fictional checkpoints`);
      }
      await page.close();
    }
  } finally {
    await browser.close();
  }
})().catch(err => { console.error(err); process.exitCode = 1; });
