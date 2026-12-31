(()=>{
const sheet=document.createElement('link');sheet.rel='stylesheet';sheet.href='history.css?v=axes20';document.head.append(sheet);
const root=document.createElement('section');root.id='history-page';root.hidden=true;root.setAttribute('aria-label','趋势数据');document.querySelector('.screen').append(root);
let scope='indoor',metric,period=24,series=[],selected=-1,previousFocus;
const list=()=>scope==='indoor'?indoorMetrics:outdoorMetrics.filter(hasOutdoorForecast);
const isForecast=()=>scope==='outdoor';
const format=v=>Number(v.toFixed(metric.id==='hcho'?3:['temperature','co'].includes(metric.id)?1:0)).toString();
function color(v){if(metric.id==='aqi')return aqiGrade.colors[aqiGrade.index(Math.round(v))]??'#64748B';if(scope==='indoor'){const g=grading[metric.id];return g.colors[g.index(metric.id==='etvoc'?Math.round(v):v)]??'#64748B'}return trendStatusColor(metric,v)}
function sampleValue(n){
 if(metric.id==='temperature')return n;
 return Math.max(0,metric.id==='humidity'?Math.min(n,100):n);
}
function build(){
 const report=period===24&&window.snowAssistant;
 const readings=report&&!isForecast()?report.samples(metric):[];
 const base=Number(metric.value),end=new Date();
 if(report)end.setHours(10,30,0,0);
 else end.setMinutes(0,0,0);
 if(period!==24)end.setHours(0);series=Array.from({length:period},(_,i)=>{const amplitude=metric.id==='hcho'?.009:metric.id==='noise'?9:metric.id==='temperature'?3:metric.id==='humidity'?9:Math.max(base*.35,.2);const seed=metric.id.split('').reduce((s,c)=>s+c.charCodeAt(0),0);const sample=readings[i-(period-readings.length)];
 const value=sample??(metric.id==='aqi'?(period===24?metric.trend[i]:[48,57,72,86,63,45,39][i]):sampleValue(base+amplitude*(Math.sin(i*.63+seed)*.52+Math.cos(i*.29+seed)*.36)));const date=new Date(end);if(period===24)date.setHours(end.getHours()+(isForecast()?i+1:-(period-1-i)));else date.setDate(end.getDate()+(isForecast()?i:-(period-1-i)));const spread=amplitude*(.55+.35*(1+Math.sin(i*.77+seed))/2);return {value,date,low:sampleValue(value-spread),high:sampleValue(value+spread*(.85+.3*(1+Math.cos(i*.91))/2))}});selected=-1}
const dateLabel=d=>`${d.getMonth()+1}/${d.getDate()}`;
const hourLabel=d=>String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0');
function rangeLabel(){
 const first=series[0].date,last=series.at(-1).date;
 if(period!==24)return dateLabel(first)+' – '+dateLabel(last);
 const today=new Date();
 const day=d=>Date.UTC(d.getFullYear(),d.getMonth(),d.getDate());
 const relative=d=>['昨日','今日','明日'][1+(day(d)-day(today))/86400000]||dateLabel(d);
 const start=relative(first),end=relative(last);
 return start+' '+hourLabel(first)+' – '+(start===end?'':end+' ')+hourLabel(last);
}
function smoothPath(points){const slopes=points.slice(1).map((p,i)=>(p[1]-points[i][1])/(p[0]-points[i][0]));const tangent=points.map((_,i)=>{if(!i)return slopes[0];if(i===points.length-1)return slopes.at(-1);const a=slopes[i-1],b=slopes[i];return a*b<=0?0:2*a*b/(a+b)});return points.map((p,i)=>{if(!i)return `M${p[0]} ${p[1]}`;const prev=points[i-1],dx=(p[0]-prev[0])/3;return `C${prev[0]+dx} ${prev[1]+tangent[i-1]*dx} ${p[0]-dx} ${p[1]-tangent[i]*dx} ${p[0]} ${p[1]}`}).join(' ')}
function rangeStops(low,high){
 const stops=[{offset:0,color:color(high)}];let previous=high,previousColor=color(high);
 for(let i=1;i<=256;i++){const value=high-(high-low)*i/256,nextColor=color(value);if(nextColor!==previousColor){let a=value,b=previous;for(let j=0;j<24;j++){const mid=(a+b)/2;if(color(mid)===previousColor)b=mid;else a=mid}const offset=high===low?0:(high-(a+b)/2)/(high-low);stops.push({offset,color:previousColor},{offset,color:nextColor});previousColor=nextColor}previous=value}
 stops.push({offset:1,color:color(low)});return stops.map(s=>`<stop offset="${s.offset}" stop-color="${s.color}"/>`).join('')
}
function dailyCurve(y,width){
 // Span shows the daily extrema. For PM and HCHO the hue represents the period mean.
 if(!isForecast()&&(isPM(metric)||metric.id==='hcho')){
   return `<g class="hist-reference-ranges">${series.map((d,i)=>{
     const x=(i+.5)*width;
     return `<g class="hist-day-range" data-index="${i}"><path class="hist-range-stem" style="stroke:${color(d.value)}" d="M${x} ${y(d.high)}V${y(d.low)}"/><path class="hist-selection-line" d="M${x} 0V220"/></g>`;
   }).join('')}</g>`;
 }
 return `<defs>${series.map((d,i)=>`<linearGradient id="hist-range-${i}" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="${y(d.high)}" y2="${y(d.low)}">${rangeStops(d.low,d.high)}</linearGradient>`).join('')}</defs><g class="hist-reference-ranges">${series.map((d,i)=>`<g class="hist-day-range" data-index="${i}"><path class="hist-range-stem" style="stroke:url(#hist-range-${i})" d="M${(i+.5)*width} ${y(d.high)}V${y(d.low)}"/><path class="hist-selection-line" d="M${(i+.5)*width} 0V220"/></g>`).join('')}</g>`}
function weatherIntervals(width,y){
 if(scope!=='outdoor'||!['temperature','humidity'].includes(metric.id))return '';
 const types=period===24?['clear','clear','cloud','rain']:['clear','cloud','cloud','rain','clear'];
 const count=types.length,groups=[];
 series.forEach((d,i)=>{const weather=types[Math.min(count-1,Math.floor(i*count/period))];const previous=groups.at(-1);if(previous&&previous.weather===weather)previous.end=i;else groups.push({weather,start:i,end:i})});
 const icons={clear:'<circle cx="12" cy="12" r="4"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4.2 4.2l2.1 2.1m11.4 11.4 2.1 2.1M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/>',cloud:'<path d="M6 18h12a4 4 0 0 0 0-8h-1a6 6 0 0 0-11.4-1A4.6 4.6 0 0 0 6 18Z"/>',rain:'<path d="M6 14h12a4 4 0 0 0 0-8h-1A5.5 5.5 0 0 0 6 6a4 4 0 0 0 0 8Zm1 4-1 3m6-3-1 3m6-3-1 3"/>'};
 const names={clear:'晴',cloud:'多云',rain:'雨'};
 return `<g class="hist-weather-strip">${groups.map(g=>{const anchor=g.start===0?0:Math.floor((g.start+g.end)/2),x=(anchor+.5)*width,barTop=period!==24?series[anchor].high:series[anchor].value;return `<g role="img" aria-label="${dateLabel(series[g.start].date)}至${dateLabel(series[g.end].date)} ${names[g.weather]}，示例天气"><title>${names[g.weather]} · 示例天气</title><svg class="hist-weather-icon" preserveAspectRatio="none" data-center="${x}" data-top="${y(barTop)}" x="${x-13}" y="-33" width="26" height="26" viewBox="0 0 24 24"><image href="assets/weather/fill/${{clear:'clear-day',cloud:'partly-cloudy-day',rain:'rain'}[g.weather]}.svg" x="-4" y="-4" width="32" height="32"/></svg></g>`}).join('')}</g>`
}
function summaryHTML(average){
 const d=selected>=0?series[selected]:null;
 const low=d?d.low:Math.min(...series.map(item=>period!==24?item.low:item.value));
 const high=d?d.high:Math.max(...series.map(item=>period!==24?item.high:item.value));
 return [['平均',average],['最大',high],['最小',low]].map(([label,value])=>
   `<div class="hist-stat"><label>${label}</label><strong>${format(value)}</strong>${metric.unit?`<span>${metric.unit}</span>`:''}</div>`
 ).join('')
}
function fitChartLabelsAndIcons(){
 const chart=root.querySelector('.hist-chart>svg');if(!chart||root.hidden)return;
 const rect=chart.getBoundingClientRect(),size=document.querySelector('.shell').getBoundingClientRect().width*.036;
 if(!rect.width||!rect.height)return;
 const labelX=(root.querySelector('.hist-y').getBoundingClientRect().left-rect.left)/(rect.width/600);
 const sx=rect.width/600,sy=rect.height/220,fontSize=parseFloat(getComputedStyle(root.querySelector('.hist-x')).fontSize);
 // Reserve space for the scale endpoints. Only move labels, never the data lines.
 const spacing=fontSize*1.25/sy;
 const mean=chart.querySelector(':scope > text');
 const [max,min]=chart.querySelectorAll('.hist-extreme-reference text');
 const clamp=(label,low,high)=>Math.min(high,Math.max(low,Number(label.getAttribute('y'))));
 const center=clamp(mean,2*spacing,220-2*spacing);
 function place(label,y){
  const anchor=Number(label.getAttribute('y'));
  label.setAttribute('x',labelX);
  label.style.fontSize=`${fontSize/sy}px`;
  label.style.fontFamily=getComputedStyle(root.querySelector('.hist-x')).fontFamily;
  label.style.fontWeight='400';
  label.setAttribute('transform',`translate(${labelX} ${y}) scale(${sy/sx} 1) translate(${-labelX} ${-anchor})`);
 }
 place(mean,center);
 place(max,clamp(max,spacing,center-spacing));
 place(min,clamp(min,center+spacing,220-spacing));

 const width=size/(rect.width/600),height=size/(rect.height/220),gap=(period===7?14:8)/(rect.height/220);
 chart.querySelectorAll('.hist-weather-icon').forEach(icon=>{icon.setAttribute('width',width);icon.setAttribute('height',height);icon.setAttribute('x',Number(icon.dataset.center)-width/2);icon.setAttribute('y',Number(icon.dataset.top)-height-gap)})
}
new ResizeObserver(()=>requestAnimationFrame(fitChartLabelsAndIcons)).observe(root);
function render(){const values=series.map(d=>d.value),mean=values.reduce((a,b)=>a+b,0)/values.length,min=Math.min(...series.map(d=>period!==24?d.low:d.value)),max=Math.max(...series.map(d=>period!==24?d.high:d.value));const rough=max*1.15||1,step=Math.pow(10,Math.floor(Math.log10(rough)))/2;
let low=0,high=Math.ceil(rough/step)*step;
if(period===24&&metric.id==='temperature'&&min<=0){
 const margin=Math.max(1,(max-min)*.15);
 low=Math.floor(min-margin);high=Math.ceil(max+margin);
}
if(period!==24){const span=Math.max(max-min,Math.abs(mean)*.05,.001),raw=span/5,magnitude=Math.pow(10,Math.floor(Math.log10(raw))),ratio=raw/magnitude,nice=(ratio<=1?1:ratio<=2?2:ratio<=5?5:10)*magnitude;low=Math.floor((min-span*.1)/nice)*nice;if(metric.id!=='temperature')low=Math.max(0,low);high=Math.ceil((max+span*(isForecast()?.22:.1))/nice)*nice}
const y=v=>220-(v-low)/(high-low)*220;const width=600/period;root.innerHTML=`<div class="hist-header"><button type="button" class="hist-back settings-back" aria-label="返回"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="m15 5-7 7 7 7"/></svg></button><div class="hist-heading">${scope==='indoor'?'室内环境':'室外环境'}·${metric.name}</div><div class="hist-date-range">${rangeLabel()}</div></div><div class="hist-tabs" aria-label="${isForecast()?'预报时间范围':'历史时间范围'}"><button data-period="24" aria-pressed="${period===24}">${isForecast()?'未来 24 小时':'过去 24 小时'}</button><button data-period="${isForecast()?7:30}" aria-pressed="${period!==24}">${isForecast()?'未来 7 天':'过去 30 天'}</button></div><div class="hist-summary" aria-live="polite" data-metric="${metric.id}">${summaryHTML(mean)}</div><div class="hist-chart ${period!==24?'hist-reference':''} ${isForecast()&&period===7?'hist-seven-day':''}" tabindex="0" role="group" aria-label="${metric.name}${isForecast()?'预报':'历史'}趋势图，可点击或左右方向键查看读数"><svg viewBox="0 0 600 220" preserveAspectRatio="none">${weatherIntervals(width,y)}<g fill="none" stroke="#373740" stroke-width=".7" stroke-dasharray="3 5"><path d="M0 0H600M0 110H600M0 220H600"/><path class="hist-y-axis-line" d="M0 220H600V0M600 0h6M600 220h6"/><path class="hist-x-ticks" d="${Array.from({length:6},(_,i)=>Math.round(i*(period-1)/5)).map(i=>`M${(i+.5)*width} 220v6`).join('')}"/></g><g class="hist-bars">${series.map((d,i)=>period!==24?``:`<rect data-index="${i}" x="${i*width+width*.22}" y="${y(d.value)}" width="${width*.56}" height="${220-y(d.value)}" rx="2.5" fill="${color(d.value)}"/>`).join('')}</g>${period!==24?dailyCurve(y,width):''}${period===24?`<path d="M0 ${y(mean)}H600" fill="none" stroke="${color(mean)}" stroke-opacity=".85" stroke-width="1.2" stroke-dasharray="4 5"/><text x="612" y="${y(mean)}" dy=".35em" fill="${color(mean)}" font-family="Roboto Condensed,Arial" font-size="13">${format(mean)}</text>`:`<path d="M0 ${y(mean)}H600" fill="none" stroke="${color(mean)}" stroke-width="2.2" vector-effect="non-scaling-stroke"/><text x="612" y="${y(mean)}" dy=".35em" fill="${color(mean)}" font-family="Roboto Condensed,Arial" font-size="13">${format(mean)}</text>`}${[{value:max,label:'最高'},{value:min,label:'最低'}].map(item=>`<g class="hist-extreme-reference" aria-label="${item.label} ${format(item.value)}${metric.unit}"><path d="M0 ${y(item.value)}H600" fill="none" stroke="#777783" stroke-opacity=".45" stroke-width=".7" stroke-dasharray="3 5" vector-effect="non-scaling-stroke"/><path class="hist-y-reference-tick" d="M600 ${y(item.value)}h6" fill="none" stroke="#9999a5" stroke-width=".9" vector-effect="non-scaling-stroke"/><text x="612" y="${y(item.value)}" dy=".35em" fill="#a1a1ad" font-family="Roboto Condensed,Arial" font-size="13">${format(item.value)}</text></g>`).join('')}<path class="hist-y-reference-tick" d="M600 ${y(mean)}h6" fill="none" stroke="${color(mean)}" stroke-width="1.2" vector-effect="non-scaling-stroke"/></svg><div class="hist-y"><span>${format(high)}</span><span>${format((high+low)/2)}</span><span>${format(low)}</span></div><div class="hist-x">${Array.from({length:6},(_,i)=>Math.round(i*(period-1)/5)).map(i=>`<span style="--tick:${100*(i+.5)/period}%">${period===24?hourLabel(series[i].date):dateLabel(series[i].date)}</span>`).join('')}</div></div>`;requestAnimationFrame(fitChartLabelsAndIcons)}
function pick(index){selected=Math.max(0,Math.min(period-1,index));root.querySelectorAll('.hist-bars rect').forEach((r,i)=>r.classList.toggle('selected',i===selected));root.querySelectorAll('.hist-day-range,.hist-mean-node').forEach(e=>e.classList.toggle('selected',Number(e.dataset.index)===selected));root.querySelector('.hist-summary').innerHTML=summaryHTML(series[selected].value);const date=series[selected].date;root.querySelector('.hist-date-range').textContent=dateLabel(date)+(period===24?' '+hourLabel(date):'')}
function close(){root.hidden=true;previousFocus?.focus({preventScroll:true})}
const previousSetPage=setPage;setPage=function(page){root.hidden=true;previousSetPage(page)};
window.openMetricHistory=(m,s='indoor')=>{if(s==='outdoor'&&!hasOutdoorForecast(m))return;previousFocus=document.activeElement;scope=s;metric=m;period=24;build();render();root.hidden=false;root.querySelector('.hist-back').focus({preventScroll:true})};
root.addEventListener('click',e=>{e.stopPropagation();const b=e.target.closest('button');if(b?.classList.contains('hist-back'))close();else if(b?.dataset.period){period=Number(b.dataset.period);build();render()}else if(b?.dataset.step){const items=list();metric=items[(items.findIndex(m=>m.id===metric.id)+Number(b.dataset.step)+items.length)%items.length];build();render()}});
root.addEventListener('pointerdown',e=>{e.stopPropagation();const chart=e.target.closest('.hist-chart');if(!chart)return;chart.setPointerCapture(e.pointerId);selectAt(e,chart)});
function selectAt(e,chart){const svg=chart.querySelector('svg').getBoundingClientRect();pick(Math.floor((e.clientX-svg.left)/svg.width*period))}
root.addEventListener('pointermove',e=>{const chart=e.target.closest('.hist-chart');if(chart&&chart.hasPointerCapture(e.pointerId))selectAt(e,chart)});root.addEventListener('pointerup',e=>e.stopPropagation());
root.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();close()}if(e.target.closest('.hist-chart')&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();pick((selected<0?0:selected)+(e.key==='ArrowRight'?1:-1))}});
outdoor.addEventListener('click',e=>{if(e.target.closest('.weather-trend-panel'))openMetricHistory(outdoorPrimary,'outdoor')});
outdoor.addEventListener('keydown',e=>{if(e.target.closest('.weather-trend-panel')&&['Enter',' '].includes(e.key)){e.preventDefault();openMetricHistory(outdoorPrimary,'outdoor')}});
const enhance=()=>{const p=outdoor.querySelector('.weather-trend-panel');if(p){p.tabIndex=0;p.setAttribute('role','button');p.setAttribute('aria-label',`查看${outdoorPrimary.name}预报数据`)}};new MutationObserver(enhance).observe(outdoor,{childList:true});enhance();
})();
