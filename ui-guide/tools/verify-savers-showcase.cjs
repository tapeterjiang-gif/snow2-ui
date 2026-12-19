const {chromium}=require('playwright'),fs=require('fs');
const assert=(v,m)=>{if(!v)throw Error(m)};
(async()=>{
 const browser=await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});
 const page=await browser.newPage({viewport:{width:1440,height:1000},timezoneId:'Asia/Shanghai'}),errors=[],bad=[];
 page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400)bad.push(r.status()+' '+r.url())});
 await page.goto('http://127.0.0.1:4173/ui-guide/savers.html');
 const frame=page.frameLocator('#saver-demo-frame');
 await frame.locator('#analog-saver').waitFor({state:'visible'});
 await page.waitForTimeout(200);assert(await page.evaluate(()=>scrollY)===0,'Initial scroll');
 for(const key of ['day','night','auto']){
  await page.locator(`[data-scene=${key}]`).click();
  const hour=await frame.locator('body').evaluate(()=>new Date().getHours());
  assert(key==='auto'||hour===(key==='day'?12:23),'Scene '+key+' '+hour);
 }
 await page.screenshot({path:'/tmp/savers-redesign-desktop.png'});
 assert(await page.locator('[data-saver]').count()===2 && await page.locator('[data-saver=orbit]').count()===0,'Clock options');
 await frame.locator('#analog-saver').waitFor({state:'visible'});
 const hand=frame.locator('.analog-hands .second');
 const startAngle=await hand.getAttribute('transform');
 const labels=()=>frame.locator('.subdial-face text:last-child').allTextContents();
 const first=await labels();
 await page.locator('#saver-next-minute').click();
 await frame.locator('.subdial-face').nth(4).waitFor({state:'attached',timeout:1500});
 assert(await frame.locator('.subdial-face g[stroke]').count()===5,'Rating ticks must turn with each face');
 await page.waitForTimeout(1600);
 assert(first.join(',')==='温度,湿度,CO₂,PM2.5' && (await labels()).join(',')==='PM10,湿度,CO₂,PM2.5','First dial '+await labels());
 assert(startAngle!==await hand.getAttribute('transform'),'Second hand frozen');
 await frame.locator('#analog-saver').click();await page.locator('#saver-replay').click();
 await frame.locator('#analog-saver').waitFor({state:'visible'});
 assert((await labels()).join()===first.join(),'Replay group');
 for(const lang of ['zh-TW','en','ja','de','ru','zh-CN']){
  await page.selectOption('#dial-language',lang);
  await frame.locator('#analog-saver[lang="'+lang+'"]').waitFor({state:'visible',timeout:4000});
  await frame.locator('#analog-saver').evaluate(async el=>{
   await el.ownerDocument.fonts.ready;
   const win=el.ownerDocument.defaultView;
   const check=()=>{
    const titles=el.querySelectorAll('.subdial-face text:last-child');
    if(titles.length!==4||[...titles].some(t=>!t.textContent||t.getComputedTextLength()>64.1))throw Error('Dial title width '+el.lang);
   };
   check();
   for(let i=0;i<8;i++){
   const before=[...el.querySelectorAll(".subdial-face")];
   win.turnAnalogDials();
   el.getAnimations({subtree:true}).forEach(a=>a.finish());
   await new Promise(resolve=>win.requestAnimationFrame(()=>win.requestAnimationFrame(resolve)));
   check();
   if(before.filter(face=>!face.isConnected).length!==1||before[i%4].isConnected)throw Error("Clockwise order");
   }
  });
 }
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
  await button.click();assetCount+=await lib.locator('figure[data-asset-group]:not([hidden]), .weather-board:not([hidden]) figure').count();
 }
 assert(assetCount===28,'Assets '+assetCount);assert(await page.locator('.digit-texture-grid figure').count()===10,'Digits');
 assert(await page.locator('a[href*="horizon"],iframe[src*="horizon"]').count()===0,'Deferred horizon shown');
 const weatherIcons=page.locator('[data-try-weather]');
 assert(await weatherIcons.count()===25,'Weather assets');
 await page.locator('[data-try-weather="showers"][data-period="night"]').click();
 assert(await page.locator('dialog[open]').count()===0,'Weather preview intercepted');
 assert((await frame.locator('.flip-climate-icon').getAttribute('src')).endsWith('showers-night.svg'),'Night shower');
 await page.locator('[data-saver=analog]').click();
 await frame.locator('#analog-saver .a-weather img[src$="showers-night.svg"]').waitFor({state:'visible',timeout:3000});
 await page.locator('[data-scene=day]').click();
 assert((await frame.locator('.a-weather img').getAttribute('src')).endsWith('showers-day.svg'),'Day shower');
 const urls=await page.locator('a[href],img[src],link[href]').evaluateAll(es=>[...new Set(es.map(e=>e.tagName==='IMG'?e.src:e.href).filter(u=>u.startsWith(location.origin)&&!u.includes('#')))]);
 for(const url of urls){const r=await page.request.get(url);assert(r.status()===200,'Missing '+url)}
 await page.locator('#analog-handoff').evaluate(e=>e.scrollIntoView({block:'start',behavior:'instant'}));await page.waitForTimeout(100);await page.screenshot({path:'/tmp/savers-redesign-handoff.png'});
 await page.setViewportSize({width:390,height:844});await page.goto('http://127.0.0.1:4173/ui-guide/savers.html');await frame.locator('#analog-saver').waitFor({state:'visible'});
 assert(await page.evaluate(()=>document.documentElement.scrollWidth)<=390,'Mobile overflow');
 const rect=await page.locator('#saver-demo-frame').boundingBox();assert(rect.y+rect.height<844,'Mobile demo below fold '+JSON.stringify(rect));
 await page.screenshot({path:'/tmp/savers-redesign-mobile.png'});
 await page.locator('#flip-handoff').evaluate(e=>e.scrollIntoView({block:'start',behavior:'instant'}));await page.waitForTimeout(100);await page.screenshot({path:'/tmp/savers-redesign-mobile-handoff.png'});
 assert(await page.evaluate(()=>document.documentElement.scrollWidth)<=390,'Mobile handoff overflow');
 const chapters=page.locator('#clock-guide details');
 assert(await chapters.count()===7,'Guide chapter count');
 for(const chapter of await chapters.all()){
  await chapter.locator('summary').click();
  assert(await chapter.locator('.clock-body').isVisible(),'Chapter not expanded');
  assert(await page.evaluate(()=>document.documentElement.scrollWidth)<=390,'Guide mobile overflow');
  await chapter.locator('summary').click();
 }
 assert(!errors.length&&!bad.length,JSON.stringify({errors,bad}));
 const result={styles:2,previewScenes:3,subdialFlip:true,analogLanguages:6,flipAnimation:true,wakeAndReplay:true,assetGroups:2,weatherIcons:25,assets:assetCount,digits:10,checkedLocalResources:urls.length,mobileViewport:390,mobilePreview:rect,browserErrors:errors,badResources:bad,targetBoardVerified:false};
 fs.writeFileSync('ui-guide/savers-showcase-verification.json',JSON.stringify(result,null,2));console.log(JSON.stringify(result));await browser.close();
})().catch(e=>{console.error(e);process.exit(1)});
