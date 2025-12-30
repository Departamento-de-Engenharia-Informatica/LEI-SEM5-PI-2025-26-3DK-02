const puppeteer = require('puppeteer');
const fs = require('fs');
(async () => {
  const browser = await puppeteer.launch({args:['--no-sandbox','--disable-setuid-sandbox']});
  const page = await browser.newPage();
  page.setDefaultNavigationTimeout(30000);

  page.on('console', msg => {
    console.log('PAGE LOG:', msg.type(), msg.text());
  });
  page.on('pageerror', err => console.log('PAGE ERROR:', err.toString()));
  page.on('requestfailed', r => console.log('REQ FAIL:', r.url(), r.failure().errorText));

  try {
    const res = await page.goto('http://localhost:4201/port3d-dev', { waitUntil: ['networkidle2', 'domcontentloaded'] });
    console.log('response status:', res && res.status());

    // wait a bit for scripts to run
    await page.waitForTimeout(2000);

    const hasViewport = await page.$('#viewport') !== null;
    console.log('#viewport present?', hasViewport);

    const canvasCount = await page.$$eval('#viewport canvas', els => els.length);
    console.log('canvas count inside #viewport:', canvasCount);

    const html = await page.content();
    fs.writeFileSync('puppeteer-page.html', html);

    await page.screenshot({ path: 'port3d-test.png', fullPage: true });
    console.log('screenshot saved to port3d-test.png');
  } catch (e) {
    console.error('Test error', e);
  } finally {
    await browser.close();
  }
})();

