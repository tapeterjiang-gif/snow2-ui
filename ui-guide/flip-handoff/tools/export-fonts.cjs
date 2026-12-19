const fs=require('fs'),path=require('path'),{spawnSync}=require('child_process');const root=path.resolve('ui-guide/flip-handoff');const converter=require.resolve('lv_font_conv/lv_font_conv.js');
const legacy=[...new Set(('北京·晴周日一二三四五六AQI未知略湿'+'VOC 指数正常偏高略湿温度相对湿度噪音甲醛室外温湿度紫外线强度花粉PM2.5 / PM10CO₂中性冷凉稍凉稍暖暖热好尚可中等差很差极差适宜偏干偏湿安静偏吵嘈杂很吵低优0123456789.- /%°Cμ₂₃³()RHppmmgdB粒').split(''))].join('');
const local=JSON.parse(fs.readFileSync(path.join(root,'locales.json')));
const weather=JSON.parse(fs.readFileSync(path.join(root,'weather.json')));
const fixed=Object.values(local).flatMap(l=>[...Object.values(l.analog),...Object.values(l.flip),
 ...l.analogWeekSunFirst,...l.flipWeekSunFirst,l.weatherExample,l.humidityFallback]);
fixed.push(...Object.values(weather.conditions).flatMap(w=>w.labels),'AM PM … °C °F ppb');
const chars=[...new Set((legacy+fixed.join('')).split(''))].join('');
fs.writeFileSync(path.join(root,'fonts/characters-ui.txt'),chars);

const plans=[{family:'Oswald',file:'Oswald-Medium.ttf',sizes:[257],prefix:'snow_flip_digits',symbols:'0123456789'},{family:'Roboto Condensed',file:'RobotoCondensed-Medium.ttf',sizes:[51,50,45,43,39,46,38,32,29],prefix:'snow_flip_digits',symbols:'0123456789.-/°%'},{family:'Noto Sans SC',file:'NotoSansSC-Regular.woff',sizes:[20,18,16],prefix:'snow_flip_ui',fallback:'RobotoCondensed.ttf',symbols:chars}];const decl=[];
for(const plan of plans)for(const size of plan.sizes){const name=plan.prefix+'_'+size,args=['--font',path.relative(process.cwd(),path.join(root,'fonts/source',plan.file)),'--size',String(size),'--bpp','4','--format','lvgl','--symbols',plan.symbols];if(plan.prefix==='snow_flip_ui')args.push('--font',path.relative(process.cwd(),path.join(root,'fonts/source/RobotoCondensed.ttf')),'--symbols','μ₂₃'+chars.replace(/[^\u0400-\u04ff]/g,''));args.push('--lv-font-name',name,'--no-compress','-o',path.relative(process.cwd(),path.join(root,'fonts/c',name+'.c')));const r=spawnSync(process.execPath,[converter,...args],{encoding:'utf8'});if(r.status)throw Error(r.stderr||r.stdout);if(plan.prefix==='snow_flip_ui'){
 const source=fs.readFileSync(args.at(-1),'utf8');
 const missing=[...chars].filter(c=>!source.includes('U+'+c.codePointAt(0).toString(16).toUpperCase().padStart(4,'0')+' '));
 if(missing.length)throw Error('Missing glyphs '+missing.join(''));
}
decl.push('LV_FONT_DECLARE('+name+');')}
fs.writeFileSync(path.join(root,'fonts/c/snow_flip_fonts.h'),'#pragma once\n#include "lvgl.h"\n'+decl.join('\n')+'\n');fs.writeFileSync(path.join(root,'fonts/font-plan.json'),JSON.stringify(plans.map(({symbols,...p})=>({...p,bpp:4,symbolCount:[...symbols].length})),null,2));console.log('Exported '+decl.length+' LVGL fonts');
