const {chromium}=require('playwright'),fs=require('fs');
const assert=(v,m)=>{if(!v)throw Error(m)};
(async()=>{
 const browser=await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});
 const page=await browser.newPage({viewport:{width:1440,height:1000},timezoneId:'Asia/Shanghai'}),errors=[],bad=[];
 page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400)bad.push(r.status()+' '+r.url())});
 await page.goto('http://127.0.0.1:4173/ui-guide/savers.html');
 const frame=page.frameLocator('#saver-demo-frame');
 await frame.locator('#environment-saver').waitFor({state:'visible'});
 await page.waitForTimeout(200);assert(await page.evaluate(()=>scrollY)===0,'Initial scroll');
 for(const key of ['day','night','auto']){
  await page.locator(`[data-scene=${key}]`).click();
  const hour=await frame.locator('body').evaluate(()=>new Date().getHours());
  assert(key==='auto'||hour===(key==='day'?12:23),'Scene '+key+' '+hour);
 }
 await page.screenshot({path:'/tmp/savers-redesign-desktop.png'});
 await page.locator('[data-saver=flip]').click();await frame.locator('#flip-saver').waitFor({state:'visible'});
 await page.waitForTimeout(100);assert(await page.evaluate(()=>scrollY)===0,'Switch scroll');
 await page.locator('[data-scene=day]').click();const before=await frame.locator('.flip-clock').innerText();
 await page.locator('#saver-next-minute').click();
 await frame.locator('.flip-leaf').first().waitFor({state:'attached'});
 await page.waitForTimeout(950);const after=await frame.locator('.flip-clock').innerText();assert(before!==after,'Minute did not change');
 await page.screenshot({path:'/tmp/savers-redesign-flip.png'});
 await frame.locator('#flip-saver').click({position:{x:30,y:30}});await page.waitForTimeout(100);
 assert((await page.locator('#saver-demo-caption').innerText()).includes('已唤醒'),'Wake state');
 await page.locator('#saver-replay').click();await frame.locator('#flip-saver').waitFor({state:'visible'});
 let assetCount=0;
 for(const lib of await page.locator('.saver-asset-library').all())for(const button of await lib.locator('[data-asset-filter]').all()){
  await button.click();assetCount+=await lib.locator('[data-asset-group]:not([hidden])').count();
 }
 assert(assetCount===19,'Assets '+assetCount);assert(await page.locator('.digit-texture-grid figure').count()===10,'Digits');
 assert(await page.locator('a[href*="horizon"],iframe[src*="horizon"]').count()===0,'Deferred horizon shown');
 const urls=await page.locator('a[href],img[src],link[href]').evaluateAll(es=>[...new Set(es.map(e=>e.tagName==='IMG'?e.src:e.href).filter(u=>u.startsWith(location.origin)&&!u.includes('#')))]);
 for(const url of urls){const r=await page.request.get(url);assert(r.status()===200,'Missing '+url)}
 await page.locator('#orbit-handoff').evaluate(e=>e.scrollIntoView({block:'start',behavior:'instant'}));await page.waitForTimeout(100);await page.screenshot({path:'/tmp/savers-redesign-handoff.png'});
 await page.setViewportSize({width:390,height:844});await page.goto('http://127.0.0.1:4173/ui-guide/savers.html');await frame.locator('#environment-saver').waitFor({state:'visible'});
 assert(await page.evaluate(()=>document.documentElement.scrollWidth)<=390,'Mobile overflow');
 const rect=await page.locator('#saver-demo-frame').boundingBox();assert(rect.y+rect.height<844,'Mobile demo below fold '+JSON.stringify(rect));
 await page.screenshot({path:'/tmp/savers-redesign-mobile.png'});
 await page.locator('#flip-handoff').evaluate(e=>e.scrollIntoView({block:'start',behavior:'instant'}));await page.waitForTimeout(100);await page.screenshot({path:'/tmp/savers-redesign-mobile-handoff.png'});
 assert(await page.evaluate(()=>document.documentElement.scrollWidth)<=390,'Mobile handoff overflow');
 assert(!errors.length&&!bad.length,JSON.stringify({errors,bad}));
 const result={styles:2,previewScenes:3,flipAnimation:true,wakeAndReplay:true,assetGroups:6,assets:assetCount,digits:10,checkedLocalResources:urls.length,mobileViewport:390,mobilePreview:rect,browserErrors:errors,badResources:bad,targetBoardVerified:false};
 fs.writeFileSync('ui-guide/savers-showcase-verification.json',JSON.stringify(result,null,2));console.log(JSON.stringify(result));await browser.close();
})().catch(e=>{console.error(e);process.exit(1)});
