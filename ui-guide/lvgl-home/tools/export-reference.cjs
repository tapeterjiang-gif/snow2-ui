/* Run from the project root. Requires Playwright and a server at localhost:4173. */
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const output = path.resolve('ui-guide/lvgl-home');
const base = 'http://127.0.0.1:4173/device.html?embed=1';
const selectors = '#reading-insight,#reading-insight *,.status,.wifi-icon,.page-indicator,.page-indicator button,.clock,.battery,#hero,.hero-top,.hero-value,.hero-value .readout,.hero-value strong,.hero-value .unit,.hero-value .rating,.grade-bar,.name,#grid,.tile,.pm-slash,.pm-switch,.pm-other-name,.tile-top,.tile-value,.tile-value strong,.tile .unit,.tile .rating,.history-preview,.weather-overview,.outdoor-location-label,.outdoor-location-label span,.outdoor-updated,.weather-visual-row,.combined-current,.outdoor-reading,.outdoor-reading strong,.outdoor-unit-stack,.outdoor-unit-stack .unit,.primary-outdoor-rating,.compact-weather-icon,.weather-trend-panel,.weather-current-panel,.weather-location,.weather-trend-plot,.trend-axis,.trend-axis span,.weather-trend-times,.outdoor-grid,.pollutant,.pollutant-caption,.pollutant-name,.pollutant .rating,.pollutant-reading,.pollutant-reading strong,.pollutant-unit,#history-page,.hist-header,.hist-back,.hist-heading,.hist-date-range,.hist-tabs,.hist-tabs button,.hist-summary,.hist-stat,.hist-stat label,.hist-stat strong,.hist-stat span,.hist-chart,.hist-chart>svg,.hist-x,.hist-x span,.hist-y,.hist-y span,.simple-connection-entry,.simple-connection-circle,.firmware-shortcut,.firmware-shortcut span,.settings-home-content,.simple-settings-list .settings-row';
(async () => {
 const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true });
 const page = await browser.newPage({ viewport: { width: 720, height: 720 }, deviceScaleFactor: 1, reducedMotion: 'reduce' });
 const errors = [];
 page.on('pageerror', error => errors.push(error.message));
 await page.clock.setFixedTime(new Date('2026-11-14T10:30:00+08:00'));
 const pages = [];
 const settled = async () => { await page.evaluate(() => document.fonts.ready); await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))); };
 async function capture(id, title, metadata) {
  await settled();
  const layout = await page.evaluate(selectors => {
   const screen = document.querySelector('.screen').getBoundingClientRect();
   const round = value => Math.round(value * 1000) / 1000;
   const canvas = document.createElement('canvas').getContext('2d');
   return [...document.querySelectorAll(selectors)].filter(element => {
    const rect = element.getBoundingClientRect(), style = getComputedStyle(element);
    return rect.width > 0 && rect.height > 0 && style.visibility !== 'hidden' && element.checkVisibility({checkVisibilityCSS: true});
   }).map(element => {
    const rect = element.getBoundingClientRect(), style = getComputedStyle(element);
    const item = {tag:element.tagName.toLowerCase(),id:element.id,class:element.getAttribute('class')||'',text:element.children.length ? null : element.textContent.trim(),x:round(rect.left-screen.left),y:round(rect.top-screen.top),width:round(rect.width),height:round(rect.height),font:style.fontFamily,fontSize:style.fontSize,fontWeight:style.fontWeight,lineHeight:style.lineHeight,color:style.color,background:style.backgroundColor,radius:style.borderRadius,padding:style.padding,gap:style.gap,transform:style.transform};
    if(element.tagName==='STRONG'){
     canvas.font=`${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
     const ink=canvas.measureText(element.textContent);
     item.glyph={ascent:ink.actualBoundingBoxAscent,descent:ink.actualBoundingBoxDescent,advance:ink.width,fontAscent:ink.fontBoundingBoxAscent,fontDescent:ink.fontBoundingBoxDescent};
    }
    return item;
   });
  }, selectors);
  await page.evaluate(()=>document.activeElement?.blur());
  await page.locator('.screen').screenshot({ path:path.join(output,'screens',id+'.png') });
  fs.writeFileSync(path.join(output,'layouts',id+'.json'),JSON.stringify({id,title,viewport:{width:720,height:720},...metadata,elements:layout},null,2));
  pages.push({id,title,...metadata,screenshot:'screens/'+id+'.png',layout:'layouts/'+id+'.json'});
 }
 await page.goto(base);
 await settled();
 const dataset = await page.evaluate(() => ({indoor:metrics,outdoor:outdoorMetrics,indoorTrends:indoorHistory,grading:Object.fromEntries(Object.entries(grading).map(([id,g])=>[id,{standard:g.standard,names:g.names,colors:g.colors}])),outdoorClimate:{temperature:outdoorGrades.temperature,humidity:outdoorGrades.humidity},gradePalette:aqColors}));
 fs.writeFileSync(path.join(output,'reference-data.json'),JSON.stringify(dataset,null,2));
 for (const scope of ['indoor','outdoor']) {
  for (const metric of dataset[scope]) {
   await page.goto(base + '&capture='+scope+'-'+metric.id+(scope === 'outdoor' ? '#outdoor' : ''));
   const current = await page.evaluate(scope=>scope==='indoor'?primary.id:outdoorPrimary.id,scope);
   if(current!==metric.id){
    const selector=scope==='indoor'?'data-indoor-id':'data-outdoor-metric';
    if(scope==='indoor' && metric.id==='pm10'){
     await page.locator('#grid .pm-pair').click();
     await page.locator('#hero .pm-switch').click();
    }else{
     await page.locator(`[${selector}="${metric.id}"]`).click();
    }
    await page.waitForFunction(({scope,id})=>(scope==='indoor'?primary:outdoorPrimary).id===id,{scope,id:metric.id});
   }
   await capture(scope+'-'+metric.id, (scope==='indoor'?'室内':'室外')+' · '+metric.name,{family:scope,type:'main',metric:metric.id});
   if(metric.id===(scope==='indoor'?'co2':'temperature')){
    const pieces=scope==='indoor'?{status:'.status','indoor-primary':'#hero','indoor-card':'#grid button','indoor-trend':'.history-preview'}:{'outdoor-primary':'.weather-overview','outdoor-card':'.pollutant','outdoor-trend':'.weather-trend-panel'};
    for(const [name,selector] of Object.entries(pieces)){console.log('Component',name);await page.locator(selector).filter({visible:true}).first().screenshot({path:path.join(output,'components',name+'.png')});}
   }
   if(scope==='indoor'||await page.evaluate(()=>hasOutdoorForecast(outdoorPrimary))){
    await page.locator(scope==='indoor'?'.history-entry':'.weather-trend-panel').click();
    for(const period of [24,scope==='indoor'?30:7]){
     await page.locator(`[data-period="${period}"]`).click();
     const id=`${scope}-${metric.id}-${period}`;
     await capture(id,(scope==='indoor'?'历史':'预报')+' · '+metric.name+' · '+period+(period===24?' 小时':' 天'),{family:scope,type:scope==='indoor'?'history':'forecast',metric:metric.id,period,selected:false});
     if(metric.id===(scope==='indoor'?'co2':'temperature')){
      const box=await page.locator('.hist-chart>svg').boundingBox();
      await page.mouse.click(box.x+box.width*.36,box.y+box.height*.5);
      await capture(id+'-selected',(scope==='indoor'?'历史':'预报')+' · '+metric.name+' · 选中状态',{family:scope,type:scope==='indoor'?'history':'forecast',metric:metric.id,period,selected:true});
     }
    }
    await page.locator('.hist-back').click();
    if(!await page.locator(scope==='indoor'?'#hero':'#outdoor').isVisible())throw new Error('History back failed');
   }
   await page.locator(scope==='indoor'?'.hero-value':'.combined-current').click();
   await page.evaluate(async()=>{
     const icon=document.querySelector('.insight-icon i');
     if(icon){const img=new Image();img.src=getComputedStyle(icon).maskImage.slice(5,-2);await img.decode()}
   });
   await capture(scope+'-'+metric.id+'-insight',(scope==='indoor'?'室内':'室外')+' · '+metric.name+' · 读数解读',{family:scope,type:'insight',metric:metric.id});
   await page.keyboard.press('Escape');
  }
 }
 await page.goto(base+'&capture=simple-settings#settings');
 await capture('settings-overview','设置首页',{family:'settings',type:'navigation'});
 const insightChars=(fs.readFileSync('reading-insight.js','utf8').match(/[\u4e00-\u9fff]+/g)||[]).join('');
 const allText=insightChars+pages.map(p=>JSON.parse(fs.readFileSync(path.join(output,p.layout),'utf8')).elements.map(e=>e.text||'').join('')).join('')+(await page.evaluate(()=>document.body.innerText))+[...dataset.indoor,...dataset.outdoor].map(m=>m.name+m.unit+m.rating).join('');
 fs.writeFileSync(path.join(output,'fonts','characters-ui.txt'),[...new Set(pages.map(p=>p.title).join('')+allText+'酷寒严寒寒冷轻寒偏冷凉爽温和温暖偏热炎热酷热极热干燥适中潮湿昨日今日明日：≥略湿正常偏高很高数据积累中最近分钟上一小时睡眠平均最大最小预报数据历史室内室外环境相对湿度温度甲醛噪音紫外线强度北京市朝阳区刚刚分钟前小时前好尚可中等差很差极差冷凉稍凉中性稍暖暖热偏干适宜偏湿安静偏吵嘈杂很吵优低未知暂无数据未连接更新设置青萍评级标准0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz%°μ³₂₃µ−—.:/-() ')].sort().join(''));
 fs.writeFileSync(path.join(output,'pages.json'),JSON.stringify(pages,null,2));
 fs.writeFileSync(path.join(output,'verification.json'),JSON.stringify({captureTime:'2026-11-14T10:30:00+08:00',screens:pages.length,viewport:'720x720',browserErrors:errors,historyBackTest:true},null,2));
 if(errors.length)throw new Error(errors.join('\n'));
 await browser.close();
 console.log('Exported '+pages.length+' screens and layouts.');
})();
