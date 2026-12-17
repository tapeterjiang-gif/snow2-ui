(()=>{
const link=document.createElement('link');link.rel='stylesheet';link.href='reading-insight.css?v=6';document.head.append(link);
const root=document.createElement('section');root.id='reading-insight';root.hidden=true;root.tabIndex=-1;root.setAttribute('role','dialog');root.setAttribute('aria-modal','true');root.setAttribute('aria-labelledby','insight-title');document.querySelector('.screen').append(root);
let metric,scope,model,previousFocus;
const fmt=v=>Number(v.toFixed(metric.id==='hcho'?3:metric.id==='temperature'||metric.id==='co'?1:0)).toString();
function scheme(m,s){
 if(m.id==='etvoc')return {g:grading.etvoc,static:true,detail:'VOC 指数反映传感器对多种挥发性有机物的综合响应。可通过历史趋势观察相对变化。该指数不代表某一种气体的浓度。'};
 if(s==='indoor'||m.id==='humidity'){
 const g=grading[m.id];if(m.id==='temperature')return {g,static:true,recommended:'需结合 PMV 综合计算',source:'PMV 七点冷热感',detail:'冷热感还与辐射温度、风速、活动量和衣着有关。当前为演示状态，不能仅用温度判断舒适度。'};
 const maximum={co2:4000,humidity:100,pm25:1000,pm10:1500,hcho:2,noise:100}[m.id];
 const edges=[];for(let grade=0;grade<g.names.length-1;grade++){let a=0,b=maximum;for(let i=0;i<50;i++){const mid=(a+b)/2;if(g.index(mid)<=grade)a=mid;else b=mid}edges.push(Number(((a+b)/2).toPrecision(7)))}
 const end=m.id==='co2'?3000:m.id==='humidity'?100:m.id==='noise'?80:edges.at(-1)*1.3;
 const recommended=m.id==='co2'?'< 1000 ppm':m.id==='humidity'?`${edges[0]}–${edges[1]} %RH`:m.id==='hcho'?`≤ ${edges[2]} mg/m³`:m.id==='noise'?'≤ 35 dB(A) · 住宅场景':`首档 ≤ ${edges[0]} ${m.unit}`;
 const detail={co2:'CO₂ 是通风状况的参考。人员增加或通风不足时读数容易升高，可结合变化趋势安排通风。',humidity:'偏干或偏湿时，可通过加湿、除湿或通风调节。湿度提示不能代替完整的建筑防霉判断。',pm25:'细颗粒物可受室外污染、烹饪和扬尘影响。可结合室外空气状况选择通风或净化。',pm10:'可吸入颗粒物常受扬尘等影响。可减少扬尘，并结合室外空气状况安排通风。',hcho:'当前使用所选参考浓度进行产品六档映射，六档并非标准原有分级；达标评价还需符合标准规定的采样时长。',noise:'瞬时读数用于了解声音变化。正式评价需结合测量时段、持续时间及对应的等效声级。'}[m.id];
 return {g,edges,end,recommended,source:m.id==='co2'?'德国 UBA 2008 CO₂ 指导值':g.standard,detail};
 }
 if(m.id==='aqi')return {g:aqiGrade,edges:aqiGrade.edges,end:500,recommended:'0–50 · 优',source:'HJ 633—2026 · 环境空气质量指数',detail:'AQI 是无量纲的空气质量指数。数值越大，空气污染程度越高。当前数值和预报来自演示数据。'};
 if(m.id==='uv')return {g:{names:['低','中等','高','很高','极高'],colors:['#16A34A','#CA8A04','#EA580C','#DC2626','#7E22CE'],index:v=>band(v,[2,5,7,10])},edges:[2,5,7,10],end:13,recommended:'0–2 · 低',source:'紫外线指数分级',detail:'紫外线较强时可采取遮阳等防护。此处为北京演示预报，应以实际天气服务数据为准。'};
 return {g:{names:[m.rating],colors:[m.color],index:()=>0},static:true,recommended:'以天气服务发布的分级为准',source:'室外天气服务 · 演示数据',detail:m.id==='temperature'?'室外温度帮助了解冷热变化，体感还受风、湿度和日照影响。此处为演示天气状态。':'室外污染物的评级需结合数据源采用的标准和统计时段。当前展示天气服务的演示等级，不套用室内评级标准。'};
}
function verdict(v){const idx=model.g.index(v);if(metric.id==='co2')return ['当前通风状况良好','建议增加通风','建议加强通风'][idx];if(metric.id==='humidity')return ['空气偏干，可适当加湿','当前湿度处于建议区间','空气偏湿，可适当除湿'][idx];if(metric.id==='hcho')return v<=model.edges[2]?'当前值未超过所选参考浓度':'当前值高于所选参考浓度';if(metric.id==='temperature')return scope==='indoor'?'冷热感需综合环境条件判断':'结合天气变化安排出行';if(metric.id==='noise')return ['当前环境较安静','当前环境有些嘈杂','可关注持续噪声的影响','建议减少持续噪声暴露'][idx];return `当前评级为「${model.g.names[idx]}」`}
function position(v){const stops=[0,...model.edges,model.end];const i=Math.min(model.g.names.length-1,Math.max(0,stops.findIndex((end,i)=>i>0&&v<=end)-1));if(v>=model.end)return 100;return (i+(v-stops[i])/(stops[i+1]-stops[i]))/model.g.names.length*100}
function valueAt(fraction){const stops=[0,...model.edges,model.end],scaled=Math.max(0,Math.min(.999999,fraction))*model.g.names.length,i=Math.floor(scaled);return stops[i]+(stops[i+1]-stops[i])*(scaled-i)}
function close(){root.hidden=true;previousFocus?.focus({preventScroll:true})}
function update(v){root.classList.toggle('is-exploring',Math.abs(v-Number(metric.value))>1e-7);const idx=model.g.index(v),tone=model.g.colors[idx];root.querySelector('.insight-preview').style.setProperty('--tone',tone);root.querySelector('.insight-preview-value').textContent=`${fmt(v)} ${metric.unit}`;root.querySelector('.insight-preview .insight-grade').textContent=model.g.names[idx];const track=root.querySelector('.insight-track');if(track){track.style.setProperty('--position',`${Math.max(0,Math.min(100,position(v)))}%`);track.style.setProperty('--tone',tone);track.setAttribute('aria-valuenow',fmt(v));track.setAttribute('aria-valuetext',`${fmt(v)} ${metric.unit}，${model.g.names[idx]}`)}}
window.openReadingInsight=(m,s='indoor')=>{
 previousFocus=document.activeElement;metric=m;scope=s;model=scheme(m,s);const value=Number(m.value),idx=model.g.index(value),tone=model.g.colors[idx];root.style.setProperty('--tone',tone);
 const scale=model.static?`<div class="insight-static">${model.g.names.map((name,i)=>`<span class="${i===idx?'active':''}" style="--tone:${model.g.colors[i]}" title="${name}"></span>`).join('')}</div>`:`<div class="insight-track" role="slider" tabindex="0" aria-label="探索${m.name}评级" aria-valuemin="0" aria-valuemax="${model.end}"><div class="insight-bands">${[0,...model.edges].map((start,i)=>`<span class="insight-band" style="width:${100/model.g.names.length}%;background:${model.g.colors[i]}"></span>`).join('')}</div><span class="insight-thumb"></span>${[0,...model.edges].map(v=>`<span class="insight-tick" style="left:${position(v)}%">${fmt(v)}</span>`).join('')}</div>`;
 root.innerHTML=`<div class="insight-sheet"><div class="insight-grabber" aria-hidden="true"></div><header class="insight-header"><div class="insight-title" id="insight-title">${m.name}<small>${s==='indoor'?'室内':'室外'} · 读数解读</small></div></header><div class="insight-scroll" tabindex="0" role="region" aria-label="读数解读内容，可上下滚动"><div class="insight-reading"><div class="insight-number"><strong>${m.value}</strong><span>${m.unit}</span></div><span class="insight-grade">${model.g.names[idx]}</span></div><div class="insight-recommend"><span>${['pm25','pm10'].includes(m.id)&&s==='indoor'?'分级参考':'建议区间'}</span><b>${model.recommended}</b></div><div class="insight-scale"><div class="insight-scale-heading"><span>评级状态</span><small>${model.static?'当前等级':'拖动查看 · 松手复位'}</small></div>${scale}<div class="insight-preview"><span class="insight-preview-value"></span><span class="insight-grade"></span></div></div><div class="insight-explanation"><h3>解读</h3><b>${verdict(value)}</b><p>${model.detail}</p></div><div class="insight-source" role="list" aria-label="参考依据"><div class="insight-source-row" role="listitem"><span>参考依据</span><b>${model.source}</b></div></div></div></div>`;
 if(m.id==='etvoc'){
  root.querySelectorAll('.insight-grade,.insight-recommend,.insight-scale,.insight-source').forEach(el=>el.remove());
  root.querySelector('.insight-explanation b').textContent='当前指数暂不分级';
 }else update(value);
 root.hidden=false;root.focus({preventScroll:true});
};
root.addEventListener('click',e=>{e.stopPropagation();});
// A downward drag dismisses only from the header or the top of the scroll content.
let pull=null;
function startPull(e,point){
 if(e.target.closest('.insight-track')||!e.target.closest('.insight-sheet'))return;
 const scroll=root.querySelector('.insight-scroll');
 if(e.target.closest('.insight-scroll')&&scroll.scrollTop>0)return;
 pull={x:point.clientX,y:point.clientY,distance:0,active:false};
}
function movePull(e,point){
 if(!pull)return;
 const dx=point.clientX-pull.x,dy=point.clientY-pull.y;
 if(!pull.active&&(dy<0||Math.abs(dx)>Math.abs(dy)+8)){pull=null;return}
 if(dy>8&&dy>Math.abs(dx)*1.2)pull.active=true;
 if(!pull.active)return;
 if(e.cancelable)e.preventDefault();
 pull.distance=Math.max(0,dy);
 const sheet=root.querySelector('.insight-sheet');sheet.classList.add('is-pulling');sheet.style.transform=`translateY(${pull.distance*.8}px)`;
}
function endPull(cancelled=false){
 if(!pull)return;
 const dismiss=!cancelled&&pull.active&&pull.distance>root.clientWidth*.12;
 const sheet=root.querySelector('.insight-sheet');sheet.classList.remove('is-pulling');sheet.style.transform='';pull=null;
 if(dismiss)close();
}
root.addEventListener('touchstart',e=>{if(e.touches.length===1)startPull(e,e.touches[0]);else endPull(true)},{passive:true});
root.addEventListener('touchmove',e=>{if(e.touches.length===1)movePull(e,e.touches[0])},{passive:false});
root.addEventListener('touchend',()=>endPull());root.addEventListener('touchcancel',()=>endPull(true));
root.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&e.button===0){startPull(e,e);if(pull)root.setPointerCapture(e.pointerId)}});
root.addEventListener('pointermove',e=>{if(e.pointerType==='mouse')movePull(e,e)});
root.addEventListener('pointerup',e=>{if(e.pointerType==='mouse')endPull()});
root.addEventListener('pointercancel',e=>{if(e.pointerType==='mouse')endPull(true)});
function pointerValue(e,track){const r=track.getBoundingClientRect();update(Math.max(0,Math.min(model.end,valueAt((e.clientX-r.left)/r.width))))}
root.addEventListener('pointerdown',e=>{e.stopPropagation();const t=e.target.closest('.insight-track');if(t){t.setPointerCapture(e.pointerId);pointerValue(e,t)}});root.addEventListener('pointermove',e=>{const t=e.target.closest('.insight-track');if(t?.hasPointerCapture(e.pointerId))pointerValue(e,t)});root.addEventListener('pointerup',e=>{e.stopPropagation();update(Number(metric.value))});root.addEventListener('pointercancel',()=>update(Number(metric.value)));
root.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();close()}const t=e.target.closest('.insight-track');if(t&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();const step=metric.id==='hcho'?.001:metric.id==='temperature'?.1:1;update(Math.max(0,Math.min(model.end,Number(t.getAttribute('aria-valuenow'))+(e.key==='ArrowRight'?step:-step))))}});root.addEventListener('keyup',e=>{if(e.target.closest('.insight-track')&&['ArrowLeft','ArrowRight'].includes(e.key))update(Number(metric.value))});
function bind(){[[hero,'.hero-value','indoor'],[outdoor,'.combined-current','outdoor']].forEach(([container,selector,s])=>{const target=container.querySelector(selector);if(!target)return;target.tabIndex=0;target.setAttribute('role','button');target.setAttribute('aria-label',`查看${(s==='indoor'?primary:outdoorPrimary).name}读数解读`);target.onclick=()=>openReadingInsight(s==='indoor'?primary:outdoorPrimary,s);target.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();target.click()}}})}
new MutationObserver(bind).observe(hero,{childList:true});new MutationObserver(bind).observe(outdoor,{childList:true});bind();
const requested=new URLSearchParams(location.search).get('insight');if(requested){const m=metrics.find(m=>m.id===requested);if(m)openReadingInsight(m)}
const oldSetPage=setPage;setPage=function(page){close();oldSetPage(page)};
})();
