import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const { chromium } = require("/opt/node-tools/node_modules/playwright");
const fs = require("fs");
const css = fs.readFileSync("src/app/experience.css", "utf8");
const m = css.match(/:where\(p, li, small[\s\S]*?\n\}\n/);
const html = `<style>a{color:#245F55;text-decoration:none}a:hover{text-decoration:underline}.pin-tautan{text-decoration:underline}${m[0]}</style><body>
<p>t <a id="p-plain" href="#">x</a> <a id="p-class" class="pin-back" href="#">x</a></p>
<ul><li><a id="li-plain" href="#">x</a></li></ul>
<small><a id="small-plain" href="#">x</a></small>
<div class="pin-msg"><a id="msg-plain" href="#">x</a></div>
<nav><ul><li><a id="nav-li" href="#">x</a></li></ul></nav>
<header><p><a id="header-p" href="#">x</a></p></header>
<footer><p><a id="footer-p" href="#">x</a></p></footer>
<div role="tablist"><p><a id="tab" href="#">x</a></p></div>
<div class="pin-auth"><p><a id="auth-p" href="#">x</a></p></div>
<div class="pin-masuk"><ul><li><a id="masuk-li" href="#">x</a></li></ul></div>
<table><tr><td><a id="td-plain" href="#">x</a></td></tr></table>
<main><a id="bare" href="#">x</a></main></body>`;
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage(); await pg.setContent(html);
  const r = await pg.evaluate(() => Object.fromEntries([...document.querySelectorAll("a")].map(a => [a.id, getComputedStyle(a).textDecorationLine])));
  console.log(JSON.stringify(r)); await b.close();
})();
