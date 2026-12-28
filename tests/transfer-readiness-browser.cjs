const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');

const root = 'https://ziontechgroup.com';
const folder = '/depot-stock-balancer/';
const locales = require('../scripts/transfer-readiness-locales.json');
const routeName = locale => `transfer-readiness${locale.suffix}.html`;
const visitContracts={
  "en": {
    "href": "/zion-ai-site-survey-planner/#visit-checklist",
    "label": "Review the separate replacement-part visit checklist",
    "note": "Verified receipt and part identity are not stock release or permission to dispatch. Confirm site access, written scope and price, written client acceptance, the matching purchase order and Zion’s separate written release before dispatch. This link transfers no data."
  },
  "pt-BR": {
    "href": "/zion-ai-site-survey-planner/index-pt-br.html#visit-checklist",
    "label": "Conferir o checklist específico da visita de substituição de peça",
    "note": "Recebimento e identificação da peça verificados não significam liberação de estoque nem autorização para mobilizar o técnico. Antes de mobilizar o técnico, confirme o acesso ao local, o escopo e o preço por escrito, o aceite formal do cliente por escrito, o pedido de compra correspondente e a liberação separada da Zion por escrito. Este link não transfere dados."
  },
  "es": {
    "href": "/zion-ai-site-survey-planner/index-es.html#visit-checklist",
    "label": "Consultar la lista específica para una visita de sustitución de pieza",
    "note": "La recepción y la identificación verificadas del repuesto no equivalen a una liberación de existencias ni a un permiso de movilización. Antes de movilizar a un técnico, confirme el acceso al sitio, el alcance y el precio por escrito, la aceptación escrita del cliente, el pedido de compra correspondiente y la autorización independiente de Zion por escrito. Este enlace no transfiere datos."
  },
  "fr": {
    "href": "/zion-ai-site-survey-planner/index-fr.html#visit-checklist",
    "label": "Consulter la liste dédiée à la visite de remplacement de pièce",
    "note": "La réception et l’identification vérifiées de la pièce ne valent ni libération du stock ni autorisation de mobilisation. Avant toute mobilisation, confirmez l’accès au site, le périmètre et le prix par écrit, l’accord écrit du client, le bon de commande correspondant et l’autorisation écrite distincte de Zion. Ce lien ne transfère aucune donnée."
  },
  "de": {
    "href": "/zion-ai-site-survey-planner/index-de.html#visit-checklist",
    "label": "Separate Checkliste für den Ersatzteilaustausch vor Ort ansehen",
    "note": "Der bestätigte Erhalt und die geprüfte Identität des Teils sind weder eine Bestandsfreigabe noch eine Einsatzgenehmigung. Bestätigen Sie vor der Entsendung den Standortzugang, schriftlichen Umfang und Preis, die schriftliche Kundenzusage, die passende Bestellung und die separate schriftliche Freigabe durch Zion. Dieser Link überträgt keine Daten."
  }
};
const custodyContracts={
  "en": {
    "href": "/zion-app-network/asset-return-verification-guide.html#split-custody",
    "note": "Separate fictional transfer: the visit requires 2 parts, A and B, but the receiver verifies only A. The carrier marks the second parcel delivered to reception without identifying B or the authorized receiver. Record 1 of 2 received with verified evidence; keep B and the complete transfer pending, name the responsible person and next check, and do not treat the kit as ready or release the visit.",
    "label": "See a separate return example with one receipt per item"
  },
  "pt-BR": {
    "href": "/zion-app-network/asset-return-verification-guide-pt-br.html#split-custody",
    "note": "Transferência fictícia separada: a visita exige 2 peças, A e B, mas o responsável pelo recebimento confere apenas A. A transportadora marca o segundo volume como entregue na recepção, sem identificar B ou o destinatário autorizado. Registre 1 de 2 recebidas com evidência verificada; mantenha B e a transferência completa pendentes, indique o responsável e a próxima verificação, sem tratar o kit como pronto nem liberar a visita.",
    "label": "Veja um exemplo separado de devolução com comprovante por item"
  },
  "es": {
    "href": "/zion-app-network/asset-return-verification-guide-es.html#split-custody",
    "note": "Traslado ficticio independiente: la visita requiere 2 piezas, A y B, pero la persona que recibe el material solo verifica A. El transportista marca el segundo bulto como entregado en recepción, sin identificar B ni al destinatario autorizado. Registra 1 de 2 recibidas con evidencia verificada; mantén B y el traslado completo pendientes, indica la persona responsable y la próxima comprobación, sin considerar el kit listo ni autorizar la visita.",
    "label": "Consulta un ejemplo separado de devolución con un comprobante por artículo"
  },
  "fr": {
    "href": "/zion-app-network/asset-return-verification-guide-fr.html#split-custody",
    "note": "Transfert fictif distinct : l’intervention nécessite 2 pièces, A et B, mais la personne chargée de la réception ne vérifie que A. Le transporteur indique que le second colis a été livré à l’accueil, sans identifier B ni le destinataire habilité. Consignez 1 sur 2 reçue avec un justificatif vérifié ; laissez B et l’ensemble du transfert en attente, désignez la personne responsable et le prochain contrôle, sans considérer le kit prêt ni autoriser l’intervention.",
    "label": "Voir un exemple de retour distinct avec un justificatif par article"
  },
  "de": {
    "href": "/zion-app-network/asset-return-verification-guide-de.html#split-custody",
    "note": "Separater fiktiver Transfer: Für den Einsatz werden 2 Teile benötigt, A und B, aber die empfangende Person prüft nur A. Der Frachtführer meldet das zweite Paket als am Empfang zugestellt, ohne B oder die empfangsberechtigte Person zu identifizieren. Erfassen Sie 1 von 2 als mit geprüftem Nachweis empfangen; lassen Sie B und die gesamte Umlagerung offen, benennen Sie die zuständige Person und den nächsten Prüftermin. Das Set gilt nicht als einsatzbereit, der Einsatz wird nicht freigegeben.",
    "label": "Separates Rückgabebeispiel mit einem Beleg je Position ansehen"
  }
};
for (const d of locales) {
  const v=visitContracts[d.lang], html=readFileSync(join(__dirname,'..',routeName(d)),'utf8');
  const expected='<a id="replacement-visit-link" href="'+v.href+'" lang="'+d.lang+'" hreflang="'+d.lang+'" aria-describedby="replacement-visit-note">'+v.label+'</a>';
  assert.ok(html.includes(expected),d.lang);
  assert.ok(html.includes('<p id="replacement-visit-note">'+v.note+'</p>'),d.lang);
  assert.equal((html.match(/\bid="replacement-visit-link"/g)||[]).length,1,d.lang);
  assert.equal((html.match(/\bid="replacement-visit-note"/g)||[]).length,1,d.lang);
  const links=[...html.matchAll(/<a[^>]*href="([^"]+)"[^>]*>/g)].map(x=>x[1]);
  const file=d.lang==='en'?'':'index-'+d.lang.toLowerCase()+'.html';
  const c=custodyContracts[d.lang];
  assert.equal(d.partialReceipt,c.note,d.lang);
  assert.equal(d.custodyLink,c.label,d.lang);
  assert.ok(html.includes('<p id="partial-receipt">'+c.note+'</p>'),d.lang);
  assert.ok(html.includes('<a id="split-custody-link" href="'+c.href+'" lang="'+d.lang+'" hreflang="'+d.lang+'" aria-describedby="partial-receipt">'+c.label+'</a>'),d.lang);
  assert.equal((html.match(/\bid="split-custody-link"/g)||[]).length,1,d.lang);
  assert.equal((html.match(/\bid="partial-receipt"/g)||[]).length,1,d.lang);
  assert.equal(new URL(c.href,root).search,'');
  assert.deepEqual(links,['#transfer-example',...locales.map(l=>routeName(l)+'#transfer-example'),'/zion-ai-spare-parts-matcher/'+file+'#guide',v.href,c.href,'/zion-app-network/directory-'+d.lang.slice(0,2)+'.html#resource-paths-title','/depot-stock-balancer/'],d.lang);
  assert.equal(new URL(v.href,root).search,'');
}
console.log('PASS exact five native replacement-visit routes, boundary notes and prior anchor order');
if(process.argv.includes('--static-only')) process.exit(0);
const { chromium } = require('playwright');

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
      const visitTargets = new Map(locales.map(d => [visitContracts[d.lang].href.split('#')[0],d.lang]));
      const visitRequests=[];
      const custodyTargets=new Map(locales.map(d=>[custodyContracts[d.lang].href.split('#')[0],d.lang]));
      const custodyRequests=[];
      await page.route('**/*', async route => {
        const url = new URL(route.request().url()), file = files.get(url.pathname);
        if (url.origin !== root || route.request().method() !== 'GET') return route.abort();
        if (file) return route.fulfill({status:200,body:readFileSync(join(__dirname,'..',file)),
          contentType:file.endsWith('.css')?'text/css; charset=utf-8':'text/html; charset=utf-8'});
        const visitLang=visitTargets.get(url.pathname);
        if(visitLang && !url.search) {
          visitRequests.push(url.href);
          const checks=Array.from({length:8},(_,i)=>'<label><input type="checkbox">Checklist item '+(i+1)+'</label>').join('');
          return route.fulfill({status:200,body:'<!doctype html><html lang="'+visitLang+'"><head><link rel="canonical" href="'+root+url.pathname+'"></head><main><section aria-labelledby="visit-checklist"><h2 id="visit-checklist" tabindex="-1">Replacement visit fixture</h2><fieldset><legend>Manual checks</legend>'+checks+'</fieldset></section></main></html>',contentType:'text/html; charset=utf-8'});
        }
        const custodyLang=custodyTargets.get(url.pathname);
        if(custodyLang && !url.search) {
          custodyRequests.push(url.href);
          return route.fulfill({status:200,body:'<!doctype html><html lang="'+custodyLang+'"><head><link rel="canonical" href="'+root+url.pathname+'"></head><main><section id="split-custody" tabindex="-1"><h2>Separate receipts fixture</h2><table><tbody><tr><td>A</td></tr><tr><td>B</td></tr><tr><td>B update</td></tr><tr><td>Order</td></tr></tbody></table></section></main></html>',contentType:'text/html; charset=utf-8'});
        }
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
        await documentVisit(page,url);
        const before=await page.locator('tbody').innerText();
        const replacement=page.locator('#replacement-visit-link'), contract=visitContracts[d.lang];
        assert.equal(await replacement.getAttribute('href'),contract.href);
        assert.equal(await replacement.getAttribute('lang'),d.lang);
        assert.equal(await replacement.getAttribute('hreflang'),d.lang);
        assert.equal(await replacement.getAttribute('aria-describedby'),'replacement-visit-note');
        assert.equal(await replacement.innerText(),contract.label);
        assert.equal(await page.locator('#replacement-visit-note').innerText(),contract.note);
        await tabTo(page,skip);
        await page.keyboard.press('Enter');
        await page.locator('h2#transfer-example:focus').waitFor({state:'visible',timeout:5000});
        await tabTo(page,page.locator('#verify-part'));
        await tabTo(page,replacement);
        const oldVisitRequests=visitRequests.length;
        await page.keyboard.press('Enter');
        await page.waitForURL(root+contract.href);
        assert.equal(await page.locator('html').getAttribute('lang'),d.lang);
        assert.equal(await page.locator('link[rel=canonical]').getAttribute('href'),root+contract.href.split('#')[0]);
        // Real target headings are focusable in all published locales. Observe native Chromium focus, never set it.
        assert.equal(await page.locator('#visit-checklist').getAttribute('tabindex'),'-1');
        await page.waitForFunction(()=>document.activeElement===document.querySelector('h2#visit-checklist'),undefined,{timeout:5000});
        assert.equal(await page.locator('#visit-checklist').evaluate(e=>e===e.ownerDocument.activeElement),true);
        assert.equal(await page.locator('input[type=checkbox]').count(),8);
        assert.equal(await page.locator('input:checked,form').count(),0);
        await tabTo(page,page.locator('input[type=checkbox]').first());
        assert.equal(await page.locator('input:checked,form').count(),0);
        assert.deepEqual(visitRequests.slice(oldVisitRequests),[root+contract.href.split('#')[0]]);
        await page.goBack();await page.waitForURL(url+'#transfer-example');
        assert.equal(await page.locator('tbody').innerText(),before);
        assert.equal(await page.locator('script,form,input,textarea').count(),0);
        console.log(`PASS ${d.lang} ${width}px: native replacement visit checklist focus, unchecked state and preserved depot evidence`);

        const custody=page.locator('#split-custody-link'), c=custodyContracts[d.lang];
        assert.equal(await custody.getAttribute('href'),c.href);
        assert.equal(await custody.getAttribute('lang'),d.lang);
        assert.equal(await custody.getAttribute('hreflang'),d.lang);
        assert.equal(await custody.getAttribute('aria-describedby'),'partial-receipt');
        assert.equal(await custody.innerText(),c.label);
        assert.equal(await page.locator('#partial-receipt').innerText(),c.note);
        assert.equal(await page.locator('a[href]').count(),11);
        await replacement.press('Tab');
        assert.equal(await custody.evaluate(el=>el===document.activeElement),true);
        const oldCustody=custodyRequests.length;
        await page.keyboard.press('Enter');
        await page.waitForURL(root+c.href);
        assert.equal(await page.locator('html').getAttribute('lang'),d.lang);
        assert.equal(await page.locator('link[rel=canonical]').getAttribute('href'),root+c.href.split('#')[0]);
        await page.locator('#split-custody:focus').waitFor({state:'visible',timeout:5000});
        assert.equal(await page.locator('#split-custody tbody tr').count(),4);
        assert.equal(await page.locator('input,form').count(),0);
        assert.deepEqual(custodyRequests.slice(oldCustody),[root+c.href.split('#')[0]]);
        await page.goBack();await page.waitForURL(url+'#transfer-example');
        assert.equal(await page.locator('tbody').innerText(),before);
        assert.equal(await page.locator('#partial-receipt').innerText(),c.note);
        assert.equal(await page.locator('script,form,input,textarea').count(),0);
        console.log(`PASS ${d.lang} ${width}px: separate partial receipt case and native split custody focus/Back`);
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
