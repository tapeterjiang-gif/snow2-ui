const fs=require('fs'),path=require('path');const {chromium}=require('playwright');const {PNG}=require('pngjs');
(async()=>{const root=path.resolve('ui-guide/lvgl-settings');const icons=JSON.parse(fs.readFileSync(root+'/icons.json'));const metricIcons=JSON.parse(fs.readFileSync(root+'/metric-icons.json'));Object.keys(metricIcons).forEach(key=>{icons[key]=''});const b=await chromium.launch({executablePath:process.env.CHROME_PATH||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});const p=await b.newPage({viewport:{width:160,height:160}});const assets=[];const declarations=[];
for(const [originalName,d]of [...Object.entries(icons),['qingping_entry',''],['wifi_entry',''],['mijia',''],['mijia_app','']]){
 const name=originalName.replaceAll('/','_').replaceAll('-','_');
 const size=originalName==='mijia_app'?48:originalName==='qingping_entry'?137:['wifi_entry','mijia'].includes(originalName)?58:26;
 let svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#c4c7cc" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`;
 if(metricIcons[originalName])svg=metricIcons[originalName].replace('<svg ','<svg style="color:#c4c7cc;fill:#c4c7cc;stroke:none" ');
 if(name==='apps'||name==='qingping_entry'){
  const q=fs.readFileSync('assets/branding/qingping-q.svg','utf8');
  const width=name==='qingping_entry'?size*48/112:size;
  const offset=(size-width)/2;
  svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}"><g transform="translate(${offset} ${offset}) scale(${width/834}) translate(-210 -210)">${q.slice(q.indexOf('<g '),q.indexOf('</svg>'))}</g></svg>`;
 }
 if(name==='mijia_app')svg=fs.readFileSync('assets/branding/mijia-app.svg','utf8');
 if(name==='mijia')svg=fs.readFileSync('assets/icons/mijia.svg','utf8');
 if(name==='wifi_entry'||name==='wifi')svg=fs.readFileSync('assets/icons/wifi-high.svg','utf8');
 if(name==='matter'){const data=fs.readFileSync('assets/icons/matter.png').toString('base64');svg=`<svg xmlns="http://www.w3.org/2000/svg" width="26" height="26" viewBox="0 0 26 26"><image href="data:image/png;base64,${data}" width="26" height="26" style="filter:brightness(0) invert(.78)"/></svg>`}
 fs.writeFileSync(root+'/assets/svg/'+name+'.svg',svg);
 const content=name==='matter'?'<img src="http://localhost:4173/assets/icons/matter.png" style="filter:brightness(0) invert(.78)">':svg;
 await p.setContent('<style>body{margin:0;background:transparent}#icon{width:'+size+'px;height:'+size+'px}svg,img{width:100%;height:100%;display:block}</style><div id="icon">'+content+'</div>');await p.evaluate(async()=>Promise.all([...document.images].map(i=>i.decode())));await p.locator('#icon').screenshot({path:root+'/assets/png/'+name+'.png',omitBackground:true});
 const image=PNG.sync.read(fs.readFileSync(root+'/assets/png/'+name+'.png'));const bytes=[];for(let i=0;i<image.data.length;i+=4)bytes.push(image.data[i+2],image.data[i+1],image.data[i],image.data[i+3]);const lines=[];for(let i=0;i<bytes.length;i+=20)lines.push(bytes.slice(i,i+20).map(x=>'0x'+x.toString(16).padStart(2,'0')).join(', ')+',');const symbol='snow_settings_'+name.replaceAll('/','_').replaceAll('-','_');fs.writeFileSync(root+'/assets/c/'+symbol+'.c',`#include "lvgl.h"\nstatic const LV_ATTRIBUTE_MEM_ALIGN LV_ATTRIBUTE_LARGE_CONST uint8_t pixels[]={\n${lines.join('\n')}\n};\nconst lv_image_dsc_t ${symbol}={.header={.magic=LV_IMAGE_HEADER_MAGIC,.cf=LV_COLOR_FORMAT_ARGB8888,.w=${size},.h=${size},.stride=${size*4}},.data_size=sizeof(pixels),.data=pixels};\n`);declarations.push(`LV_IMAGE_DECLARE(${symbol});`);assets.push({name,file:'assets/png/'+name+'.png',svg:'assets/svg/'+name+'.svg',symbol,width:size,height:size,bytes:bytes.length});
}
await b.close();fs.writeFileSync(root+'/assets/c/snow_settings_assets.h','#pragma once\n#include "lvgl.h"\n'+declarations.join('\n'));fs.writeFileSync(root+'/assets.json',JSON.stringify(assets,null,2));console.log('Icons '+assets.length);
})();
