/* eslint-disable -- a historical record: the one-off print helper for the judges' booklet, kept exactly as it ran (CommonJS). Not part of the application. */
const { chromium } = require('playwright');
(async () => { const [inp, out] = process.argv.slice(2); const b = await chromium.launch(); const p = await b.newPage();
  await p.goto('file://' + inp, { waitUntil: 'networkidle' });
  await p.pdf({ path: out, format: 'A4', printBackground: true, preferCSSPageSize: true }); await b.close(); })();
