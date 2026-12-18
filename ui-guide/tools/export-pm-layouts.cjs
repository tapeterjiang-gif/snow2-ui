// Run with the project served on localhost:4173. Capture the actual 720 px device UI.
const {chromium}=require('playwright');
const fs=require('node:fs');
const path=require('node:path');
const dir=path.join(__dirname,'../images/pm-layouts');
const samples=[[5,8],[8,15],[25,48],[86,125],[123,256]];
(async()=>{
  fs.mkdirSync(dir,{recursive:true});
  const browser=await chromium.launch({executablePath:process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
  try {
    const page=await browser.newPage({viewport:{width:720,height:720},reducedMotion:'reduce'});
    if(process.argv.includes("--outdoor")) return await exportOutdoor(page);
    await page.goto('http://127.0.0.1:4173/device.html?embed=1');
    await page.evaluate(()=>document.fonts.ready);
    const settle=()=>page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))));
    for(const [i,values] of samples.entries()){
      await page.evaluate(values=>{
        particles.forEach((m,j)=>{
          const v=values[j],g=grading[m.id],level=g.index(v);
          Object.assign(m,{value:String(v),level,rating:g.names[level],color:g.colors[level]});
          const high=[10,20,40,80,120,200,400].find(x=>x>=v*1.22);
          const trend=[.65,.87,.79,.97,1.18,1.09,.93,1].map(f=>Math.round(f*v));
          Object.assign(indoorHistory[m.id],{trend,domain:[0,high]});
        });
        render();
      },values);
      for(const id of ['pm25','pm10']){
        const file=part=>path.join(dir,id+'-'+(i+1)+'-'+part+'.png');
        await page.evaluate(id=>{selectIndoor(id);document.activeElement.blur()},id);
        await settle();
        await page.screenshot({path:file('hero'),clip:{x:0,y:76,width:720,height:222}});
        await page.evaluate(()=>{selectIndoor('co2');document.activeElement.blur()});
        await settle();
        await page.locator('.pm-pair').screenshot({path:file('card')});
      }
    }
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

// Demo ratings supplied per sample, independent of the indoor thresholds.
async function exportOutdoor(page){
  const grades=[[0,0],[0,0],[0,0],[2,1],[2,3]];
  const settle=()=>page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))));
  for(const count of [6,8]){
    const items=count===6?'pm25,pm10,o3,no2':'pm25,pm10,o3,no2,so2,co';
    await page.goto('http://127.0.0.1:4173/device.html?embed=1&outdoor-items='+items+'#outdoor');
    await page.evaluate(()=>document.fonts.ready);
    for(const [i,values] of samples.entries()){
      await page.evaluate(({values,levels})=>{
        outdoorMetrics.filter(isPM).forEach((m,j)=>Object.assign(m,{
          value:String(values[j]),rating:aqiGrade.names[levels[j]],color:aqiGrade.colors[levels[j]]
        }));
        renderOutdoor();
      },{values,levels:grades[i]});
      for(const id of ['pm25','pm10']){
        const file=part=>path.join(dir,'outdoor-'+(part==='card'?count+'-':'')+id+'-'+(i+1)+'-'+part+'.png');
        await page.locator('.pollutant.pm-pair').click();
        if(await page.evaluate(id=>outdoorPrimary.id!==id,id))await page.locator('.outdoor-pm-switch').click();
        await page.evaluate(()=>document.activeElement.blur());
        await settle();
        await page.evaluate(id=>{
          const rect=s=>document.querySelector(s).getBoundingClientRect();
          if(outdoorPrimary.id!==id || rect('.outdoor-unit-stack').right>rect('.weather-current-panel').left ||
             rect('.weather-current-panel').right>681 || rect('.outdoor-reading strong').right>rect('.outdoor-pm-switch').left)
            throw Error('Outdoor primary overflow '+JSON.stringify([id,rect('.outdoor-unit-stack').right,rect('.weather-current-panel').left,rect('.weather-current-panel').right,rect('.outdoor-reading strong').right,rect('.outdoor-pm-switch').left]));
        },id);
        if(count===6)await page.screenshot({path:file('hero'),clip:{x:0,y:64,width:720,height:230}});
        await page.locator('[data-outdoor-metric="temperature"]').click();
        await page.evaluate(()=>document.activeElement.blur());
        await settle();
        const card=page.locator('.pollutant.pm-pair');
        await card.evaluate((el,id)=>{
          const parts=el.querySelectorAll('.grade-bar,strong,.pm-slash,.pollutant-unit,.pollutant-caption');
          const boxes=Array.from(parts,e=>e.getBoundingClientRect()).sort((a,b)=>a.left-b.left);
          if(el.dataset.outdoorMetric!==id||boxes.length!==6||boxes.some((box,j)=>j&&box.left-boxes[j-1].right<2))
            throw Error('Outdoor card spacing '+el.innerText);
        },id);
        await card.screenshot({path:file('card')});
      }
    }
  }
}
