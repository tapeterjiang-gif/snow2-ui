const fs=require('fs');
const path=require('path');
const {spawnSync}=require('child_process');
const output=path.resolve('ui-guide/lvgl-home');
const converter=require.resolve('lv_font_conv/lv_font_conv.js');
const chars=fs.readFileSync(path.join(output,'fonts/characters-ui.txt'),'utf8');
const plans=[
 {name:'snow_digits',source:'RobotoCondensed-Medium.ttf',sizes:[27,53,60,66,72,85,88,96,152,188],symbols:'0123456789.-−'},
 {name:'snow_ui',source:'NotoSansSC-Regular.woff',sizes:[10,12,13,14,15,16,18,19,20,21,22,24,25,26,27,28,30,32,37],symbols:chars}
];
const declarations=[];
for(const plan of plans)for(const size of plan.sizes){
 const name=plan.name+'_'+size;
 const fallbackArgs=plan.name==='snow_ui'?['--font',path.join(output,'fonts/source/RobotoCondensed.ttf'),'--symbols','μ₂₃≤≥']:[];
 const result=spawnSync(process.execPath,[converter,'--font',path.join(output,'fonts/source',plan.source),'--size',String(size),'--bpp','4','--format','lvgl','--symbols',plan.symbols,...fallbackArgs,'--lv-font-name',name,'--no-compress','-o',path.join(output,'fonts/c',name+'.c')],{encoding:'utf8'});
 if(result.status!==0)throw Error(result.stderr||result.stdout);
 declarations.push('LV_FONT_DECLARE('+name+');');
}
fs.writeFileSync(path.join(output,'fonts/c/snow_fonts.h'),'#pragma once\n#include "lvgl.h"\n'+declarations.join('\n')+'\n');
fs.writeFileSync(path.join(output,'fonts/font-plan.json'),JSON.stringify(plans.map(({symbols,...plan})=>({...plan,symbolCount:[...symbols].length,bpp:4,compression:false})),null,2));
console.log('Generated '+declarations.length+' LVGL font sizes.');
