const fs=require('fs'),path=require('path');
const root=path.resolve('ui-guide');
const layout=JSON.parse(fs.readFileSync(path.join(root,'lvgl-home/layouts/indoor-co2-30.json')));
const find=name=>layout.elements.find(e=>e.class.split(' ').includes(name));
const boxes=[['顶部状态栏',{x:0,y:0,width:720,height:64}],['标题与时间区间',find('hist-header')],['过去 24 小时 / 30 天',find('hist-tabs')],['平均 / 最大 / 最小',find('hist-summary')],['30 天 · 每日高低区间',find('hist-chart')]];
const format=n=>String(Math.round(n*100)/100);
const image=fs.readFileSync(path.join(root,'images/data-pages/indoor-co2-30.png')).toString('base64');
const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="1040" height="760" viewBox="0 0 1040 760"><title>过去30天历史数据页 · 布局标注</title><rect width="1040" height="760" fill="#eef1e9"/><image href="data:image/png;base64,${image}" x="20" y="20" width="720" height="720"/>${boxes.map(([label,b],i)=>{if(!b)throw Error('Missing layout '+label);const cy=44+i*138;return `<g fill="none" stroke="#9cdcc0"><rect x="${b.x+20}" y="${b.y+20}" width="${b.width}" height="${b.height}" stroke-dasharray="5 4"/><path d="M${b.x+b.width+20} ${b.y+20+b.height/2}H755V${cy}H775"/></g><text x="785" y="${cy}" fill="#294f40" font-family="Arial,PingFang SC,sans-serif" font-size="16">${label}</text><text x="785" y="${cy+26}" fill="#52695c" font-family="Arial,sans-serif" font-size="13">x ${format(b.x)} · y ${format(b.y)}</text><text x="785" y="${cy+48}" fill="#52695c" font-family="Arial,sans-serif" font-size="13">${format(b.width)} × ${format(b.height)} px</text>`}).join('')}<text x="785" y="702" fill="#52695c" font-family="Arial,PingFang SC,sans-serif" font-size="12">Y 轴范围随有效数据动态调整</text></svg>`;
fs.writeFileSync(path.join(root,'lvgl-home/docs/indoor-co2-30-redlines.svg'),svg);
