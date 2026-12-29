// Run with the device preview on localhost:4173.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({channel:'chrome'});
 try{
  const p=await b.newPage({viewport:{width:720,height:720},reducedMotion:'reduce'});
  p.setDefaultTimeout(3000);
  const errors=[];
  p.on('pageerror',error=>errors.push(error.message));
  const demo='http://127.0.0.1:4173/device.html?embed=1&reminder=';
  const ring=p.locator('.snow-reminder');
  const action=key=>p.locator('[data-reminder-action="'+key+'"]').click();
  await p.clock.install({time:new Date(2026,10,13,7)});
  await p.clock.pauseAt(new Date(2026,10,13,7,0,1));
  await p.goto(demo+'alarm');
  assert.equal(await ring.locator('strong').textContent(),'07:00');
  assert.equal(await ring.locator('.reminder-wave[aria-hidden=true] i').count(),8);
  assert(await ring.locator('.reminder-wave i').evaluateAll(bars=>bars.every(bar=>!bar.getAnimations().length)));
  await action('snooze');
  assert(await ring.isHidden());
  await p.clock.fastForward(299999);
  assert(await ring.isHidden());
  await p.clock.runFor(2);
  assert(await ring.isVisible());
  assert.equal(await ring.locator('strong').textContent(),'07:05');
  await action('stop');
  assert(await ring.isHidden());
  await p.goto(demo+'alert');
  assert.equal(await ring.locator('h2').innerText(),'CO₂ 超限提醒');
  assert.match(await ring.innerText(),/800 ppm/);
  for(const [value,color] of [['856','rgb(22, 163, 74)'],['1200','rgb(165, 148, 8)'],['2280','rgb(234, 88, 12)']]){
   await p.evaluate(value=>{
    const metric=metrics.find(m=>m.id==='co2');
    metric.value=value;
    applyGrade(metric,grading.co2);
   },value);
   assert.equal(await ring.locator('strong').textContent(),value);
   const waves=await ring.locator('.reminder-wave i').evaluateAll(bars=>bars.map(bar=>getComputedStyle(bar).backgroundColor));
   assert.deepEqual(waves,Array(8).fill(color));
   assert.equal(await ring.locator('.reminder-signal').evaluate(el=>getComputedStyle(el).color),color);
   assert.equal(await ring.locator('[data-reminder-action="confirm"] span').evaluate(el=>getComputedStyle(el).backgroundColor),color);
  }
  await action('trend');
  assert(await p.locator('#history-page').isVisible());
  assert.match(await p.locator('.hist-heading').innerText(),/CO₂/);
  await p.locator('.hist-back').click();
  await p.evaluate(()=>localStorage.setItem('snow2-settings-demo',JSON.stringify({
   alarms:[{time:'23:58',snooze:false}],rules:[{metric:'humidity',direction:'低于',threshold:60}]
  })));
  await p.setViewportSize({width:390,height:844});
  await p.goto(demo+'alarm');
  assert.equal(await ring.locator('strong').textContent(),'23:58');
  assert.equal(await ring.locator('button').count(),1);
  await action('stop');
  await p.goto(demo+'alert');
  assert.match(await ring.innerText(),/低于设定下限 60 %RH/);
  assert(await ring.evaluate(el=>el.scrollWidth===el.clientWidth&&el.scrollHeight===el.clientHeight));
  await action('confirm');
  assert(await ring.isHidden());
  assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('snow2-settings-demo')).rules.length),1);
  const icons={};
  for(const [metric,threshold,value] of [['co2',800,'10000'],['temperature',20,'25.6'],['humidity',50,'56'],['pm25',10,'123'],['pm10',20,'234'],['noise',40,'105']]){
   await p.evaluate(({metric,threshold})=>localStorage.setItem('snow2-settings-demo',JSON.stringify({
    rules:[{metric,direction:'高于',threshold}]
   })),{metric,threshold});
   await p.goto(demo.split('&reminder')[0]);
   await p.evaluate(({metric,value})=>{
    metrics.find(m=>m.id===metric).value=value;
    window.previewReminder('alert');
   },{metric,value});
   await p.evaluate(()=>document.fonts.ready);
   assert.equal(await ring.locator('strong').textContent(),value);
   icons[metric]=await ring.locator('.settings-metric-icon').innerHTML();
   assert(await ring.evaluate(el=>{
    const icon=el.querySelector('.reminder-signal').getBoundingClientRect();
    const value=el.querySelector('#reminder-value').getBoundingClientRect();
    const [a,b]=Array.from(el.querySelectorAll('button'),btn=>btn.getBoundingClientRect());
    const heading=el.querySelector('#reminder-title').getBoundingClientRect();
    const center=r=>r.left+r.width/2;
    const screen=el.getBoundingClientRect();
    if(Math.abs(heading.top+heading.height/2-screen.top-screen.height*116/720)>1)return false;
    if(Math.abs(center(heading)-center(screen))>1||heading.bottom>=icon.top)return false;
    return Math.abs(center(icon)-center(a))<1&&Math.abs(center(value)-center(b))<1&&
     icon.right<value.left&&value.right<el.getBoundingClientRect().right&&a.top===b.top&&a.right<b.left;
   }));
  }
  assert.equal(icons.pm25,icons.pm10);
  assert.equal(new Set(Object.values(icons)).size,5);
  const touch=await b.newPage({viewport:{width:720,height:720},hasTouch:true,reducedMotion:'no-preference'});
  const client=await touch.context().newCDPSession(touch);
  for(const kind of ['alarm','alert']){
   await touch.goto(demo+kind);
   assert(await touch.locator('.reminder-wave i').evaluateAll(bars=>bars.length===8&&bars.every(bar=>bar.getAnimations().length===1)));
   const buttons=touch.locator('.reminder-actions button');
   for(const index of [0,1]){
    const button=buttons.nth(index),face=button.locator('span');
    const rect=await button.boundingBox(),x=rect.x+rect.width/2,y=rect.y+rect.height/2;
    await client.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
    await touch.waitForTimeout(140);
    assert((await face.boundingBox()).width<rect.width*.98);
    assert.deepEqual(await button.boundingBox(),rect);
    await client.send('Input.dispatchTouchEvent',{type:'touchCancel',touchPoints:[]});
    await touch.waitForTimeout(200);
    assert(Math.abs((await face.boundingBox()).width-rect.width)<1);
    await touch.mouse.move(x,y);
    await touch.mouse.down();
    await touch.mouse.move(x,y-100);
    await touch.mouse.up();
    assert(await button.isVisible());
   }
   await buttons.nth(kind==='alarm'?1:0).tap();
   assert(await touch.locator('.snow-reminder').isHidden());
  }
  assert.deepEqual(errors,[]);
  console.log('Both reminder previews, snooze timer, saved rules and history passed.');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
