import { readFileSync, writeFileSync } from "node:fs";

const locales = JSON.parse(readFileSync(new URL("./transfer-readiness-locales.json", import.meta.url), "utf8"));

function buildDepot(d,list) {
 const esc=s=>s.replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");
 const langNames={"en":"English","pt-BR":"Português","es":"Español","fr":"Français","de":"Deutsch"};
 const abs="https://ziontechgroup.com/depot-stock-balancer/";
 const path=x=>`transfer-readiness${x.suffix}.html`;
 const code=d.lang.slice(0,2);
 const parts=`/zion-ai-spare-parts-matcher/${code==="en"?"":`index-${d.lang.toLowerCase()}.html`}#guide`;
 const visit=`/zion-ai-site-survey-planner/${code==="en"?"":`index-${d.lang.toLowerCase()}.html`}#visit-checklist`;
 const custody=`/zion-app-network/asset-return-verification-guide${d.suffix}.html#split-custody`;
 return `<!doctype html>
<html lang="${d.lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(d.title)} | Zion Tech Group</title>
<meta name="description" content="${esc(d.intro)}">
<link rel="canonical" href="${abs}${path(d)}">
${list.map(x=>`<link rel="alternate" hreflang="${x.lang}" href="${abs}${path(x)}">`).join("\n")}
<link rel="alternate" hreflang="x-default" href="${abs}transfer-readiness.html">
<link rel="stylesheet" href="transfer-readiness.css">
</head>
<body>
<a class="skip" href="#transfer-example">${esc(d.skip)}</a>
<div class="shell">
<header>
<p class="brand">Zion Tech Group · Depot Stock Balancer</p>
<nav class="languages" aria-label="${esc(d.languageLabel)}">
${list.map(x=>`<a href="${path(x)}#transfer-example" lang="${x.lang}" hreflang="${x.lang}"${x.lang===d.lang?' aria-current="page"':''}>${langNames[x.lang]}</a>`).join("\n")}
</nav>
<h1>${esc(d.title)}</h1>
<p>${esc(d.intro)}</p>
</header>
<main>
<section class="card" aria-labelledby="transfer-example">
<h2 id="transfer-example" tabindex="-1">${esc(d.exampleTitle)}</h2>
<p>${esc(d.caseA)}</p>
<p>${esc(d.caseB)}</p>
<table>
<caption>${esc(d.checksTitle)}</caption>
<thead><tr><th scope="col">${esc(d.evidence)}</th><th scope="col">${esc(d.record)}</th></tr></thead>
<tbody>
<tr><th scope="row">${esc(d.depart)}</th><td>${esc(d.departDetail)}</td></tr>
<tr><th scope="row">${esc(d.receive)}</th><td>${esc(d.receiveDetail)}</td></tr>
<tr><th scope="row">${esc(d.ready)}</th><td>${esc(d.readyDetail)}</td></tr>
</tbody>
</table>
<p class="boundary">${esc(d.boundary)}</p>
<a id="verify-part" href="${parts}" hreflang="${d.lang}">${esc(d.verifyPart)}</a>
<p><a id="replacement-visit-link" href="${visit}" lang="${d.lang}" hreflang="${d.lang}" aria-describedby="replacement-visit-note">${esc(d.visitChecklistLabel)}</a></p>
<p id="replacement-visit-note">${esc(d.visitChecklistNote)}</p>
<p id="partial-receipt">${esc(d.partialReceipt)}</p>
<p><a id="split-custody-link" href="${custody}" lang="${d.lang}" hreflang="${d.lang}" aria-describedby="partial-receipt">${esc(d.custodyLink)}</a></p>
</section>
</main>
<footer>
<a id="directory" href="/zion-app-network/directory-${code}.html#resource-paths-title" hreflang="${d.lang}">${esc(d.directory)}</a>
<a href="/depot-stock-balancer/" hreflang="en">${esc(d.original)}</a>
</footer>
</div>
</body>
</html>
`;
}

const check = process.argv.includes("--check");
for (const locale of locales) {
  const file = new URL(`../transfer-readiness${locale.suffix}.html`, import.meta.url);
  const expected = buildDepot(locale, locales);
  if (check) {
    if (readFileSync(file, "utf8") !== expected) {
      console.error(`Regenerate: ${file.pathname}`);
      process.exitCode = 1;
    }
  } else {
    writeFileSync(file, expected);
  }
}
