// Run against the same local preview as verify-guide.cjs.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
 try{
  const page=await browser.newPage({viewport:{width:720,height:720},reducedMotion:'reduce'});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  const base='http://127.0.0.1:4173/device.html?embed=1';
  await page.goto(base);
  const indices=(id,values)=>page.evaluate(([id,values])=>values.map(v=>(grading[id]||outdoorGrades[id]).index(v)),[id,values]);
  const select=async(route,key,i)=>{
   await page.goto(base+'&settings-section=rating&test='+route+i+'#settings');
   await page.locator('[data-go="rating/'+route+'"]').click({timeout:3500});
   await page.locator('[data-choice="'+key+'"][data-value="'+i+'"]').click({timeout:3500});
  };
  assert.deepEqual(await indices('etvoc',[1,150,151,250,251,400,401,500]),[0,0,1,1,2,2,3,3]);
  assert.deepEqual(await indices('etvoc',[0,1.1,501]),[-1,-1,-1]);
  assert.deepEqual(await indices('aqi',[-1,0,50,51,500,501,3.5]),[-1,0,0,1,5,-1,-1]);
  const outdoorIndices=(id,values)=>page.evaluate(([id,values])=>values.map(v=>outdoorGrades[id].index(v)),[id,values]);
  const climateEdges=[-30,-20,-10,0,10,15,20,25,30,35,40];
  assert.deepEqual(await outdoorIndices('temperature',climateEdges.flatMap(n=>[n-.01,n])),climateEdges.flatMap((_,i)=>[i,i+1]));
  const checkHumidity=async()=>assert.deepEqual(await outdoorIndices('humidity',[-1,0,49.99,50,79.99,80,100,101,null]),[-1,0,0,1,1,2,2,-1,-1]);
  await checkHumidity();
  assert.deepEqual(await indices('co2',[999,1000,2000,2001]),[0,1,1,2]);
  for(const [value,grade,tip] of [[999,'好','保持当前通风习惯'],[1000,'中等','建议适当增加通风'],[2000,'中等','建议适当增加通风'],[2001,'差','建议尽快加强通风']]){
   await page.evaluate(v=>openReadingInsight({...metrics.find(m=>m.id==='co2'),value:String(v)}),value);
   assert.equal(await page.locator('.insight-grade').innerText(),grade);
   assert.equal(await page.locator('.insight-explanation h3').innerText(),tip);
  }
  await page.keyboard.press('Escape');
  assert.deepEqual(await indices('uv',[2,3,5,6,7,8,10,11]),[0,1,1,2,2,3,3,4]);
  assert.deepEqual(await indices('so2',[150,500,650,801]),[0,1,2,3]);
  assert.deepEqual(await page.evaluate(()=>{
   const pm=n=>periodMean('pm25',Array(n).fill(7),0,'hour');
   const h=n=>periodMean('hcho',Array(n).fill(.036),0);
   return [pm(44),pm(45),h(29),h(30),periodMean('hcho',[NaN,...Array(29).fill(.04)],0)];
  }),[null,7,null,.036,null]);
  await page.evaluate(()=>{
   for(const metric of outdoorMetrics){
    const g=outdoorGrades[metric.id];
    const values=g?[metric.id==='temperature'?-40:0,...g.edges.map(n=>n+1)]:[metric.value];
    const advice=new Set();
    for(const value of [...values,null]){
     const m={...metric,value};applyGrade(m,g);
     openReadingInsight(m,'outdoor');
     const panel=document.querySelector('#reading-insight');
     const text=panel.innerText;
     if(/undefined|NaN|青萍 VOC 指数/.test(text)||panel.querySelector('.insight-scroll').scrollWidth>panel.querySelector('.insight-scroll').clientWidth+1)throw Error(metric.id+' '+value);
     if(value===null){
      if(!text.includes('未知')||panel.querySelector('.insight-track'))throw Error('missing '+metric.id);
      continue;
     }
     if(['humidity','temperature'].includes(metric.id)&&/室内对照|PMV|室内参考/.test(text))throw Error('indoor climate reference');
     advice.add(panel.querySelector('.insight-explanation p').innerText);
    }
    if(advice.size!==(g?.names.length??1))throw Error('rating advice '+metric.id);
   }
  });
  await page.evaluate(()=>openReadingInsight({...metrics.find(m=>m.id==='hcho'),minutes:[]}));
  assert.match(await page.locator('.insight-source').innerText(),/数据积累中/);
  const pmPeriods=(id,minutes,endMinute=0)=>page.evaluate(([id,minutes,endMinute])=>{
    const m=outdoorMetrics.find(m=>m.id===id);
    openReadingInsight({...m,minutes,endMinute},'outdoor');
    return [...document.querySelectorAll('.insight-source-row')].slice(0,2).map(row=>row.querySelector('b').textContent);
  },[id,minutes,endMinute]);
  for(const id of ['pm25','pm10'])assert.deepEqual(await pmPeriods(id,[]),['数据积累中','数据积累中']);
  assert.deepEqual(await pmPeriods('pm25',[...Array(1440).fill(10),...Array(60).fill(31)],60),['31 μg/m³ · 中等','10 μg/m³']);
  await page.goto(base+'&settings-section=rating#settings');
  assert.deepEqual(await page.locator('[data-go^="rating/"]').evaluateAll(els=>els.map(e=>e.dataset.go.split('/')[1])),
    ['thermal','humidity','co2','pm','hcho','voc','noise']);
  await page.locator('[data-go="rating/humidity"]').click();
  assert.deepEqual(await page.locator('[data-choice="humidityStandard"]').evaluateAll(els=>els.map(e=>[e.dataset.value,e.getAttribute('aria-checked')])),
    [['1','false'],['0','true']]);
  await select('pm','pmStandard',1);
  assert.deepEqual(await pmPeriods('pm10',Array(1200).fill(50.5)),['50 μg/m³ · 好','50 μg/m³ · 好']);
  assert.deepEqual(await indices('pm10',[50.5,120,120.5,121,250,251]),[0,1,1,2,2,3]);
  assert.deepEqual(await page.evaluate(()=>[19,20].map(h=>periodMean('pm10',Array(60*h).fill(20),0,'day'))),[null,20]);
  assert.equal(await page.evaluate(()=>outdoorMetrics.find(m=>m.id==='pm10').rating),'好');
  await select('pm','pmStandard',2);
  assert.deepEqual(await pmPeriods('pm25',Array(60).fill(20)),['数据积累中','数据积累中']);
  assert.deepEqual(await pmPeriods('pm25',Array(120).fill(20)),['20 μg/m³ · 尚可','数据积累中']);
  assert.deepEqual(await indices('pm25',[9.09,9.1,35.49,35.5]),[0,1,1,2]);
  assert.deepEqual(await page.evaluate(()=>[60,120].map(n=>periodMean('pm25',Array(n).fill(20),0,'NowCast'))),[null,20]);
  await select('hcho','hchoStandard',2);
  assert.deepEqual(await indices('hcho',[.01375,.0275,.055,.11,.275,.276]),[0,1,2,3,4,5]);
  assert.equal(await page.evaluate(()=>periodMean('hcho',Array(59).fill(.05),0)),null);
  await select('humidity','humidityStandard',1);
  await checkHumidity();
  assert.deepEqual(await indices('humidity',[29,30,50,51,59,60]),[0,1,1,2,2,3]);
  await page.clock.install({time:new Date(2026,0,1,21,59,50)});
  await page.goto(base+'&settings-section=rating&test=noise#settings');
  await page.click('[data-go="rating/noise"]');
  assert.equal(await page.locator('[role=radio][aria-checked=true]').count(),1);
  assert.deepEqual(await indices('noise',[35,36,45,46,55,56]),[0,1,1,2,2,3]);
  await page.clock.fastForward(11000);
  assert.match(await page.locator('.settings-content').innerText(),/当前评级 · 睡眠/);
  assert.deepEqual(await indices('noise',[30,31,40,41,50,51]),[0,1,1,2,2,3]);
  await page.evaluate(()=>openReadingInsight(metrics.find(m=>m.id==='noise')));
  assert.match(await page.locator('.insight-recommend b').innerText(),/30 dB.*睡眠/);
  await page.clock.fastForward(8*3600000);
  assert.match(await page.locator('.insight-recommend b').innerText(),/35 dB.*住宅/);
  assert.match(await page.locator('.settings-content').innerText(),/当前评级 · 住宅/);
  assert.deepEqual(errors,[]);
  console.log('Rating thresholds, coverage, missing data and settings synchronisation passed.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
