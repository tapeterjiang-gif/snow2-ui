// Run with the device preview on localhost:4173. Uses an isolated browser profile.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{
  const p=await browser.newPage({viewport:{width:720,height:720},reducedMotion:'reduce'});
  p.setDefaultTimeout(3500);
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.goto('http://127.0.0.1:4173/device.html?embed=1&settings-section=sound');
  const indicator=p.locator('.status-alarm');
  const layout=()=>p.locator('.status .clock,.page-indicator,.battery').evaluateAll(els=>els.map(e=>e.getBoundingClientRect().x));
  const click=selector=>p.locator(selector).click();
  const add=()=>click('[data-action="new-alarm"]');
  const save=()=>click('[form="settings-alarm-form"]');
  const remove=async()=>{
   await click('[data-go="alarm:0"]');
   await click('[data-action="delete-alarm"]');
   await click('[data-confirm]');
  };
  const shot=async name=>{
   if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/alarm-'+name+'.png',clip:{x:0,y:0,width:720,height:name==='indoor'?720:80}});
  };
  await p.locator('[data-action="new-alarm"]').waitFor();
  const positions=await layout();
  assert(await indicator.isHidden());
  await add();
  assert(await indicator.isHidden());
  await save();
  assert(await indicator.isVisible());
  await shot('settings');
  await add();await save();
  assert.equal(await indicator.count(),1);
  await remove();
  assert(await indicator.isVisible());
  await p.reload();
  assert(await indicator.isVisible());
  for(const page of ['indoor','outdoor']){
   await p.evaluate(page=>setPage(page),page);
   await p.waitForTimeout(240);
   assert(await indicator.isVisible());
   assert.deepEqual(await layout(),positions);
   await shot(page);
  }
  await p.evaluate(()=>setChargingPreview(75));
  await shot('charging');
  await click('.page-indicator button:last-child');
  await click('[data-go="sound"]');
  await remove();
  assert(await indicator.isHidden());
  await p.reload();
  assert(await indicator.isHidden());
  assert.deepEqual(errors,[]);
  console.log('Alarm creation, multiple records, deletion, reload and status layout passed.');
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
