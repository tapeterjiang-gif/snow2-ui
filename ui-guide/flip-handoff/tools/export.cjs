// Run from the repository root with the local preview on port 4173.
const fs=require('fs'),path=require('path'),{chromium}=require('playwright'),{PNG}=require('pngjs');
const out=path.resolve('ui-guide/flip-handoff');
const write=(name,data)=>fs.writeFileSync(path.join(out,name),typeof data==='string'?data:JSON.stringify(data,null,2));
const png=(name)=>path.join(out,'assets/png',name+'.png');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
 try{
  const p=await browser.newPage({viewport:{width:720,height:720},deviceScaleFactor:1,reducedMotion:'reduce'});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.clock.install({time:new Date(2026,11,19,10,9,36)});
  await p.clock.pauseAt(new Date(2026,11,19,10,9,38));
  const open=async(kind,h,m,s)=>{
   await p.clock.setFixedTime(new Date(2026,11,19,h,m,s));
   await p.goto('http://127.0.0.1:4173/device.html?embed=1&export='+h+m+'#'+kind);
   await p.addStyleTag({content:'.flip-pair{padding-inline:6px}'});
   await p.evaluate(async()=>{await Promise.all([...document.querySelectorAll('.snow-clock img')].map(img=>img.decode()));await document.fonts.ready});
  };
  const capture=(selector,name)=>p.locator(selector).first().screenshot({path:png(name),omitBackground:true,timeout:3500});
  await open('analog',22,9,36);
  await capture('#analog-saver','analog-reference-night');
  await open('analog',10,9,36);
  await capture('#analog-saver','analog-reference-day');
  await p.evaluate(()=>{for(let i=0;i<4;i++)window.turnAnalogDials()});
  await capture('#analog-saver','analog-reference-second');
  const blank=await p.locator('.subdial-blank').first().evaluate(el=>el.outerHTML);
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="162" height="162" viewBox="-74 -74 148 148">${blank}</svg>`;
  write('assets/svg/analog-subdial.svg',svg);
  const surface=await browser.newPage({viewport:{width:162,height:162}});
  await surface.setContent('<style>body{margin:0}</style>'+svg);
  await surface.screenshot({path:png('analog-subdial'),omitBackground:true});
  await surface.close();
  for(const layer of ['analog-dial','analog-hands']){
   write('assets/svg/'+layer+'.svg',await p.locator('.'+layer).evaluate(e=>e.outerHTML));
  }
  await p.addStyleTag({content:'.subdial,.analog-info,.analog-hands{display:none}'});
  await capture('#analog-saver','analog-dial');
  await open('flip',21,29,59);
  await p.clock.setSystemTime(new Date(2026,11,19,21,30,0));
  await p.clock.fastForward(1100);
  await capture('#flip-saver','flip-reference-night');
  await open('flip',9,30,0);
  await capture('#flip-saver','flip-reference-day');
  await open('flip',12,34,0);
  await capture('.flip-clock','clock-reference-1234');
  const layout=await p.evaluate(()=>{
   const rect=e=>{const {x,y,width,height}=e.getBoundingClientRect();return {x,y,width,height}};
   return {canvas:[720,720],digitFont:'Oswald Medium',digitScale:[1.02,1.25],readingFontPx:40,readingScaleX:0.87,weatherIconScale:1.15,digitOffsetX:{"1":7},digitOffsetY:-13.76,clock:rect(document.querySelector('.flip-clock')),panels:[...document.querySelectorAll('.flip-pair')].map(rect),
    digits:[...document.querySelectorAll('.flip-digit')].map(rect),indoor:rect(document.querySelector('.flip-indoor')),outdoor:rect(document.querySelector('.flip-outdoor-single')),cards:[...document.querySelectorAll('.flip-outdoor-single>div')].map(rect),
    analog:{cornerDiameter:114,cornerInset:24,center:[360,360],radius:310,subdialRadius:78,temperature:[360,222],humidity:[498,360],co2:[360,498],pm25:[222,360],handLengths:[210,263,281]}};
  });
  write('layout.json',layout);
  await p.addStyleTag({content:'html,body,.screen{background:transparent!important}.screen>*:not(#flip-saver),#flip-saver>*{visibility:hidden!important}'});
  await capture('#flip-saver','background');
  await p.addStyleTag({content:'#flip-saver{background:transparent!important}#flip-saver>.flip-clock{visibility:visible!important}.flip-half>span{visibility:hidden}'});
  await capture('.flip-clock','clock-frame');
  await p.addStyleTag({content:'.flip-clock{top:0;left:0}.flip-pair{background:none;box-shadow:none}.flip-pair>i{display:none}.flip-digit:first-child{width:149px;flex:none}'});
  const bg=await p.addStyleTag({content:'.flip-digit{background:linear-gradient(var(--upper),var(--fold) 50%,var(--shadow) 50%,var(--lower))}'});
  await capture('.flip-digit','digit-panel');await bg.evaluate(e=>e.remove());
  await p.addStyleTag({content:'.flip-half>span{visibility:visible}'});
  for(let n=0;n<10;n++){
   await p.locator('.flip-digit').first().evaluate((el,n)=>el.querySelectorAll('.flip-half>span').forEach(span=>{span.textContent=n;span.dataset.digit=n}),n);
   await capture('.flip-digit','digit-'+n);
   const digit=PNG.sync.read(fs.readFileSync(png('digit-'+n)));
   for(const [index,part] of ['top','bottom'].entries()){
    const half=new PNG({width:digit.width,height:digit.height/2});
    PNG.bitblt(digit,half,0,index*half.height,half.width,half.height,0,0);
    fs.writeFileSync(png('digit-'+n+'-'+part),PNG.sync.write(half));
   }
  }
  const weather=await browser.newPage({viewport:{width:116,height:116}});
  const conditions=JSON.parse(fs.readFileSync(path.join(out,'weather.json'))).conditions;
  const scenes=new Set(Object.values(conditions).flatMap(c=>[c.day,c.night,c.icon]).filter(Boolean));
  for(const scene of scenes){
   write('assets/svg/'+scene+'.svg',fs.readFileSync('assets/weather/fill/'+scene+'.svg','utf8'));
   await weather.setContent('<style>body{margin:0}img{display:block;width:116px}</style><img src="http://127.0.0.1:4173/assets/weather/fill/'+scene+'.svg">');
   await weather.locator('img').evaluate(el=>el.decode());await weather.screenshot({path:png('weather-'+scene),omitBackground:true});
  }
  const assets=fs.readdirSync(path.join(out,'assets/png')).filter(f=>f.endsWith('.png')).map(file=>{
   const buf=fs.readFileSync(path.join(out,'assets/png',file)),im=PNG.sync.read(buf);
   let alpha=false,visible=false;
   for(let i=3;i<im.data.length;i+=4){if(im.data[i]<255)alpha=true;if(im.data[i])visible=true}
   if(!visible)throw Error('Empty '+file);
   return {file:'assets/png/'+file,width:im.width,height:im.height,hasTransparency:alpha,bytes:buf.length,role:file.includes('reference')?'reference-only':file.startsWith('digit-')?'optional-prebaked':'runtime-asset'};
  });
  if(errors.length)throw Error(errors.join('\n'));
  write('assets.json',assets);write('verification.json',{canvas:[720,720],clockFontPx:200,clockHeightPx:356,assetCount:assets.length,allPngsNonempty:true,pageErrors:errors,targetBoardCompiled:false});
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
