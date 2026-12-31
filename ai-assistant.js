(()=>{
const nav=document.querySelector('.page-indicator');
const tab=document.createElement('button');
tab.setAttribute('aria-label','AI 洞察');
nav.lastElementChild.before(tab);
const ai=document.createElement('section');
ai.id='assistant';
screen.append(ai);
const icon=window.snowIcon;
const metricIcons={temperature:'thermometer',humidity:'droplet',co2:'wind',noise:'noise',pm25:'particles',pm10:'particles',hcho:'flask',etvoc:'speed'};
const metric=id=>metrics.find(m=>m.id===id);
const co2=metric('co2'),pm=metric('pm25'),outside=outdoorMetrics.find(m=>m.id==='pm25');
const identity=id=>indoorHistory[id].identity;
const metricIcon=id=>icon(metricIcons[id]).replace('<svg ',`<svg style="color:${identity(id)}" `);
const grade=m=>`<span class="rating" style="--tone:${m.color}">${m.rating}</span>`;
const bar=(label,m)=>`<div style="--tone:${m.color}">${label}<i style="width:${46*m.value/Math.max(1,pm.value,validOutdoor?outside.value:0)}%"></i><strong>${m.value}</strong>${grade(m)}</div>`;
const topics=['环境概览','温度','相对湿度','空气质量','通风分析','噪音'];
const outdoorReading=id=>outdoorMetrics.find(m=>m.id===id);
const temp=metric('temperature'),rh=metric('humidity'),noise=metric('noise');
// The last point is the live demo reading. Eight hourly samples precede it.
const samples=m=>[...indoorHistory[m.id].trend.slice(0,8),Number(m.value)];
const peak=m=>Math.max(...samples(m));
const keys=['overview','temperature','humidity','air','ventilation','noise'];
let validOutdoor=aiCase!=='stale';
const available=()=>indoorMetrics.filter(m=>!sensorStarts.has(m.id)&&m.level>=0);
const analysis=()=>analyzeEnvironment({indoor:available(),outdoor:outdoorMetrics,
 history:samples,limit:window.snowAISettings.co2Limit,validOutdoor});
let plan;
// Demo only: keep the original hourly readings for the report and AI input.
// Draw the peak of each 24-minute interval, including any hourly turning point.
function trendColumns(m){
 const source=samples(m);
 const at=t=>{
  const i=Math.floor(t),fraction=t-i;
  return fraction?source[i]+(source[i+1]-source[i])*fraction:source[i];
 };
 return Array.from({length:20},(_,i)=>{
  const start=i*8/20,end=(i+1)*8/20;
  const hour=Math.ceil(start);
  return Math.max(at(start),at(end),hour<end?source[hour]:-Infinity);
 });
}
function reportTrend(m){
 const values=trendColumns(m);
 const [low,high]=indoorHistory[m.id].domain;
 const min=Math.min(low,...values),max=Math.max(high,...values);
 const scale=grading[m.id];
 const bars=values.map(value=>{
  const height=(value-min)/(max-min)*100;
  const color=scale.colors[scale.index(value)]??'#64748B';
  return `<i style="height:${height}%;background:${color}"></i>`;
 }).join('');
 return `<span class="hourly" aria-hidden="true">
  <span class="hourly-bars">${bars}</span>
  <span class="hourly-scale"><span>${max}</span><span>${min}</span></span>
  <span class="hourly-time"><span>02:30</span><span>06:30</span><span>10:30</span></span>
 </span>`;
}
const readingCard=(m,name,attrs)=>`<button ${attrs} class="topic ${m.id}" style="--tone:${m.color}">
 <span class="grade-bar" aria-hidden="true"></span>
 <strong>${m.value}<small>${m.unit}</small></strong>
 <span class="caption"><span>${metricIcon(m.id)}${name}</span>${grade(m)}</span>
</button>`;
const tile=(i,m)=>readingCard(m,m.name,`data-index="${i}" aria-label="${topics[i]} · ${m.name} ${m.value} ${m.unit} ${m.rating}"`);

const climate=m=>`<div class="climate-card"><div class="topics">
 ${readingCard(m,'室内',`data-metric="${m.id}"`)}
 ${validOutdoor?readingCard(outdoorReading(m.id),'室外',`data-metric="${m.id}" data-scope="outdoor"`):'<span class="expired">室外数据自动更新中</span>'}
 </div><button class="climate-trend" data-metric="${m.id}" aria-label="查看室内${m.name}历史">
 <span>近 8 小时 · 每 24 分钟峰值</span><span>最高 ${peak(m)} ${m.unit}</span>${reportTrend(m)}</button></div>`;
const airMetric=id=>{
 const m=metric(id);
 return `<button data-metric="${id}"><span>${metricIcon(id)}${m.name} <small>${m.unit}</small></span><strong class="peak">${peak(m)}</strong><strong>${m.value}</strong>${grade(m)}</button>`;
};
ai.innerHTML=`
 <div class="brand">AI 洞察<small></small><span></span><button class="open-ai-config" data-action="settings" aria-label="设置 AI 洞察">${icon('gear')}</button></div>
 <div class="ai-disabled" hidden><h2>AI 洞察已关闭</h2><p>本地监测和超限提醒仍可使用。</p><button class="secondary" data-action="settings">前往设置</button></div>
 <div class="viewport"><div class="track">
 </div></div>
 <nav class="dots" aria-label="报告分页">${topics.map((t,i)=>'<button aria-label="'+t+'" data-index="'+i+'"></button>').join('')}</nav>
 `;
const track=ai.querySelector('.track');
const panels=track.children,dots=[...ai.querySelectorAll('.dots button')];
let index=0;
function renderReports(){
 plan=analysis();
 const {tasks,focus,summary,calm}=plan;
 const first=tasks[focus],target=keys.indexOf(focus);
 const summaryMetric=focus==='air'?metric(first.metric):co2;
 const explanation=t=>`<p>${t.reason}<br>${t.detail||t.action}</p>`;
 const climatePage=m=>`<article><h2>${tasks[m.id].title}</h2>
  ${climate(m)}${explanation(tasks[m.id])}
 </article>`;
 const aqi=outdoorReading('aqi');
 ai.querySelector('.brand small').textContent=window.snowAISettings.engine+' 提供（模拟）';
 track.innerHTML=`
 <article class="summary"><h2>${summary.title}</h2>
  <div class="topics">
   <div class="climate-pair" role="group" aria-label="温度与相对湿度">
    ${tile(1,temp)}${tile(2,rh)}
   </div>
   ${tile(3,summaryMetric)}${tile(5,noise)}
  </div>
  <p>${summary.reason}<br>${summary.action}</p>
  <button class="secondary ventilation-link" data-index="${target}">${calm?'查看通风条件':['','调温依据','调湿依据','空气质量','通风依据','噪音趋势'][target]}${icon('chevron')}</button>
 </article>
 ${climatePage(temp)}
 ${climatePage(rh)}
 <article class="air-report"><h2>${tasks.air.title}</h2>
  <div class="air-list"><div class="columns"><span>指标</span><span>近 8 小时最高</span><span>当前</span><span>评级</span></div>${['co2','pm25','pm10','hcho','etvoc'].filter(id=>available().includes(metric(id))).map(airMetric).join('')}</div>
  <p>${available().length<indoorMetrics.length?'预热中或读数无效的指标暂不参与分析。':tasks.air.reason}<br>${tasks.air.detail||tasks.air.action}</p>
 </article>
 <article><h2>${tasks.ventilation.title}</h2>
  <button class="panel chart" data-metric="pm25" aria-label="查看室内 PM2.5 趋势">
   <div>${metricIcon('pm25')}<b>PM2.5　<small>μg/m³</small></b>${icon('chevron')}</div>
   ${bar('室内',pm)}${validOutdoor?bar('室外',outside):'<small>室外数据自动更新中</small>'}
  </button>
  ${validOutdoor?`<button class="outlook" data-metric="aqi" data-scope="outdoor">室外 AQI <b>${aqi.value}</b>${grade(aqi)} <small>${tasks.ventilation.nextHour==null?'查看预报':'下小时预计 '+tasks.ventilation.nextHour}</small>${icon('chevron')}</button>`:''}
  ${explanation(tasks.ventilation)}
 </article>
 <article class="noise-report"><h2>${tasks.noise.title}</h2>
  <button class="panel noise-history" data-metric="noise" aria-label="查看噪音历史趋势">
   <span>${metricIcon('noise')}噪音 ${grade(noise)}<small>每 24 分钟峰值</small><strong>${noise.value} <small>${noise.unit}</small></strong></span>
   ${reportTrend(noise)}
  </button>
  ${explanation(tasks.noise)}
 </article>
`;
 dots.forEach((_,i)=>panels[i].inert=i!==index);
}
renderReports();
// In scenario H the next automatic sample is simulated with the standard outdoor readings.
if(!validOutdoor)setTimeout(()=>{
 validOutdoor=true;
 renderReports();
 notify();
},8000);
// Batch changes to the grading standard without changing the active page.
window.addEventListener('snow-sensor-ready',renderReports);
let queued=false;
window.addEventListener('snow-grade-change',({detail:m})=>{
 if(queued||(!metrics.includes(m)&&!outdoorMetrics.includes(m)))return;
 queued=true;
 queueMicrotask(()=>{queued=false;renderReports()});
});
function notify(){
 window.dispatchEvent(new CustomEvent('snow-report',{detail:{page:currentPage,index,focus:plan.focus}}));
}
function report(i){
 index=Math.max(0,Math.min(i,panels.length-1));
 ai.querySelector('.brand span').textContent=index?topics[index]:'10:30 更新';
 track.style.transition='';
 track.style.transform='translateY('+(-index*100)+'%)';
 dots.forEach((dot,j)=>{
  dot.setAttribute('aria-current',String(j===index));
  panels[j].inert=j!==index;
 });
 notify();
}
ai.onclick=e=>{
 const b=e.target.closest('button');
 if(!b)return;
 const {index:i,metric:id,action}=b.dataset;
 if(i!==undefined)report(+i);
 if(id)window.openMetricHistory(b.dataset.scope?outdoorReading(id):metric(id),b.dataset.scope||'indoor');
 if(action==='settings')window.snowAISettings.open();
};
const pages=['indoor','outdoor','ai','settings'];
const original=setPage;
setPage=page=>{
 const active=page==='ai';
 original(active?'indoor':page);
 ai.hidden=!active;
 tab.classList.toggle('current',active);
 tab.setAttribute('aria-pressed',String(active));
 if(!active){notify();return}
 currentPage='ai';
 hero.hidden=grid.hidden=true;
 pageButtons[0].classList.remove('current');
 pageButtons[0].setAttribute('aria-pressed','false');
 screen.setAttribute('aria-label','青萍空气检测仪 AI 洞察');
 const disabled=!window.snowAISettings.enabled;
 renderReports();
 ai.querySelector('.ai-disabled').hidden=!disabled;
 ai.querySelector('.viewport').hidden=ai.querySelector('.dots').hidden=disabled;
 report(index);
};
tab.onclick=()=>setPage('ai');
const blocked=()=>!!screen.querySelector('#history-page:not([hidden]),#reading-insight:not([hidden]),.snow-reminder:not([hidden])');
function move(axis,step){
 if(blocked())return;

 if(axis==='y'){if(currentPage==='ai'&&window.snowAISettings.enabled)report(index+step);return}
 const next=pages[pages.indexOf(currentPage)+step];
 if(next)setPage(next);
}
let drag,ignoreClick=false;
screen.addEventListener('pointerdown',e=>{
 ignoreClick=false;
 if(!e.isPrimary||e.button!==0||blocked()||e.target.closest('.status')||(currentPage==='settings'&&!e.target.closest('.settings-home-content')))return;
 drag={x:e.clientX,y:e.clientY,id:e.pointerId};
},true);
screen.addEventListener('pointermove',e=>{
 if(!drag||drag.id!==e.pointerId)return;
 const x=e.clientX-drag.x,y=e.clientY-drag.y;
 if(!drag.axis){
  if(Math.max(Math.abs(x),Math.abs(y))<8)return;
  drag.axis=Math.abs(x)>Math.abs(y)?'x':'y';
  if(currentPage==='settings'&&drag.axis==='y'){drag=null;return}
  screen.setPointerCapture(e.pointerId);
  ignoreClick=true;
 }
 if(drag.axis==='y'&&currentPage==='ai'){
  const edge=index===0&&y>0||index===panels.length-1&&y<0;
  track.style.transition='none';
  track.style.transform='translateY('+(-index*track.offsetHeight+y*(edge ? .16 : 1))+'px)';
 }
});
function release(e){
 if(!drag||drag.id!==e.pointerId)return;
 const {x,y,axis}=drag;drag=null;
 swipeStart=null;
 const delta=axis==='x'?e.clientX-x:e.clientY-y;
 if(axis&&e.type==='pointerup'&&Math.abs(delta)>screen.clientWidth*.075)move(axis,-Math.sign(delta));
 else report(index);
}
screen.addEventListener('pointerup',release,true);
screen.addEventListener('pointercancel',release,true);
screen.addEventListener('click',e=>{
 if(ignoreClick&&e.detail){e.preventDefault();e.stopImmediatePropagation();ignoreClick=false}
},true);
let lastWheel=0,total=0;
screen.addEventListener('wheel',e=>{
 if(blocked()||(currentPage==='settings'&&!e.shiftKey&&Math.abs(e.deltaX)<=Math.abs(e.deltaY)))return;
 e.preventDefault();
 const now=performance.now(),x=e.shiftKey?e.deltaY:e.deltaX,y=e.shiftKey?0:e.deltaY;
 const horizontal=Math.abs(x)>Math.abs(y)||currentPage!=='ai';
 if(now-lastWheel>180)total=0;
 lastWheel=now;
 if(total===null)return;
 total+=Math.abs(x)>Math.abs(y)?x:y;
 if(Math.abs(total)>16){move(horizontal?'x':'y',Math.sign(total));total=null}
},{passive:false});
window.addEventListener('keydown',e=>{
 if(blocked())return;

 if(!e.key.startsWith('Arrow'))return;
 e.preventDefault();
 move(/Left|Right/.test(e.key)?'x':'y',/Left|Up/.test(e.key)?-1:1);
});
window.snowAssistant={
 topics,identity,samples,
 select(i){
  if(!Number.isInteger(i)||!topics[i])return;
  setPage('ai');
  report(i);
 },
 notify
};
if(window.snowInitialHash==='#ai')setPage('ai');
else ai.hidden=true;
})();
