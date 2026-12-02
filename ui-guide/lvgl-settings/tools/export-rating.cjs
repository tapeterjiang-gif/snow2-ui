// Refresh only the environmental rating list and its scrolled state.
const fs=require('fs'),path=require('path'),{chromium}=require('playwright');
(async()=>{
const root=path.resolve('ui-guide/lvgl-settings'),source=fs.readFileSync('settings.js','utf8');
const injection="window.__ratingExport={open(){state={...defaults,alarms:[],rules:[],compensations:{},network:'Snow Studio',autoTime:false};path=['home','rating'];setPage('settings')}};";
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
try{
const page=await browser.newPage({viewport:{width:720,height:720},deviceScaleFactor:1,reducedMotion:'reduce'});
await page.route('**/settings.js*',route=>route.fulfill({contentType:'application/javascript',body:source.replace(/\}\)\(\);\s*$/,injection+'})();')}));
await page.clock.install({time:new Date('2026-11-14T10:30:00+08:00')});await page.goto('http://localhost:4173/device.html?embed=1#settings');await page.evaluate(()=>document.fonts.ready);await page.evaluate(()=>window.__ratingExport.open());
const wind=await page.locator('[data-go="rating/co2"] .settings-icon path').getAttribute('d');
const sensor=await page.evaluate(()=>document.querySelector('[data-go="rating/co2"]').textContent);
if(!JSON.parse(fs.readFileSync(root+'/metric-icons.json')).wind.includes('d="'+wind+'"')||!sensor.includes('CO₂'))throw Error('CO2 wind icon missing');
for(const id of ['rating','rating-bottom']){
 if(id.endsWith('bottom'))await page.locator('.settings-content').evaluate(e=>e.scrollTop=e.scrollHeight);
 await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
 const data=await page.evaluate(()=>{const s=document.querySelector('.screen').getBoundingClientRect();return {title:document.querySelector('.settings-heading h2')?.textContent||'简化设置',text:document.querySelector('#settings-page').innerText,scrollTop:document.querySelector('.settings-content').scrollTop,elements:[...document.querySelectorAll('#settings-page *')].filter(e=>e.checkVisibility()&&e.getBoundingClientRect().width>0).map(e=>{const r=e.getBoundingClientRect(),c=getComputedStyle(e);return {tag:e.tagName,class:e.className?.baseVal??e.className,text:e.children.length?null:e.textContent,x:r.x-s.x,y:r.y-s.y,width:r.width,height:r.height,font:c.fontFamily,fontSize:c.fontSize,fontWeight:c.fontWeight,color:c.color,background:c.backgroundColor,radius:c.borderRadius,role:e.getAttribute('role'),checked:e.getAttribute('aria-checked'),value:e.matches('input,select')&&e.type!=='password'?e.value:null}})}});
 await page.evaluate(()=>document.activeElement?.blur());await page.locator('.screen').screenshot({path:path.join(root,'screens',id+'.png')});
 fs.writeFileSync(path.join(root,'layouts',id+'.json'),JSON.stringify({id,route:'rating',variant:id==='rating'?'default':'scrolled-bottom',width:720,height:720,...data},null,2));
}
await page.locator('[data-go="rating/co2"]').click();if(!await page.locator('.settings-heading h2').innerText().then(t=>t.includes('CO₂')))throw Error('CO2 navigation');
console.log('Updated two rating screenshots; CO2 navigation verified.');
}finally{await browser.close()}
})();
