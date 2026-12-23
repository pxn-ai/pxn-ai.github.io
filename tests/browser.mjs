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
    await page.getByRole('button',{name:'Switch to light mode'}).click();
    await page.waitForTimeout(330);
    if(width===1280) console.log('VIEWlight '+(await page.screenshot({type:'jpeg',quality:70})).toString('base64'));
    await page.goto('http://127.0.0.1:4010/projects/');
    await page.waitForFunction(()=>[...document.images].slice(0,3).every(i=>i.complete));
    assert.equal(await page.locator('.collection a.card').count(),16);
    await page.locator('#search').fill('IMU');
    await page.waitForFunction(()=>location.search.includes('IMU'));
    await page.locator('#search').clear();
    await page.getByRole('button',{name:'Robotics',exact:true}).click();
    assert.equal(await page.locator('.collection .card:visible').count(),3);
    await page.getByRole('button',{name:'All',exact:true}).click();
    if(width===1280) console.log('VIEWgrid '+(await page.screenshot({type:'jpeg',quality:65})).toString('base64'));
    await page.locator('.collection .endurance').click();
    await page.getByRole('heading',{level:1}).waitFor();
    await page.evaluate(()=>document.fonts.ready);
    if(width===1280) console.log('VIEWcase '+(await page.screenshot({type:'jpeg',quality:65})).toString('base64'));
    await page.locator('.shot').first().click();
    await page.getByRole('button',{name:'Next image'}).click();
    assert.match(await page.locator('#caption').innerText(),/RP2354B/);
    await page.keyboard.press('Escape');
    assert.deepEqual(errors, []);
    console.log('Home passed at', width);
    await page.close();
  }
} finally {
  await browser.close();
}
