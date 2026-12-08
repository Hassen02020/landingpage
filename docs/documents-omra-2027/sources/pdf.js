const { chromium } = require('playwright');
const q = require('./queue.json');
(async () => {
  const br = await chromium.launch();
  for (const [html, out, land] of q) {
    const pg = await br.newPage();
    await pg.goto('file://' + html);
    const footer = '<div style="width:100%;font-size:9px;color:#475569;text-align:center;font-family:DejaVu Sans;direction:rtl"><span class="pageNumber"></span> / <span class="totalPages"></span> · Easy2Book</div>';
    await pg.pdf({ path: out, format: 'A4', landscape: land, printBackground: true, displayHeaderFooter: true,
      headerTemplate: '<div></div>', footerTemplate: footer, margin: { top: '20mm', bottom: '20mm', left: '16mm', right: '16mm' } });
    await pg.close();
  }
  await br.close();
})();
