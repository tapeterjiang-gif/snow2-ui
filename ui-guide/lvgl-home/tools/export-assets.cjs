const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const { PNG } = require('pngjs');
const output=path.resolve('ui-guide/lvgl-home');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
 const page=await browser.newPage({viewport:{width:720,height:720},deviceScaleFactor:1});
 await page.goto('http://127.0.0.1:4173/device.html?embed=1');
 const wifi=await page.locator('.wifi-icon').evaluate(e=>e.outerHTML.replace('currentColor','#FFFFFF'));
 const wifiConnection=fs.readFileSync('assets/icons/wifi-high.svg','utf8');
 await page.locator('.history-entry').click();
 const back=await page.locator('.hist-back svg').evaluate(e=>e.outerHTML);
 await page.goto('http://127.0.0.1:4173/device.html?embed=1&asset=settings#settings');
 const symbols=await page.locator('.simple-connection-entry').evaluateAll(es=>es.map(e=>({key:e.dataset.go,svg:e.querySelector('svg')?.outerHTML})));
 const rating=await page.locator('[data-go=rating] .settings-icon svg').evaluate(e=>e.outerHTML);
 const gear=fs.readFileSync(path.join(output,'assets/svg/gear.svg'),'utf8');
 const vectorIcons=[{key:'wifi',svg:wifi,size:28},{key:'wifi_connection',svg:wifiConnection,size:58},{key:'back',svg:back,size:32},{key:'rating',svg:rating,size:44},{key:'gear',svg:gear,size:44},...symbols.filter(x=>x.svg).map(x=>({...x,key:x.key==='wifi'?'wifi_connection':x.key,size:58}))];
 const brand=fs.readFileSync('assets/branding/qingping-logo.svg').toString('base64');
 const brandSvg=`<svg xmlns="http://www.w3.org/2000/svg" width="137" height="137" viewBox="0 0 137 137"><defs><clipPath id="qingping-round"><circle cx="68.5" cy="68.5" r="68.5"/></clipPath></defs><image href="data:image/svg+xml;base64,${brand}" width="137" height="137" clip-path="url(#qingping-round)"/></svg>`;
 vectorIcons.push({key:'apps',svg:brandSvg,size:137});
 const assetPage=await browser.newPage({viewport:{width:256,height:256},deviceScaleFactor:1});
 const resources=[];
 async function raster(name,markup,width,height,source){
  await assetPage.setContent(`<style>html,body{margin:0;background:transparent}#asset{width:${width}px;height:${height}px;color:#c6c9cf}svg,img{display:block;width:100%;height:100%;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}img{object-fit:contain}</style><div id="asset">${markup}</div>`);
  await assetPage.evaluate(async()=>{await Promise.all([...document.images].map(img=>img.decode()))});
  const filename=name+'.png';
  await assetPage.locator('#asset').screenshot({path:path.join(output,'assets/png',filename),omitBackground:true});
  resources.push({id:name,file:'assets/png/'+filename,width,height,alpha:true,source});
 }
 for(const icon of vectorIcons){
  fs.writeFileSync(path.join(output,'assets/svg',icon.key+'.svg'),icon.svg);
  const h=icon.key==='wifi'?24:icon.size;
  await raster('icon_'+icon.key,icon.svg,icon.size,h,'prototype SVG');
  await raster('icon_'+icon.key+'_2x',icon.svg,icon.size*2,h*2,'prototype SVG');
 }
 const locationSvg='<svg viewBox="0 0 24 24"><path d="M20 10c0 6-8 11-8 11S4 16 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></svg>';
 fs.writeFileSync(path.join(output,'assets/svg/location.svg'),locationSvg);
 await raster('icon_location',locationSvg,20,20,'prototype SVG');
 for(const weather of ['clear-day','clear-night','partly-cloudy-day','partly-cloudy-night','rain','snow','thunderstorms-rain','fog']){
  fs.copyFileSync('assets/weather/fill/'+weather+'.svg',path.join(output,'assets/svg/weather-'+weather+'.svg'));
  for(const size of [26,40])await raster('weather_'+weather.replaceAll('-','_')+'_'+size,`<img src="http://localhost:4173/assets/weather/fill/${weather}.svg">`,size,size,'Meteocons Fill');
 }
 await raster('icon_matter','<img style="filter:brightness(0) invert(.78)" src="http://localhost:4173/assets/icons/matter.png">',58,58,'Home Assistant brands / Matter');
 await browser.close();
 const declarations=[];
 for(const resource of resources.filter(item=>!item.id.endsWith('_2x'))){
  const png=PNG.sync.read(fs.readFileSync(path.join(output,resource.file)));
  // LVGL ARGB8888 on a little-endian target stores bytes in B,G,R,A order.
  const bytes=[];
  for(let i=0;i<png.data.length;i+=4)bytes.push(png.data[i+2],png.data[i+1],png.data[i],png.data[i+3]);
  const id='snow_'+resource.id;
  const lines=[];
  for(let i=0;i<bytes.length;i+=20)lines.push('    '+bytes.slice(i,i+20).map(b=>'0x'+b.toString(16).padStart(2,'0')).join(', ')+',');
  fs.writeFileSync(path.join(output,'assets/c',id+'.c'),`/* Generated from ${resource.file}. LVGL 9.x, little-endian ARGB8888. */\n#include "lvgl.h"\nstatic const LV_ATTRIBUTE_MEM_ALIGN LV_ATTRIBUTE_LARGE_CONST uint8_t ${id}_data[] = {\n${lines.join('\n')}\n};\nconst lv_image_dsc_t ${id} = {\n .header = { .magic=LV_IMAGE_HEADER_MAGIC, .cf=LV_COLOR_FORMAT_ARGB8888, .flags=0, .w=${png.width}, .h=${png.height}, .stride=${png.width*4} },\n .data_size=sizeof(${id}_data), .data=${id}_data\n};\n`);
  declarations.push(`LV_IMAGE_DECLARE(${id});`);
  resource.cSymbol=id;
  resource.storageBytes=bytes.length;
 }
 fs.writeFileSync(path.join(output,'assets/c/snow_assets.h'),'#pragma once\n#include "lvgl.h"\n'+declarations.join('\n')+'\n');
 for(const resource of resources){const id=resource.id.replace(/_2x$/,'');const svgName=id.startsWith('weather_')?'weather-'+id.replace(/^weather_/,'').replace(/_(26|40)$/,'').replaceAll('_','-'):id.replace(/^icon_/,'');const svgFile='assets/svg/'+svgName+'.svg';if(fs.existsSync(path.join(output,svgFile)))resource.svg=svgFile;}
 fs.writeFileSync(path.join(output,'assets.json'),JSON.stringify(resources,null,2));
 console.log('Exported '+resources.length+' transparent PNGs, '+declarations.length+' C image resources.');
})();
