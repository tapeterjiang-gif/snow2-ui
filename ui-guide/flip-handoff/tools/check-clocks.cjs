// Run from the repository root with the preview on port 4173. Uses the actual device script.
const {chromium}=require('playwright'),fs=require('fs'),assert=require('node:assert/strict');
const out='ui-guide/flip-handoff/';
const write=(file,data)=>fs.writeFileSync(out+file,JSON.stringify(data,null,2)+'\n');
const ids=['temperature','humidity','co2','pm25','pm10','hcho','etvoc','noise'];
const languages=['zh-CN','zh-TW','en','ja','de','ru'];
const cases=[
 ['both','aqi',2026,12,18,23,59], // Friday to Saturday
 ['both','',2026,12,20,23,59], // Sunday to Monday
 ['both','aqi',2028,2,28,23,59], // leap day
 ['hcho','',2026,12,31,23,59], // new year, no AQI
 ['etvoc','aqi,pm25,pm10,uv',2026,6,30,5,59],
 ['both','',2026,10,1,17,59],
 ['both','aqi',2026,10,1,11,59],
 ['both','aqi',2026,10,1,9,9]
];
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
 try{
  const p=await browser.newPage({viewport:{width:720,height:720},reducedMotion:'reduce',timezoneId:'UTC'});
  const errors=[],locales={};
  p.on('pageerror',e=>errors.push(e.message));
  await p.clock.install({time:new Date(2026,0,1)});
  await p.clock.pauseAt(new Date(2026,0,1,0,0,3));
  for(const lang of languages)for(const [mode,extra,Y,M,D,h,m] of cases){
   const start=Date.UTC(Y,M-1,D,h,m,59);
   await p.clock.setSystemTime(start);
   const options=new URLSearchParams({embed:1,clockLang:lang,sensors:mode,'outdoor-items':extra});
   await p.goto('http://127.0.0.1:4173/device.html?'+options+'#analog');
   await p.evaluate(()=>document.fonts.ready);
   const order=ids.filter(id=>!(mode==='hcho'&&id==='etvoc'||mode==='etvoc'&&id==='hcho'));
   const showAir=extra.includes('aqi');
   const analog=()=>p.locator('.subdial-face text:last-child').allTextContents();
   const current=await analog(),all=current.slice();
   assert.equal(current.length,4);
   const air=await p.locator('.a-air span').textContent();
   assert.equal(air==='AQI',showAir);
   const names=locales[lang]??={};
   if(!showAir)names.humidityFallback=air;
   assert.equal(await p.locator('.a-date b').textContent(),String(D).padStart(2,'0'));
   await p.clock.fastForward(59999);
   assert.deepEqual(await analog(),current);
   assert.equal(await p.locator('.a-date b').textContent(),new Date(start+60000).toISOString().slice(8,10));
   const cycle=mode==='both'?8:28;
   for(let i=0;i<cycle;i++){
    await p.clock.fastForward(i?60000:1);
    const next=await analog(),k=i%4;
    assert.deepEqual(current.flatMap((t,j)=>t!==next[j]?[j]:[]),[k]);
    current[k]=next[k];all.push(next[k]);
    assert.equal(new Set(next).size,4);
    if(all.length>order.length)assert.equal(all.at(-1),all[all.length-1-order.length]);
   }
   assert.deepEqual(current,all.slice(0,4));
   if(mode==='both')names.analog=Object.fromEntries(ids.map((id,i)=>[id,all[i]]));
   await p.evaluate(()=>hideAnalogSaver());
   await p.clock.setSystemTime(start);
   await p.evaluate(()=>showFlipSaver());
   const row=await p.locator('.flip-metric span').allTextContents();
   assert.equal(row.length,4);
   assert.equal(await p.locator('.flip-air').count(),Number(showAir));
   assert.equal(await p.locator('.flip-weather').evaluate(el=>el.offsetWidth),showAir?318:460);
   assert(await p.locator('.flip-outdoor-single strong,.flip-metric strong').evaluateAll(nodes=>nodes.every(n=>getComputedStyle(n).fontSize==='52px'&&getComputedStyle(n).scale==='0.87 1')));
   assert.deepEqual(await p.locator('.flip-outdoor-single,.flip-clock,.flip-indoor').evaluateAll(nodes=>nodes.map(n=>[n.offsetTop,n.offsetHeight])),[[22,128],[182,356],[570,128]]);
   assert(await p.locator('.flip-outdoor-single>div').evaluateAll(cols=>cols.every(c=>{
    const title=c.querySelector('span'),value=c.querySelector('strong');
    const a=title.getBoundingClientRect(),b=value.getBoundingClientRect();
    return getComputedStyle(title).fontSize==='22px'&&Math.abs(a.top-42)<1&&Math.abs(b.top-78)<1&&
     Math.abs(a.left+a.width/2-b.left-b.width/2)<1&&title.scrollWidth<=title.clientWidth;
   })));
   assert(await p.locator('.flip-climate-icon').evaluate(icon=>{
    const r=icon.getBoundingClientRect(),col=icon.parentElement.getBoundingClientRect();
    return Math.abs(r.width-parseFloat(getComputedStyle(icon).width)*1.15)<.1&&
     Math.abs(r.top+r.height/2-col.top-col.height/2)<.1&&r.top>=col.top&&r.bottom<=col.bottom&&
     r.left>=col.left&&r.right<=icon.nextElementSibling.getBoundingClientRect().left;
   }));
   const wd=await p.evaluate(lang=>['short',lang.startsWith('zh')||lang==='ja'?'long':'short'].map(weekday=>
    Array.from({length:7},(_,i)=>new Intl.DateTimeFormat(lang,{weekday}).format(new Date(2026,0,4+i)))),lang);
   [names.analogWeekSunFirst,names.flipWeekSunFirst]=wd;
   names.dateOrder=['ru','de'].includes(lang)?'DD/MM':'MM/DD';
   names.weatherExample=await p.locator('.flip-weather span').textContent();
   for(const time of [start,start+1000]){
    if(time>start)await p.clock.fastForward(1010);
    assert(await p.locator('.flip-metric span').evaluateAll(labels=>labels.every(label=>{
     const value=label.nextElementSibling;
     const y=value.getBoundingClientRect().top;
     return Math.abs(value.getBoundingClientRect().width-value.offsetWidth*.87)<1&&
      getComputedStyle(label).fontSize==='22px'&&label.offsetWidth<=label.parentElement.clientWidth&&
      Math.abs(y-label.getBoundingClientRect().bottom-8)<.1&&Math.abs(y-615)<.1&&
      Math.abs(value.querySelector('i').getBoundingClientRect().top-677)<.1;
    })));
    const d=new Date(time);
    const parts=d.toISOString().slice(5,10).split('-');
    if(names.dateOrder==='DD/MM')parts.reverse();
    assert.equal(await p.locator('.flip-date strong').textContent(),parts.join('/'));
    assert.equal(await p.locator('.flip-date span').textContent(),wd[1][d.getUTCDay()]);
    const weekend=[0,6].includes(d.getUTCDay());
    assert.equal(await p.locator('.flip-date span').evaluate(el=>getComputedStyle(el).color),
     weekend?'rgb(255, 137, 104)':'rgb(185, 193, 203)');
    assert.equal(await p.locator('.flip-clock').getAttribute('aria-label'),d.toISOString().slice(11,16));
    const day=d.getUTCHours()>=6&&d.getUTCHours()<18;
    assert.equal(await p.locator('.flip-climate-icon').getAttribute('src'),'assets/weather/fill/clear-'+(day?'day':'night')+'.svg');
   }
   const second=await p.locator('.flip-metric span').allTextContents();
   assert.equal(second.length,4);
   if(mode!=='both')assert.equal(second[0],row[0]);
   row.push(...second.slice(mode==='both'?0:1));
   if(mode==='both')names.flip=Object.fromEntries(order.map((id,i)=>[id,row[i]]));
   assert.deepEqual(row,order.map(id=>names.flip[id]));
   assert(await p.locator('.flip-metric').evaluateAll(cols=>cols.every(c=>[...c.children].every(e=>e.getBoundingClientRect().width<=c.clientWidth))));
  }
  const palette=require('../colors.json').flip;
  const samples=[0,50,51,100,101,150,151,200,201,300,301,500,'',null,'--',-1,501];
  const actual=await p.evaluate(samples=>{
   const aqi=[outdoorPrimary,...outdoorSecondary].find(m=>m.id==='aqi');
   const saved=aqi.value,ctx=document.createElement('canvas').getContext('2d');
   const results=samples.map(value=>{
    hideFlipSaver();
    aqi.value=value;
    showFlipSaver();
    const title=document.querySelector('.flip-air span'),number=title.nextElementSibling;
    ctx.fillStyle=getComputedStyle(title).color;
    return [ctx.fillStyle.toUpperCase(),number.textContent,getComputedStyle(number).color,getComputedStyle(title,'::before').content];
   });
   aqi.value=saved;
   return results;
  },samples);
  samples.forEach((value,i)=>assert.deepEqual(actual[i],[
   palette.aqiTitle[Math.floor(i/2)]||palette.label,i<12?String(value):'--','rgb(238, 236, 227)','none'
  ]));
  // One- and two-digit readings share a centered 2.5-digit bar.
  await p.evaluate(()=>{
   hideFlipSaver();
   for(const [i,value] of ['1','88','856','0'].entries())indoorMetrics.find(m=>m.id===['temperature','humidity','co2','pm25'][i]).value=value;
   showFlipSaver();
  });
  const bars=await p.locator('.flip-metric i').evaluateAll(nodes=>nodes.map(el=>{
   const r=el.getBoundingClientRect(),col=el.closest('.flip-metric').getBoundingClientRect();
   return {width:r.width,offset:r.x+r.width/2-col.x-col.width/2};
  }));
  assert(Math.abs(bars[1].width-50.6)<1); // 720px canvas, 52px digits at 87% width
  for(const i of [0,1,3]){
   assert(Math.abs(bars[i].width-bars[1].width)<.1);
   assert(Math.abs(bars[i].offset)<.1);
  }
  assert(bars[2].width>bars[1].width);
  // A separate synthetic sample verifies the currently supported character widths.
  const stress={temperature:'-12.5',humidity:'100',co2:'10000',pm25:'125',pm10:'210',hcho:'1.000',etvoc:'350',noise:'105'};
  await p.evaluate(sample=>{
   hideFlipSaver();
   for(const m of indoorMetrics)m.value=sample[m.id];
   showFlipSaver();
  },stress);
  const widths=await p.locator('.flip-metric strong').evaluateAll(nodes=>nodes.map(el=>el.getBoundingClientRect().width));
  assert.equal(widths.length,4);
  await p.clock.fastForward(60000);
  widths.push(...await p.locator('.flip-metric strong').evaluateAll(nodes=>nodes.map(el=>el.getBoundingClientRect().width)));
  assert.equal(widths.length,8);
  assert(widths.every(width=>width<=150));
  await p.evaluate(()=>{hideFlipSaver();showAnalogSaver()});
  for(let turn=0;turn<=4;turn++){
   const readings=await p.locator('.subdial-face text:first-of-type').evaluateAll(nodes=>nodes.map(t=>t.getBoundingClientRect().width));
   assert(readings.length===4&&readings.every(w=>w<=97));
   await p.clock.fastForward(60000);
  }
  assert.deepEqual(errors,[]);
  write('locales.json',locales);
  write('clock-checks.json',{environment:'Chromium · 720 × 720 · UTC · reduced motion · sample readings',languages,
   fields:['sensors','outdoor-items','year','month','day','hour','minute'],cases,passedPerClock:cases.length*languages.length,
   stress,checks:['flip AQI title colors and missing readings','flip 2.5-digit minimum rating bar width and centering','sample text widths at 8 sensors (ru)','analog 8 or 28 minute rotation','analog date and AQI fallback','flip metric order, width and fixed temperature with 7 sensors','flip date, weekday, weekend color, HH:mm and clear weather at minute change','two/three top cards'],
   hardwareTested:false});
  console.log('Passed',cases.length*languages.length,'scenarios per clock');
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
