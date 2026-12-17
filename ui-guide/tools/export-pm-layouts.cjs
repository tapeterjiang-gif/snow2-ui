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
