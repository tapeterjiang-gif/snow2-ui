const fs=require('fs'),path=require('path');
const {chromium}=require('playwright');
const root=path.resolve('ui-guide/lvgl-settings');
const source=fs.readFileSync('settings.js','utf8');
const injection=`window.__settingsExport={open(key,overrides={}){state={...defaults,alarms:[],rules:[],compensations:{},...overrides};selectedNetwork='Snow Studio';editingAlarm=null;editingRule=null;alarmDraft={time:'07:00',repeat:'工作日',ring:'活泼钢琴',snooze:true};ruleDraft={metric:'co2',direction:'高于',threshold:'1200'};compensationMetric='temperature';compensationDrafts={};calibrationStatus='idle';clearInterval(calibrationTimer);path=key==='overview'?[]:[key];setPage('settings')},icons:paths};`;
const keys=['overview','rating','rating/thermal','rating/humidity','rating/pm','rating/co2','rating/voc','rating/hcho','rating/noise','wifi','wifi/current','wifi/join','wifi/other','apps','matter','matter/services','apps/mijia','apps/code','sensor','sensor/co2','sensor/manual','sensor/compensation','sensor/compensation-edit','sensor/compensation-metric','sensor/pm','display','display/saver','display/off','sound','sound/edit-alarm','sound/alarm-repeat','sound/alarm-ring','alert','alert/new-rule','alert/rule-metric','language-units','region','region/time','region/city','region/auto-city','region/manual-city','developer','developer/mqtt','system','system/update','system/about',...['screenSaverStart','powerOff','batteryOff','timezone'].map(k=>'choose:'+k),...['date','time','nightFrom','nightTo','dndFrom','dndTo','pmFrom','pmTo'].map(k=>'edit:'+k),...['temperature','humidity','co2','pm25','pm10','hcho','noise'].map(k=>'comp:'+k)];
(async()=>{
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
const page=await browser.newPage({viewport:{width:720,height:720},deviceScaleFactor:1,reducedMotion:'reduce'});const errors=[];page.on('pageerror',e=>errors.push(e.message));
await page.route('**/settings.js*',route=>route.fulfill({contentType:'application/javascript',body:source.replace('const value=++firmware.progress;', 'if(window.freezeFirmware)return;const value=++firmware.progress;').replace(/\}\)\(\);\s*$/,injection+'})();')}));
await page.clock.install({time:new Date('2026-11-14T10:30:00+08:00')});await page.goto('http://127.0.0.1:4173/device.html?embed=1#settings');await page.evaluate(()=>document.fonts.ready);
const pages=[];let chars='';
async function capture(id,route,variant='default'){
 await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
 const data=await page.evaluate(()=>{const s=document.querySelector('.screen').getBoundingClientRect();return {title:document.querySelector('.settings-heading h2')?.textContent||document.querySelector('.power-options')?.getAttribute('aria-label')||'设置首页',text:document.querySelector('#settings-page').innerText,scrollTop:document.querySelector('.settings-content').scrollTop,elements:[...document.querySelectorAll('#settings-page *')].filter(e=>e.checkVisibility()&&e.getBoundingClientRect().width>0).map(e=>{const r=e.getBoundingClientRect(),c=getComputedStyle(e);return {tag:e.tagName,class:e.className?.baseVal??e.className,text:e.children.length?null:e.textContent,x:r.x-s.x,y:r.y-s.y,width:r.width,height:r.height,font:c.fontFamily,fontSize:c.fontSize,fontWeight:c.fontWeight,color:c.color,background:c.backgroundColor,radius:c.borderRadius,role:e.getAttribute('role'),checked:e.getAttribute('aria-checked'),value:e.matches('input,select')&&e.type!=='password'?e.value:null}})}});
 chars+=data.text;
 if(route!=='wifi/join')await page.evaluate(()=>document.activeElement?.blur());
 await page.locator('.screen').screenshot({path:path.join(root,'screens',id+'.png')});fs.writeFileSync(path.join(root,'layouts',id+'.json'),JSON.stringify({id,route,variant,width:720,height:720,...data},null,2));pages.push({id,route,variant,title:data.title,screenshot:'screens/'+id+'.png',layout:'layouts/'+id+'.json'});
}
for(const key of keys){const id=key.replaceAll('/','-').replaceAll(':','-');await page.evaluate(key=>window.__settingsExport.open(key,{network:'Snow Studio',autoTime:false}),key);await capture(id,key);const scroll=await page.locator('.settings-content').evaluate(e=>e.scrollHeight-e.clientHeight);if(scroll>24){await page.locator('.settings-content').evaluate(e=>e.scrollTop=e.scrollHeight);await capture(id+'-bottom',key,'scrolled-bottom')}}
for(const [key,overrides,id] of [['wifi',{wifi:false},'wifi-disabled'],['wifi',{network:''},'wifi-disconnected'],['display',{autoBrightness:false},'display-manual'],['display/off',{night:true},'display-night'],['sensor/pm',{pmOff:true},'sensor-pm-scheduled'],['alert',{dnd:true},'alert-dnd'],['region/time',{autoTime:true},'region-time-auto'],['rating/pm',{pmStandard:1},'rating-pm-china'],['rating/pm',{pmStandard:2},'rating-pm-usa'],['sound',{alarms:[{time:'07:00',repeat:'工作日',ring:'布谷鸟',snooze:true}]},'sound-populated'],['alert',{rules:[{metric:'co2',direction:'高于',threshold:'1200'}]},'alert-populated'],['sensor/compensation',{compensations:{temperature:'+1 °C'}},'compensation-populated']]){await page.evaluate(({key,overrides})=>window.__settingsExport.open(key,overrides),{key,overrides});await capture(id,key,'state')}
for(const [key,overrides,openAction,deleteAction,id]of [['sound',{alarms:[{time:'07:00',repeat:'工作日',ring:'布谷鸟',snooze:true}]},'alarm:0','delete-alarm','alarm-edit'],['alert',{rules:[{metric:'co2',direction:'高于',threshold:'1200'}]},'rule:0','delete-rule','rule-edit'],['sensor/compensation',{compensations:{temperature:'+1 °C'}},'comp:temperature','clear-comp','compensation-edit']]){await page.evaluate(({key,overrides})=>window.__settingsExport.open(key,overrides),{key,overrides});await page.locator('[data-go="'+openAction+'"]').click();await capture(id,key,'edit-existing');await page.locator('[data-action="'+deleteAction+'"]').click();await capture(id+'-confirm',key,'confirmation');await page.locator('[data-cancel]').click();await page.locator('.settings-reset-dialog').waitFor({state:'detached'})}
await page.evaluate(()=>window.__settingsExport.open('system'));await page.locator('[data-go="system/reset"]').click();await capture('factory-reset-confirm','system/reset','confirmation');await page.locator('[data-cancel]').click();await page.locator('.settings-reset-dialog').waitFor({state:'detached'});
await page.evaluate(()=>window.__settingsExport.open('system'));await page.locator('[data-go="system/update"]').click();
await page.locator('[data-action="install-update"]').click();
for(const [ms,state,variant] of [[1750,'download','downloading'],[2200,'verify','verifying'],[100,'progress','installing'],[3970,'restart','restarting'],[1900,'complete','complete'],[2250,'latest','latest']]){
 await page.clock.runFor(ms);
 if(state==='progress'){
   await page.locator('[data-back]').click();
   await page.clock.runFor(1900);
   await page.locator('[data-go="system/update"]').click();
   await capture('system-update-ready','system/update','ready');
   await page.locator('[data-action="install-update"]').click();
   await page.clock.runFor(3000);
 }
 await page.evaluate(()=>window.freezeFirmware=true);
 await capture('system-update-'+state,'system/update',variant);
 await page.evaluate(()=>window.freezeFirmware=false);
}
await page.locator('[data-action="check-update"]').click();
await page.clock.runFor(1400);
await page.evaluate(()=>window.__settingsExport.open('sensor/manual'));await page.locator('[data-action=calibrate]').click();await capture('co2-confirm','sensor/manual','confirmation');await page.locator('[data-confirm]').click();await capture('co2-running','sensor/manual','running');await page.clock.runFor(300000);await capture('co2-complete','sensor/manual','complete');
fs.writeFileSync(path.join(root,'pages.json'),JSON.stringify(pages,null,2));fs.writeFileSync(path.join(root,'fonts/characters-ui.txt'),[...new Set(chars+'0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz%°μ³₂₃µ−—.:/-() ')].sort().join(''));fs.writeFileSync(path.join(root,'icons.json'),JSON.stringify(await page.evaluate(()=>window.__settingsExport.icons),null,2));fs.writeFileSync(path.join(root,'verification.json'),JSON.stringify({screens:pages.length,browserErrors:errors,captureSize:[720,720],captureDate:'2026-12-02',lvglCompileVerified:false,targetBoardVerified:false},null,2));await browser.close();console.log('Exported '+pages.length+' settings states; errors '+errors.length);
})();
