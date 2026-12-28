// Run from the repository root with the device preview on port 4173.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{
  const p=await browser.newPage({viewport:{width:720,height:720},reducedMotion:'reduce'});
  p.setDefaultTimeout(3000);
  const errors=[];
  p.on('pageerror',err=>errors.push(err.message));
  await p.clock.install({time:new Date(2026,0,1)});
  await p.clock.pauseAt(new Date(2026,0,1,0,0,3));
  await p.goto('http://127.0.0.1:4173/device.html?embed=1');
  await p.evaluate(()=>document.fonts.ready);
  const chip=p.locator('.status-update');
  const click=selector=>p.locator(selector).click();
  const back=()=>click('#settings-page [data-back]');
  const shot=async name=>{
   if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/status-'+name+'.png',clip:{x:0,y:0,width:720,height:['indoor','outdoor'].includes(name)?720:72}});
  };
  for(const page of ['indoor','outdoor']){
   await p.evaluate(page=>setPage(page),page);
   await p.clock.runFor(100);
   assert(await chip.isVisible());
   assert.equal(await chip.textContent(),'有更新');
   await shot(page);
   await chip.click();
   assert(await p.locator('.firmware-view.is-available').isVisible());
   assert(await chip.isHidden());
   await back();
   assert.equal(await p.evaluate(()=>currentPage),page);
  }
  await p.evaluate(()=>setChargingPreview(75));
  await shot('charging');
  assert(await chip.evaluate(el=>el.getBoundingClientRect().right<document.querySelector('.charge-bolt').getBoundingClientRect().left));
  await p.evaluate(()=>openMetricHistory(primary));
  assert(await chip.isHidden());
  await p.evaluate(()=>setPage('indoor'));
  await click('.hero-value');
  assert(await chip.isHidden());
  await p.evaluate(()=>setPage('outdoor'));
  assert(await chip.isVisible());
  for(const kind of ['Flip','Analog']){
   await p.evaluate(k=>window['show'+k+'Saver'](),kind);
   assert(await chip.isHidden());
   await p.evaluate(k=>window['hide'+k+'Saver'](),kind);
  }
  await click('.page-indicator button:last-child');
  assert(await chip.isHidden());
  assert(await p.locator('.firmware-shortcut').isVisible());
  await click('.firmware-shortcut');
  await back();
  assert(await p.locator('.settings-home-content').isVisible());
  await p.evaluate(()=>setPage('outdoor'));
  await chip.click();
  await click('[data-action="install-update"]');
  await back();
  await p.clock.runFor(2275);
  assert.equal(await chip.textContent(),'65%');
  await shot('download');
  await chip.click();
  assert.equal(await p.locator('.transfer-meta b').textContent(),'65%');
  await back();
  await p.clock.runFor(1750);
  assert.equal(await chip.textContent(),'校验中');
  await shot('verify');
  await p.clock.runFor(1500);
  assert.equal(await chip.textContent(),'待安装');
  await shot('ready');
  await chip.click();
  await click('[data-action="install-update"]');
  await p.clock.runFor(10500);
  assert(await p.locator('.firmware-view.is-latest').isVisible());
  await back();
  assert.equal(await p.evaluate(()=>currentPage),'outdoor');
  assert(await chip.isHidden());
  await p.evaluate(()=>setPage('indoor'));
  assert(await chip.isHidden());
  assert.deepEqual(errors,[]);
  console.log('Status update navigation, progress, deferral, installation and visibility passed.');
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
