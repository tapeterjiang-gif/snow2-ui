const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
 const page=await browser.newPage({viewport:{width:1440,height:980},reducedMotion:'reduce'});
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.on('response',r=>{if(r.status()>=400)errors.push(r.url())});
 try{
  await page.goto('http://127.0.0.1:4173/ui-guide/outdoor-combinations.html');
  const groups=await page.evaluate(()=>outdoorCombinations);
  assert.equal(groups.reduce((s,row)=>s+row[1],0),5626);
  assert.equal(new Set(groups.map(([ids])=>ids.slice().sort().join())).size,93);
  assert.equal(await page.locator('article').count(),9);
  const tested=await Promise.all(Array.from({length:9},async(_,index)=>{
   const article=page.locator('article').nth(index);
   const combos=await page.evaluate(n=>combinationsByCount(n),index+2);
   const select=article.locator('select');
   assert.equal(await select.locator('option').count(),combos.length);
   const frame=await (await article.locator('iframe').elementHandle()).contentFrame();
   for(const [i,[ids]] of combos.entries()){
    if(i)await select.selectOption(String(i));
    await frame.waitForURL(url=>url.searchParams.get('outdoor-items')===ids.join(','));
    await frame.locator('[data-outdoor-index]').first().waitFor();
    await frame.evaluate(()=>document.fonts.ready);
    const problems=await frame.evaluate(async ids=>{
     const tick=()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
     const bad=[];
     const bbox=el=>el.getBoundingClientRect();
     const paired=[4,6].includes(ids.length)&&ids.includes('pm25')&&ids.includes('pm10');
     const check=()=>{
      const row=bbox(document.querySelector('.outdoor-location-label'));
      if(Math.round(row.top)!==79||Math.round(row.height)!==20||Math.round(bbox(document.querySelector('.outdoor-main-bar')).top)!==119)bad.push('location row or primary reading');
      const cards=[...document.querySelectorAll('[data-outdoor-metric]')];
      const all=[outdoorPrimary.id,...cards.map(c=>c.dataset.outdoorMetric)];
      if(paired){
       if(!outdoorPM||cards.length!==ids.length||document.querySelectorAll('.pm-pair[data-outdoor-index],.outdoor-pm-switch').length!==1)bad.push('PM grouping');
       all.push(outdoorPM?.id);
      }
      if(all.sort().join()!==['temperature','humidity',...ids].sort().join())bad.push('missing or extra metric');
      const ys=new Set(cards.map(c=>bbox(c).y));
      const weather=['temperature','humidity','aqi'];
      const shouldForecast=weather.includes(outdoorPrimary.id);
      if(Boolean(document.querySelector('.weather-trend-panel'))!==shouldForecast)bad.push('main forecast');
      const firstWidth=cards.length===9?216:cards.length===2||cards.length%2?672:330;
      if(ys.size!==(cards.length===9?3:cards.length<=3?cards.length:Math.ceil(cards.length/2))||Math.round(bbox(cards[0]).width)!==firstWidth)bad.push('layout');
      if(Math.round(bbox(cards[0]).top)!==310||Math.round(bbox(cards.at(-1)).bottom)!==696)bad.push('bounds');
      for(const card of cards){
       if(card.querySelector('.card-forecast,.forecast-bars,.forecast-times,.weather-trend-panel,.weather-trend-plot,svg,canvas'))bad.push('card trend');
       const parts=[...card.querySelectorAll('.pollutant-name,.rating,.grade-bar,strong,.pollutant-unit')].filter(e=>e.clientWidth||e.textContent);
       const box=bbox(card);
       if(cards.length===3 && (Math.round(box.width)!==672 || Math.round(box.height)!==121))bad.push('four-metric row');
       for(const [j,part] of parts.entries()){
        const r=bbox(part);
        if(r.top<box.top-1||r.bottom>box.bottom+1||r.left<box.left||r.right>box.right)bad.push(['overflow',card.dataset.outdoorMetric,part.className]);
        for(const other of parts.slice(j+1)){
         const s=bbox(other);
         if(Math.min(r.right,s.right)-Math.max(r.left,s.left)>1&&Math.min(r.bottom,s.bottom)-Math.max(r.top,s.top)>1)bad.push(['overlap',card.dataset.outdoorMetric,part.className,other.className]);
        }
       }
      }
     };
     await tick();check();
     for(let j=0;j<document.querySelectorAll("[data-outdoor-index]").length;j++){
      const card=document.querySelector('[data-outdoor-index="'+j+'"]');
      const target=card.dataset.outdoorMetric;
      card.click();await tick();
      if(outdoorPrimary.id!==target)bad.push('swap');
      if(paired&&isPM(outdoorPrimary)){
       document.querySelector('.outdoor-pm-switch').click();await tick();
       if(outdoorPrimary.id!=='pm10')bad.push('PM order');
      }
      check();
     }
     return bad;
    },ids);
    assert(!problems.length,JSON.stringify([ids,problems.slice(0,4)]));
   }
   return combos.length;
  }));
  await page.locator('#reset').click();
  const first=page.locator('article').first();
  await first.frameLocator('iframe').locator('.weather-location').filter({hasText:'温度'}).waitFor();
  assert.deepEqual(await page.locator('select').evaluateAll(es=>es.map(e=>e.selectedIndex)),Array(9).fill(0));
  await first.locator('.zoom').click();
  const expanded = await first.boundingBox();
  assert(expanded.y>=0 && expanded.y+expanded.height<=page.viewportSize().height);
  await first.frameLocator('iframe').locator('.weather-trend-panel').click();
  await first.frameLocator('iframe').locator('.hist-back').click();
  await first.locator('.zoom').click();
  for(const width of [320,390,768,1121,1440]){
   await page.setViewportSize({width,height:820});
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   assert(await page.locator('.screen').evaluateAll(es=>es.every(e=>Math.abs(e.offsetWidth-e.offsetHeight)<2)));
  }
  assert.deepEqual(errors,[]);
  console.log({tested,errors});
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
