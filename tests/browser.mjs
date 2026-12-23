import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { readFileSync, mkdirSync } from 'node:fs';

mkdirSync('test-results',{recursive:true});
const projects=JSON.parse(readFileSync('src/data/projects.json','utf8'));
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
const base='http://127.0.0.1:4010';
const errors=[];

async function verify(page){
  await page.evaluate(()=>document.fonts.ready);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),
    'Horizontal overflow on '+page.url()+' at '+page.viewportSize().width);
  assert.deepEqual(errors,[]);
}
async function shot(page,name){
  await page.evaluate(()=>Promise.all([...document.images].filter(img=>img.src && img.getClientRects().length>0 && img.getBoundingClientRect().top<innerHeight).map(img=>img.decode())));
  await page.waitForTimeout(200);
  await page.screenshot({path:'test-results/'+name+'.png'});
}
// Sample the composited WebGL image. Controls alone can work on a blank canvas.
async function boardPixels(page){
  return page.locator('.model canvas').evaluate(async canvas=>{
    await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
    const sample=document.createElement('canvas');
    sample.width=96;sample.height=64;
    const ctx=sample.getContext('2d');
    ctx.drawImage(canvas,0,0,96,64);
    const rgba=ctx.getImageData(0,0,96,64).data;
    let filled=0;
    for(let i=3;i<rgba.length;i+=4)if(rgba[i]>120)filled++;
    return filled;
  });
}
try{
  for(const width of [390,1280,320,768,1024]){
    const page=await browser.newPage({viewport:{width,height:850},colorScheme:'dark',reducedMotion:'reduce'});
    page.setDefaultTimeout(12000);
    page.on('pageerror',e=>{console.log(e.message);errors.push(e.message)});
    page.on('response',r=>{if(r.status()>=400)errors.push(r.url())});
    const click=async name=>page.getByRole('button',{name,exact:true}).click();
    const load=async url=>{await page.goto(base+url);await verify(page)};
    await load('/');
    await page.getByRole('heading',{name:/Pasan Kaluarachchi/i}).waitFor();
    assert.ok(await page.locator('a[download]').count());
    if(width<=768){await click('Open menu');await page.keyboard.press('Escape');assert.equal(await page.locator('#nav').isVisible(),false)}
    if(width===1280||width===390)await shot(page,'home'+width);
    await click('Switch to light mode');
    if(width===1280)await shot(page,'light');
    await load('/projects/');
    assert.equal(await page.locator('html').getAttribute('data-theme'),'light');
    assert.equal(await page.locator('.collection a.card').count(),16);
    await page.locator('#search').fill('IMU');
    await page.waitForFunction(()=>location.search.includes('IMU'));
    await page.locator('#search').fill('no-such-tool');
    await click('Clear filters');
    await click('Robotics');
    assert.equal(await page.locator('.collection .card:visible').count(),3);
    await click('All');
    if(width===1280)await shot(page,'grid');
    await page.locator('.collection .endurance').click();
    await page.getByRole('heading',{level:1}).waitFor();
    if(width===1280)await shot(page,'case');
    await page.locator('.shot').first().click();
    await click('Next image');
    assert.match(await page.locator('#caption').innerText(),/RP2354B/);
    await page.keyboard.press('Escape');
    await click('Switch to dark mode');
    await load('/lab/');
    await page.waitForSelector('astro-island:not([ssr])',{state:'attached'});
    await click('Top');
    await page.locator('.pin').first().click();
    await page.locator('.parts p').getByText(/Switch the controller/).waitFor();
    await click('Copper');
    await page.getByText('Top copper',{exact:true}).waitFor();
    await click('Bottom');
    await verify(page);
    if(width===1280||width===390)await shot(page,'board'+width);
    if(width===1280||width===390){
      await click('3D');
      await page.locator('.model canvas').waitFor();
      const start=await boardPixels(page);
      await click('Rotate right');
      const rotated=await boardPixels(page);
      await page.locator('#layers').press('End');
      await page.waitForFunction(()=>document.querySelector('#layers').value==='100');
      if(width===1280)await shot(page,'model');
      console.log('VIEWmodel'+width+' '+(await page.screenshot({type:'jpeg',quality:76})).toString('base64'));
      const expanded=await boardPixels(page);
      await click('Reset view');
      const reset=await boardPixels(page);
      console.log('Visible board samples',{width,start,rotated,expanded,reset});
      assert.ok(Math.min(start,rotated,expanded,reset)>200,'Missing 3D board');
      assert.ok(Math.abs(start-rotated)>10,'Rotation did not affect the board');
      assert.ok(Math.abs(expanded-rotated)>10,'Layer spacing did not affect the board');
      assert.ok(Math.abs(start-reset)<20,'Reset failed to restore the initial view');
      await verify(page);
    }
    await page.getByRole('link',{name:/Radio simulator/}).click();
    await click('64-QAM');
    await page.locator('#snr').press('Home');
    await page.getByText('0 dB',{exact:true}).waitFor();
    await verify(page);
    if(width===1280)await shot(page,'radio');
    await page.getByRole('link',{name:/Maze solver/}).click();
    await click('Step');
    await page.locator('.key').filter({hasText:/1 \/ /}).waitFor();
    await click('New maze');
    await page.getByLabel('Show distances').check();
    await page.locator('#speed').press('End');
    await click('Run maze');
    await page.locator('.key').filter({hasText:/Goal reached/}).waitFor();
    await click('Reset');
    await verify(page);
    if(width===1280)await shot(page,'maze');
    if(width===390||width===1280){
      for(const p of projects){
        await load('/projects/'+p.slug+'/');
        assert.equal(await page.locator('h1').count(),1);
        assert.equal(await page.locator('.shot').count(),p.images.length);
      }
      await load('/lab/#radio');
      await page.getByRole('button',{name:'QPSK'}).waitFor();
      await verify(page);
    }
    console.log('Passed at',width);
    await page.close();
  }
}finally{await browser.close()}
