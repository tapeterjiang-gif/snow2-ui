const fs=require('fs');
const path=require('path');
const crypto=require('crypto');
const {PNG}=require('pngjs');
const root=path.resolve('ui-guide/lvgl-home');
const pages=JSON.parse(fs.readFileSync(path.join(root,'pages.json')));
const assets=JSON.parse(fs.readFileSync(path.join(root,'assets.json')));
for(const page of pages){
 const image=PNG.sync.read(fs.readFileSync(path.join(root,page.screenshot)));
 if(image.width!==720||image.height!==720)throw Error(page.id+' has incorrect dimensions');
 const layout=JSON.parse(fs.readFileSync(path.join(root,page.layout)));
 if(layout.id!==page.id||!layout.elements.length)throw Error(page.id+' has incorrect layout');
}
let bytes=0;
for(const asset of assets){
 const image=PNG.sync.read(fs.readFileSync(path.join(root,asset.file)));
 if(image.width!==asset.width||image.height!==asset.height)throw Error(asset.id+' size mismatch');
 if(!image.data.some((byte,index)=>index%4===3&&byte<255))throw Error(asset.id+' is not transparent');
 if(!asset.cSymbol)continue;
 const text=fs.readFileSync(path.join(root,'assets/c',asset.cSymbol+'.c'),'utf8');
 const array=text.match(/_data\[\] = \{([\s\S]*?)\};/)[1];
 const data=[...array.matchAll(/0x([0-9a-f]{2})/g)].map(match=>parseInt(match[1],16));
 if(data.length!==image.data.length)throw Error(asset.id+' byte count mismatch');
 for(let i=0;i<data.length;i+=4){
  if(data[i]!==image.data[i+2]||data[i+1]!==image.data[i+1]||data[i+2]!==image.data[i]||data[i+3]!==image.data[i+3])throw Error(asset.id+' BGRA mismatch');
 }
 bytes+=data.length;
}
const fontFiles=fs.readdirSync(path.join(root,'fonts/c')).filter(file=>file.endsWith('.c'));
const plans=JSON.parse(fs.readFileSync(path.join(root,'fonts/font-plan.json')));if(fontFiles.length!==plans.reduce((n,p)=>n+p.sizes.length,0))throw Error('Incorrect font count');
const verification=JSON.parse(fs.readFileSync(path.join(root,'verification.json')));
Object.assign(verification,{screenDimensionsVerified:pages.length,layoutsVerified:pages.length,transparentAssetsVerified:assets.length,cImageByteOrderVerified:assets.filter(a=>a.cSymbol).length,cImagePixelBytes:bytes,cFontVariants:fontFiles.length,lvglProjectCompileVerified:false,targetBoardVerified:false,notes:['LVGL 9.4 API baseline; no project version/hardware supplied.','C image data compared byte-by-byte against source PNGs.','Noto Sans SC body font substitutes macOS PingFang/Arial.','Prototype synthetic values require actual firmware data.']});
fs.writeFileSync(path.join(root,'verification.json'),JSON.stringify(verification,null,2));
const files=[];
function walk(directory){for(const entry of fs.readdirSync(directory,{withFileTypes:true})){const file=path.join(directory,entry.name);if(entry.isDirectory())walk(file);else if(entry.name!=='manifest.json'){const data=fs.readFileSync(file);files.push({file:path.relative(root,file),bytes:data.length,sha256:crypto.createHash('sha256').update(data).digest('hex')})}}}
walk(root);
fs.writeFileSync(path.join(root,'manifest.json'),JSON.stringify({formatVersion:1,files},null,2));
console.log(JSON.stringify({screens:pages.length,layouts:pages.length,transparentPNGs:assets.length,cImages:assets.filter(a=>a.cSymbol).length,cFonts:fontFiles.length,imagePixelBytes:bytes,files:files.length}));
