// Turns every HTML file in learning/out/<week>/ into an A4 PDF. Run after build.py.
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage();
  const root = path.join(__dirname, 'out');
  for (const week of fs.readdirSync(root)) {
    for (const f of fs.readdirSync(path.join(root, week)).filter((x) => x.endsWith('.html'))) {
      const file = path.join(root, week, f);
      await p.goto('file://' + file, { waitUntil: 'networkidle' });
      await p.evaluate(() => document.fonts.ready);
      await p.pdf({ path: file.replace(/\.html$/, '.pdf'), format: 'A4', printBackground: true, preferCSSPageSize: true, displayHeaderFooter: true,
        headerTemplate: '<span></span>',
        footerTemplate: `<div style="width:100%;margin:0 16mm;font:7px Helvetica,Arial,sans-serif;letter-spacing:.16em;text-transform:uppercase;color:#8b8676;display:flex;justify-content:space-between"><span>The Arimathea Academy · Kingdom School of Business &amp; Ministry</span><span><span class="pageNumber"></span> / <span class="totalPages"></span></span></div>` });
      console.log(week + '/' + f.replace(/\.html$/, '.pdf'));
    }
  }
  await b.close();
})();
