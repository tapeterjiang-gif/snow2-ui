const {chromium} = require('playwright');
const assert = require('node:assert/strict');
const base = 'http://127.0.0.1:4173/ui-guide/';

(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
  });
  const page = await browser.newPage({reducedMotion:'reduce'});
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.setDefaultTimeout(5000);
  const galleries = {home:'#screen-library .grid', settings:'#settings-gallery .grid', savers:'.saver-design-grid'};
  try {
    for (const file of ['home','settings','savers','power','outdoor-combinations']) {
      await page.goto(base + file + '.html');
      await page.addStyleTag({content:'html,body{scroll-behavior:auto!important}'});
      for (const width of [320,375,390,430,760,768,820,960,1024,1280,1440]) {
        await page.setViewportSize({width,height:844});
        await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))));
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), file+' overflow at '+width);
      }
      if (file === 'outdoor-combinations') {
        await page.setViewportSize({width:390,height:844});
        await page.locator('.counts [href="#count-5"]').click();
        await page.locator('.counts [href="#count-5"][aria-current]').waitFor();
        const target = await page.locator('#count-5').boundingBox();
        assert.ok(target.y >= 54 && target.y <= 90);
        continue;
      }
      for (const width of [1440,390]) {
        await page.setViewportSize({width,height:844});
        const hashes = await page.locator('.page-index a[href^="#"]').evaluateAll(links => links.map(a=>a.hash));
        assert.ok(hashes.length >= 2);
        for (const hash of hashes) {
          await page.locator('.page-index summary').click();
          await page.locator('.page-index a[href="'+hash+'"]').click();
          await page.waitForFunction(id => {
            const top = document.querySelector(id).getBoundingClientRect().top;
            return top >= document.querySelector('.site-nav').offsetHeight-1 && top <= 130;
          },hash);
          if (hash === '#outdoor-layouts') {
            const layouts = page.locator('.outdoor-layout-grid iframe');
            assert.equal(await layouts.count(),9);
            for (const [index,screen] of (await layouts.all()).entries()) {
              await screen.scrollIntoViewIfNeeded();
              const frame = screen.contentFrame();
              await frame.locator('#outdoor[data-count="'+(index+2)+'"]:visible').waitFor();
              const cards = frame.locator('[data-outdoor-index]');
              assert.equal(await cards.count(),[6,8].includes(index+2)?index:index+1);
              await cards.first().click();
              await frame.locator('.weather-location').filter({hasText:'相对湿度'}).waitFor();
              await cards.first().click();
              await frame.locator('.weather-location').filter({hasText:'温度'}).waitFor();
            }
          }
        }
        if (!galleries[file]) continue;
        if (file === 'home') await page.locator('[data-library="history"]').click();
        if (file === 'settings') await page.locator('[data-settings-filter="rating"]').click();
        const previews = page.locator(galleries[file]+' .preview-link:visible');
        const count = await previews.count();
        await previews.first().click();
        const dialog = page.locator('dialog.guide-preview[open]');
        await dialog.waitFor();
        await page.keyboard.press('ArrowRight');
        assert.equal(await dialog.locator('span').textContent(), '2 / '+count);
        assert.equal(await dialog.locator('img').getAttribute('src'),await previews.nth(1).locator('img').evaluate(el=>el.src));
        await page.keyboard.press('Escape');
        await dialog.waitFor({state:'hidden'});
        if (file !== 'home') continue;
        await page.locator('.redlines .preview-link').nth(1).click();
        await dialog.locator('.preview-size').click();
        await page.waitForFunction(() => document.querySelector('.preview-viewport').scrollWidth >= 1040);
        await page.keyboard.press('Escape');
        const periods = [];
        for (const link of await page.locator('[data-data-demo]').all()) {
          await link.click();
          const tab = page.frameLocator('#detail-demo-frame').locator('#history-page:visible [data-period][aria-pressed="true"]');
          periods.push(await tab.textContent());
        }
        assert.deepEqual(periods,['过去 24 小时','过去 30 天','未来 24 小时','未来 7 天']);
      }
    }
    // Exercise the ordinary entrance animation, which changes the readout's offset parent.
    await page.emulateMedia({reducedMotion:'no-preference'});
    await page.goto(base+'home.html?pmDigits=3');
    const demo=page.frameLocator('#monitor-demo-frame');
    await page.locator('#monitor-demo-frame').scrollIntoViewIfNeeded();
    await demo.locator('.pm-pair[data-indoor-id="pm25"]').click();
    for (const name of ['PM2.5','PM10']) {
      const hero=demo.locator('#hero.pm-primary');
      const reading=await hero.evaluate(async el=>{
        const readout=el.querySelector('.readout');
        await Promise.all(readout.getAnimations().map(a=>a.finished));
        const box=selector=>el.querySelector(selector).getBoundingClientRect();
        return {name:el.querySelector('.name').dataset.selected,title:el.querySelector('.name').textContent,
          chartGap:(box('.history-entry').left-box('.unit').right)*720/el.closest('.screen').getBoundingClientRect().width,
          gap:box('.pm-switch').left-box('strong').right,
          unitGap:box('.unit').left-box('.pm-switch').right};
      });
      assert.equal(reading.name,name);
      assert.equal(reading.title,name==='PM2.5'?'PM2.5/10':'PM10/2.5');
      assert.ok(reading.chartGap>=28 && reading.gap>0 && reading.unitGap>0 && reading.unitGap<18,JSON.stringify(reading));
      if(name==='PM2.5')await hero.locator('.pm-switch').click();
    }
    const pair=demo.locator('.pm-pair');
    for(const reverse of [true,false]){
      const values=reverse?['256','123']:['123','256'];
      const title=reverse?'PM10/2.5':'PM2.5/10';
      for(const target of ['strong:first-child','.pm-slash','strong:last-of-type','.unit','.name','.rating','.grade-bar']){
        await demo.locator('#grid [data-indoor-id="co2"]').click();
        assert.equal(await pair.locator('.name').textContent(),title);
        assert.deepEqual(await pair.locator('strong').allTextContents(),values);
        await pair.locator(target).click();
        assert.equal(await demo.locator('#hero strong').textContent(),values[0]);
        assert.equal(await demo.locator('#hero .name').textContent(),title);
      }
      await demo.locator('#hero .pm-switch').click();
    }
    for(const sensor of ['etvoc','hcho']){
      await page.locator('[data-sensors="'+sensor+'"]').click();
      await page.locator('#monitor-metrics [data-metric="co2"]').click();
      assert.equal(await page.locator('#monitor-metrics button').count(),7);
      assert.equal(await demo.locator('#grid .tile').count(),6);
      assert.equal(await demo.locator('.pm-pair').count(),0);
      for(const id of ['pm25','pm10',sensor]){
        await demo.locator('#grid [data-indoor-id="'+id+'"]').click();
        assert.equal(await demo.locator('.pm-switch').count(),0);
        assert.equal(await demo.locator('#hero .name').textContent(),{pm25:'PM2.5',pm10:'PM10',etvoc:'VOC 指数',hcho:'甲醛'}[id]);
      }
    }
    await page.locator('[data-sensors="both"]').click();
    await pair.waitFor();
    assert.deepEqual(errors, []);
    console.log('Guide navigation, responsive widths, image inspection and data ranges passed.');
  } finally {
    await browser.close();
  }
})().catch(e=>{console.error(e);process.exitCode=1});
