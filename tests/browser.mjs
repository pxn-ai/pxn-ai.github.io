import { chromium } from 'playwright';
import assert from 'node:assert/strict';

const browser = await chromium.launch({ channel: 'chrome' });
try {
  for (const width of [390, 1280]) {
    const page = await browser.newPage({ viewport: { width, height: 850 }, colorScheme:'dark', reducedMotion: 'reduce' });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('response', response => {
      if (response.status() >= 400) errors.push(response.url());
    });
    await page.goto('http://127.0.0.1:4010/');
    await page.getByRole('heading', { name: /Pasan Kaluarachchi/i }).first().waitFor();
    assert.ok(await page.locator('a[download]').count());
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await page.evaluate(()=>document.fonts.ready);
    console.log('VIEW'+width+' '+(await page.screenshot({type:'jpeg',quality:72})).toString('base64'));
    assert.deepEqual(errors, []);
    console.log('Home passed at', width);
    await page.close();
  }
} finally {
  await browser.close();
}
