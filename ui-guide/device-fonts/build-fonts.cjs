// Run with Node.js after installing lv_font_conv in your development environment.
const fs=require('fs'),path=require('path'),{spawnSync}=require('child_process');
const root=__dirname, converter=require.resolve('lv_font_conv/lv_font_conv.js');
const plans=JSON.parse(fs.readFileSync(path.join(root,'build-plan.json'),'utf8'));
fs.mkdirSync(path.join(root,'c'),{recursive:true});const declarations=[];
for(const plan of plans)for(const size of plan.sizes){
 const name=plan.prefix+'_'+size;
 const args=[converter,'--font',path.join(root,'source',plan.source),'--size',String(size),'--bpp','4','--format','lvgl','--symbols',plan.symbols];
 if(plan.prefix==='snow_device_ui')args.push('--font',path.join(root,'source/RobotoCondensed.ttf'),'--symbols','μ₂₃Рийксу≤≥');
 args.push('--lv-font-name',name,'--no-compress','-o',path.join(root,'c',name+'.c'));
 const result=spawnSync(process.execPath,args,{encoding:'utf8'});if(result.status!==0)throw Error(result.stderr||result.stdout);
 const file=path.join(root,'c',name+'.c');
 const notice=plan.prefix==='snow_device_flip'?'Oswald Medium: Copyright 2016 The Oswald Project Authors. OFL-1.1.':plan.prefix==='snow_device_ui'?'Noto Sans SC: (c) 2014-2021 Adobe; OFL-1.1.\n * Supplement symbols and Cyrillic: Roboto Condensed, Copyright 2011 Google Inc.; Apache-2.0.':plan.prefix==='snow_device_orbit'?'Rajdhani: Copyright (c) 2014 Indian Type Foundry; OFL-1.1.':'Roboto Condensed: Copyright 2011 Google Inc. All Rights Reserved.; Apache-2.0.';
 const content=fs.readFileSync(file,'utf8').split(root+path.sep).join('');
 fs.writeFileSync(file,'/* Snow 2 device font: subset and bitmap conversion, 4bpp.\n * '+notice+'\n * Retain the corresponding notices and license texts in source/.\n */\n'+content);
 declarations.push('LV_FONT_DECLARE('+name+');');
}
fs.writeFileSync(path.join(root,'c/snow_device_fonts.h'),'#pragma once\n#include "lvgl.h"\n'+declarations.join('\n')+'\n');
console.log('Generated '+declarations.length+' device fonts.');
