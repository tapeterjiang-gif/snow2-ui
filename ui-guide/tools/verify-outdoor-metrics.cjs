const {chromium}=require('playwright'),assert=require('assert');
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME_PATH||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});const errors=[];
try{const p=await b.newPage({viewport:{width:720,height:720}});p.on('pageerror',e=>errors.push(e.message));await p.goto('http://127.0.0.1:4173/device.html?embed=1#outdoor');await p.evaluate(()=>document.fonts.ready);
const ids=await p.evaluate(()=>outdoorMetrics.map(m=>m.id));assert.equal(ids.length,10);assert(!ids.includes('pollen'));assert(!/花粉|Pollen/.test(await p.locator('#outdoor').innerText()));
const rows=await p.locator('[data-outdoor-index]').evaluateAll(es=>{const ys={};for(const e of es){const r=e.getBoundingClientRect(),k=Math.round(r.y);ys[k]=(ys[k]||0)+1}return Object.values(ys)});assert.deepEqual(rows,[3,3,3]);
const gap=await p.locator('[data-outdoor-metric=co]').evaluate(e=>e.querySelector('.rating').getBoundingClientRect().top-e.querySelector('.pollutant-unit').getBoundingClientRect().bottom);assert(gap>=6,'CO unit spacing '+gap);
for(const id of ids){const card=p.locator('[data-outdoor-metric="'+id+'"]');if(await card.count())await card.click();assert.equal(await p.evaluate(()=>outdoorPrimary.id),id);assert.equal(await p.locator('[data-outdoor-index]').count(),9);if(!['temperature','humidity','aqi'].includes(id)){
 assert.equal(await p.locator('#outdoor .weather-trend-panel,#outdoor .weather-trend-plot').count(),0);
 await p.evaluate(()=>openMetricHistory(outdoorPrimary,'outdoor'));
 assert(await p.locator('#history-page').isHidden());
 await p.locator('.combined-current').click();
 await p.locator('#reading-insight').waitFor({state:'visible',timeout:3000});
 await p.keyboard.press('Escape');
 continue
}
if(id==='aqi'){
 assert.equal(await p.locator('.weather-icon').count(),0);
 assert.equal(await p.locator('.weather-trend-panel .metric-trend-bars rect').count(),8);
 await p.locator('.combined-current').click();
 await p.locator('#reading-insight').getByText(/HJ 633/).first().waitFor();
 await p.keyboard.press('Escape');
}
await p.locator('.weather-trend-panel').click();await p.locator('#history-page').waitFor({state:'visible'});await p.locator('.hist-tabs button').last().click();assert((await p.locator('.hist-tabs button').last().innerText()).includes('7'));if(id==='aqi'){assert.equal(await p.locator('.hist-weather-icon').count(),0);assert.equal(await p.locator('.hist-day-range').count(),7)}await p.locator('.hist-back').click()}
await p.evaluate(()=>showEnvironmentSaver());assert.equal(await p.locator('.orbit-outer').count(),9);const steps=await p.locator('.orbit-outer').evaluateAll(es=>{const a=es.map(e=>(Math.atan2(parseFloat(e.style.top)-50,parseFloat(e.style.left)-50)*180/Math.PI+360)%360).sort((a,b)=>a-b);return a.map((v,i)=>(a[(i+1)%a.length]-v+360)%360)});steps.forEach(a=>assert(Math.abs(a-40)<.02,'Orbit spacing '+a));
await p.evaluate(()=>showFlipSaver());assert.equal(await p.locator('.flip-outdoor-single>div').count(),3);assert(!/花粉|Pollen/.test(await p.locator('#flip-saver').innerText()));
await p.goto('http://127.0.0.1:4173/device.html?embed=1&lang=en#screensaver');assert.equal(await p.locator('.orbit-outer').count(),9);assert(!/Pollen/.test(await p.locator('#environment-saver').innerText()));assert.deepEqual(errors,[]);console.log(JSON.stringify({outdoorMetrics:10,cards:9,rows,swaps:ids.length,forecasts:3,currentOnly:7,screensavers:2,orbitSpacing:40,errors}));
}finally{await b.close()}})().catch(e=>{console.error(e);process.exit(1)});
