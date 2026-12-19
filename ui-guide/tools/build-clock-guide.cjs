// Compile the same Markdown used in the offline handoff into the static guide.
const fs=require('fs'),path=require('path'),{marked}=require('marked');
const dir=path.resolve(__dirname,'..'), page=path.join(dir,'savers.html');
const read=f=>fs.readFileSync(path.join(dir,'flip-handoff',f),'utf8');
const parts=read('开发指南.md').trim().split(/^## /m).slice(1);
const notes=['六种语言 · 字形与限宽','整分与计时 · 12 / 24 小时制','昼夜图标 · 离线与缺测','单位 · 评级 · 7 / 8 项配置','轮换顺序 · 指针与翻盘','数字纹理 · 翻板与卡片','测试用例 · 内存与功耗'];
if(parts.length!==notes.length)throw Error('Update the chapter notes');
const chapters=parts.map((part,i)=>{
 const [title,...lines]=part.trim().split('\n');
 const body=marked.parse(lines.join('\n')).replaceAll('<h3>','<h4>').replaceAll('</h3>','</h4>')
  .replace(/href="(?!https?:)/g,'href="flip-handoff/')
  .replaceAll('<table>','<div class="clock-table" tabindex="0" role="region" aria-label="'+title+'"><table>').replaceAll('</table>','</table></div>');
 return `<details><summary><span>${String(i+1).padStart(2,'0')}</span><b>${title}</b><small>${notes[i]}</small></summary><div class="clock-body">${body}</div></details>`;
}).join('\n');
const block=`<!-- clock-guide:start -->
<section class="clock-guide" id="clock-guide">
<div class="handoff-heading"><div><span class="note-eyebrow">Snow 2 / LVGL</span><h3>双时钟开发指南</h3><p>网页演示支持 24 小时制、六种语言和 21 种天气状态。12 小时制、实时数据接入和异常处理标为固件建议。</p></div>
<a class="home-button" href="snow2-flip-handoff.zip" download>下载双时钟开发包 ↓</a></div>
${chapters}
<div class="resource-links"><a href="flip-handoff/开发指南.md" download>完整指南 MD ↓</a><a href="flip-handoff/locales.json" download>六语文案 ↓</a><a href="flip-handoff/weather.json" download>天气映射 ↓</a><a href="flip-handoff/clock-checks.json" download>网页检查记录 ↓</a></div>
</section>
<!-- clock-guide:end -->`;
const {groups,conditions,localeOrder}=JSON.parse(read('weather.json'));
const original=new Set(['clear','partlyCloudy','rain','thunderRain','snow','fog']);
const captions=['少云保留较多日月轮廓，多云增加遮挡，阴天用双层云。','雨线随强度加长、加密。没有强度信息时使用通用雨图。','雪花数量区分强度。雨夹雪同时显示雨线和雪花。','雾用灰色横线，霾用暖色日轮，沙尘用风线与细颗粒。'];
let count=0;
const options=[],cards=Object.entries(groups).map(([group,keys],i)=>{
 const entries=[];
 options.push('<optgroup label="'+group+'">');
 for(const key of keys){
  const c=conditions[key];
  const title=key==='unknown'?'天气未知':key==='rain'?'雨 · 通用':key==='snow'?'雪 · 通用':c.labels[0];
  const data={day:c.day||c.icon,night:c.night||c.icon,labels:Object.fromEntries(localeOrder.map((code,j)=>[code,c.labels[j]]))};
  options.push(`<option value="${key}" data-weather='${JSON.stringify(data)}'>${title}</option>`);
  for(const name of new Set([data.day,data.night])){
   const label=title+(c.day?(name===c.day?' · 日':' · 夜'):'');
   const png='flip-handoff/assets/png/weather-'+name+'.png';
   const svg='flip-handoff/assets/svg/'+name+'.svg';
   for(const file of [png,svg])if(!fs.existsSync(path.join(dir,file)))throw Error(file);
   count++;
   entries.push(`<figure><button type="button" data-try-weather="${key}" data-period="${c.day?(name===c.day?'day':'night'):'auto'}" aria-label="在屏保预览${label}"><img data-preview-control width="116" height="116" src="${png}" alt="${label}"></button><figcaption><b>${label}</b>${original.has(key)?'':'<small>新增</small>'}</figcaption><div><a href="${svg}" download>SVG ↓</a><a href="${png}" download>PNG ↓</a></div></figure>`);
  }
 }
 options.push('</optgroup>');
 return `<section class="weather-set"><h5>${group}</h5><p>${captions[i]}</p><div>${entries.join('')}</div></section>`;
}).join('');
const board=`<!-- weather:start --><div class="weather-board" data-asset-group="weather" hidden><h4>天气图标对照</h4><p>原有 8 张，新增 ${count-8} 张。点击图标在当前屏保中预览。未区分昼夜的图标全天共用。</p><div class="resource-links"><a href="snow2-weather.zip" download>下载全部图标 ↓</a><a href="flip-handoff/weather-board.png" download>下载对照图 ↓</a><a href="flip-handoff/weather.json" download>六语天气映射 ↓</a></div>${cards}</div><!-- weather:end -->`;
const html=fs.readFileSync(page,'utf8');
if(!html.includes('<!-- clock-guide:start -->')||!html.includes('<!-- weather:start -->'))throw Error('Missing guide marker');
fs.writeFileSync(page,html.replace(/<!-- clock-guide:start -->[\s\S]*?<!-- clock-guide:end -->/,()=>block)
 .replace(/<!-- weather:start -->[\s\S]*?<!-- weather:end -->/,()=>board)
 .replace(/(<select id="clock-weather"[^>]*>).*?<\/select>/,(_,start)=>start+options.join('')+'</select>')
 .replace(/天气图标 · \d+/, '天气图标 · '+count));
