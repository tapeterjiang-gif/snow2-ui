// Refresh the quick settings overview after brand artwork changes.
const fs=require('fs'),path=require('path'),{chromium}=require('playwright');
(async()=>{
const root=path.resolve('ui-guide/lvgl-settings'),source=fs.readFileSync('settings.js','utf8');
const injection="window.__ratingExport={open(){state={...defaults,alarms:[],rules:[],compensations:{},network:'Snow Studio',autoTime:false};path=[];setPage('settings')}};";
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
try{
const page=await browser.newPage({viewport:{width:720,height:720},deviceScaleFactor:1,reducedMotion:'reduce'});
await page.route('**/settings.js*',route=>route.fulfill({contentType:'application/javascript',body:source.replace(/\}\)\(\);\s*$/,injection+'})();')}));
await page.clock.install({time:new Date('2026-11-14T10:30:00+08:00')});await page.goto('http://localhost:4173/device.html?embed=1#settings');await page.evaluate(()=>document.fonts.ready);await page.evaluate(()=>window.__ratingExport.open());
await page.locator('.connection-entry-icon').evaluateAll(es=>Promise.all(es.map(e=>e.decode())));
const mark=page.locator('.qingping-wordmark-icon');await mark.evaluate(e=>e.decode());
const rect=await mark.evaluate(e=>({w:e.getBoundingClientRect().width,h:e.getBoundingClientRect().height,r:e.naturalWidth/e.naturalHeight}));
if(Math.abs(rect.w/rect.h-rect.r)>.03)throw Error('Wordmark proportions');
for(const id of ['overview','overview-bottom']){
 if(id.endsWith('bottom'))await page.locator('.settings-content').evaluate(e=>e.scrollTop=e.scrollHeight);
 await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
 const data=await page.evaluate(()=>{const s=document.querySelector('.screen').getBoundingClientRect();return {title:document.querySelector('.settings-heading h2')?.textContent||'设置首页',text:document.querySelector('#settings-page').innerText,scrollTop:document.querySelector('.settings-content').scrollTop,elements:[...document.querySelectorAll('#settings-page *')].filter(e=>e.checkVisibility()&&e.getBoundingClientRect().width>0).map(e=>{const r=e.getBoundingClientRect(),c=getComputedStyle(e);return {tag:e.tagName,class:e.className?.baseVal??e.className,text:e.children.length?null:e.textContent,x:r.x-s.x,y:r.y-s.y,width:r.width,height:r.height,font:c.fontFamily,fontSize:c.fontSize,fontWeight:c.fontWeight,color:c.color,background:c.backgroundColor,radius:c.borderRadius,role:e.getAttribute('role'),checked:e.getAttribute('aria-checked'),value:e.matches('input,select')&&e.type!=='password'?e.value:null}})}});
 await page.evaluate(()=>document.activeElement?.blur());await page.locator('.screen').screenshot({path:path.join(root,'screens',id+'.png')});
 fs.writeFileSync(path.join(root,'layouts',id+'.json'),JSON.stringify({id,route:'overview',variant:id.endsWith('bottom')?'scrolled-bottom':'default',width:720,height:720,...data},null,2));
}
fs.copyFileSync(root+'/screens/overview.png','ui-guide/lvgl-home/screens/settings-overview.png');
fs.copyFileSync(root+'/screens/overview.png','ui-guide/images/setting.png');
await page.locator('.simple-connection-entry[data-go="apps"]').click();
if(!(await page.locator('.settings-heading h2').innerText()).includes('青萍'))throw Error('Pairing navigation');
console.log('Updated quick settings artwork; wordmark proportions and pairing entry verified.');
}finally{await browser.close()}
})();
