(()=>{
const english=new URLSearchParams(location.search).get('lang')==='en';
const metricNames={etvoc:'VOC Index',temperature:'Temperature',humidity:'Humidity',co2:'CO₂',pm25:'PM2.5',pm10:'PM10',hcho:'HCHO',noise:'Noise',o3:'O₃',no2:'NO₂',so2:'SO₂',co:'CO',uv:'UV Index'};
const gradeNames={...{"酷寒": "Extremely cold", "严寒": "Severely cold", "寒冷": "Very cold", "轻寒": "Cold", "偏冷": "Chilly", "凉爽": "Cool", "温和": "Mild", "温暖": "Warm", "偏热": "Quite warm", "炎热": "Hot", "酷热": "Very hot", "极热": "Extremely hot", "干燥": "Dry", "适中": "Moderate", "潮湿": "Humid"},'未知':'Unknown','正常':'Normal','偏高':'Elevated','高':'High','很高':'Very high','略湿':'Slightly humid','中':'Moderate','好':'Good','尚可':'Fair','中等':'Moderate','差':'Poor','很差':'Very poor','极差':'Severe','冷':'Cold','凉':'Cool','稍凉':'Slightly cool','中性':'Neutral','稍暖':'Slightly warm','暖':'Warm','热':'Hot','偏干':'Dry','适宜':'Optimal','偏湿':'Humid','安静':'Quiet','偏吵':'Slightly noisy','嘈杂':'Noisy','很吵':'Loud','优':'Good','低':'Low','舒适':'Comfortable','较安静':'Quiet'};
const gradeLabel=m=>english?(gradeNames[m.rating]||m.rating):m.rating;

const css=document.createElement('link');css.rel='stylesheet';css.href='screensaver.css?v=132';document.head.append(css);
const saver=document.createElement('section');saver.id='environment-saver';saver.hidden=true;saver.tabIndex=0;saver.setAttribute('role','button');saver.setAttribute('aria-label','环境星系动态屏保，内圈室内参数，外圈外室外参数，轻触返回');document.querySelector('.screen').append(saver);
if(english){saver.lang='en';saver.classList.add('saver-english');saver.setAttribute('aria-label','Environment screensaver. Indoor readings inside, outdoor readings outside. Tap to return.')}
let previousFocus;
let orbitFrame=0;
let demoIndoor=[],demoOutdoor=[];
let outdoorUpdatedAt=Date.now();
function updateOutdoorTimestamp(){outdoorUpdatedAt=Date.now();renderOutdoorAge()}
function renderOutdoorAge(){const el=saver.querySelector('.orbit-source');if(!el)return;const seconds=Math.max(0,Math.floor((Date.now()-outdoorUpdatedAt)/1000));el.textContent=english?`Outdoor data updated ${seconds<60?seconds+'s':Math.floor(seconds/60)+' min'} ago`:`室外环境数据更新于 ${seconds<60?seconds+' 秒':Math.floor(seconds/60)+' 分钟'}前`}

function seedReadings(items){return items.map(m=>({...m,base:Number(m.value),nextUpdate:0}))}
function updateDemoReadings(nodes,elapsed){
 const refreshOutdoor=Date.now()-outdoorUpdatedAt>=10*60*1000;
 nodes.forEach(node=>{
  const inner=node.classList.contains('orbit-inner');
  const m=(inner?demoIndoor:demoOutdoor)[Number(node.dataset.orbitIndex)];
  if(!inner&&!refreshOutdoor)return;
  const config={co2:[2,3,18,0],noise:[1.2,2,5,0],temperature:[18,.1,.3,1],humidity:[14,1,1,0],hcho:[12,.001,.003,3],co:[20,.1,.1,1],uv:[60,0,0,0]}[m.id]||[16,1,2,0];
  const [period,step,range,digits]=config;
  if(inner){
   if(!m.nextUpdate){m.nextUpdate=elapsed+period;return}
   if(elapsed<m.nextUpdate)return;
   m.nextUpdate=elapsed+period*(.85+Math.random()*.3);
  }
  if(!step)return;
  const direction=Math.random()<.5?-1:1;
  const candidate=Math.max(m.base-range,Math.min(m.base+range,Number(m.value)+direction*step));
  const next=m.id==='temperature'?candidate:Math.max(0,m.id==='humidity'?Math.min(100,candidate):candidate);
  m.value=next.toFixed(digits);
  applyGrade(m,(inner?grading:outdoorGrades)[m.id]);
  node.querySelector('strong').textContent=m.value;
  node.querySelector('.orbit-grade').textContent=gradeLabel(m);
  node.style.setProperty('--tone',m.color);
 });
 if(refreshOutdoor)updateOutdoorTimestamp();
}
const reduceMotion=matchMedia("(prefers-reduced-motion: reduce)");
// Local device time drives a continuous daily palette; no abrupt theme changes.
const daylightStops=[
 [0,[2,5,9],[6,16,29],[27,58,86],.10],
 [5,[3,7,13],[13,25,43],[72,81,99],.13],
 [6.5,[5,10,18],[20,34,52],[161,111,65],.21],
 [8,[4,11,18],[12,36,49],[58,125,143],.18],
 [12,[4,12,19],[12,39,51],[69,141,155],.20],
 [17,[6,10,20],[27,31,54],[108,82,125],.19],
 [18.5,[8,8,19],[36,25,49],[153,75,100],.21],
 [20,[3,6,12],[11,20,36],[45,69,105],.12],
 [24,[2,5,9],[6,16,29],[27,58,86],.10]
];
function updateDaylight(date=new Date()){
 const hour=date.getHours()+date.getMinutes()/60+date.getSeconds()/3600;
 const end=daylightStops.findIndex(stop=>stop[0]>hour);
 const a=daylightStops[Math.max(0,end-1)],b=daylightStops[end];
 const raw=(hour-a[0])/(b[0]-a[0]),t=raw*raw*(3-2*raw);
 const mix=(x,y)=>x+(y-x)*t;
 const rgb=i=>a[i].map((v,j)=>Math.round(mix(v,b[i][j]))).join(' ');
 saver.style.setProperty('--day-base',rgb(1));
 saver.style.setProperty('--day-core',rgb(2));
 saver.style.setProperty('--day-light',rgb(3));
 saver.style.setProperty('--day-strength',mix(a[4],b[4]).toFixed(3));
 const progress=Math.max(0,Math.min(1,(hour-5)/15));
 saver.style.setProperty('--day-x',`${18+progress*64}%`);
 saver.style.setProperty('--day-y',`${48-Math.sin(progress*Math.PI)*25}%`);
}
function animateReadings(){
 const nodes=[...saver.querySelectorAll(".orbit-metric")];
 const started=performance.now();
 let lastDaylightUpdate=-60;
 let lastAgeUpdate=-1;
 const planets=[...saver.querySelectorAll("[data-planet]")];
 const encounter=saver.querySelector('.orbit-encounter');
 const matchedPairs=demoIndoor.map((m,i)=>({id:m.id,inside:i,outside:demoOutdoor.findIndex(o=>o.id===m.id),active:false,started:-10})).filter(p=>p.outside>=0);
 const matchLayer=saver.querySelector('.orbit-matches');
 matchedPairs.forEach(pair=>{const g=document.createElementNS('http://www.w3.org/2000/svg','g');g.setAttribute('class','orbit-match');g.dataset.metric=pair.id;g.innerHTML='<path class="match-glow" fill="none" stroke="currentColor" stroke-width="4" filter="url(#orbitGlow)" opacity=".25"/><path class="match-line" fill="none" stroke="currentColor" stroke-width=".8"/><circle class="match-signal" r="2" fill="currentColor"/>';g.style.opacity='0';matchLayer.append(g);pair.element=g});
 let wasAligned=false,encounterStarted=-10,encounterAngle=0;
 const outerScales=[...saver.querySelectorAll(".orbit-outer-scale")];
 const tidalRings=[...saver.querySelectorAll('[data-tide-radius]')];
 const innerDecoration=saver.querySelector('.orbit-rotor-slow');
 const ratingArcs=[...innerDecoration.querySelectorAll('path')];
 function frame(now){
  const elapsed=(now-started)/1000;
  const alignment=Math.cos((180-elapsed*360/11-elapsed*360/32)*Math.PI/180);
  const amplitude=3+7*Math.pow(Math.max(0,alignment),8);
  const tide=reduceMotion.matches?0:Math.sin(elapsed*Math.PI*2/18)*amplitude;
  const innerTide=tide,outerTide=-tide;
  saver.style.setProperty('--inner-tide',innerTide.toFixed(3));
  saver.style.setProperty('--outer-tide',outerTide.toFixed(3));
  tidalRings.forEach(ring=>{ring.setAttribute('r',Number(ring.dataset.tideRadius)+(ring.dataset.tide==='inner'?innerTide:outerTide))});
  innerDecoration.style.scale=String(1+innerTide/208);
  const arcRotation=reduceMotion.matches?0:-elapsed*360/52;
  innerDecoration.style.transform=`rotate(${arcRotation}deg)`;
  const indoorRotation=reduceMotion.matches?0:elapsed*360/120;
  ratingArcs.forEach((arc,i)=>{
   const midpoint=i*120+21+arcRotation;
   const relative=((midpoint-indoorRotation+90)%360+360)%360;
   const index=Math.round(relative/(360/demoIndoor.length))%demoIndoor.length;
   arc.style.stroke=demoIndoor[index].color;
   arc.dataset.activeMetric=demoIndoor[index].id;
  });
  if(elapsed-lastDaylightUpdate>=30){updateDaylight();lastDaylightUpdate=elapsed}
  updateDemoReadings(nodes,elapsed);
  if(Math.floor(elapsed)!==lastAgeUpdate){renderOutdoorAge();lastAgeUpdate=Math.floor(elapsed)}
  outerScales.forEach(scale=>{scale.style.transform=`rotate(${reduceMotion.matches?0:elapsed*360/-360}deg) scale(${1+outerTide/233})`});
  nodes.forEach(node=>{const inner=node.classList.contains("orbit-inner"),i=Number(node.dataset.orbitIndex);const angle=-90+i*360/(inner?demoIndoor.length:demoOutdoor.length)+(reduceMotion.matches?0:elapsed*360/(inner?120:-360));const [x,y]=point(inner?139+innerTide:294+outerTide,angle);node.style.left=`${x/7.2}%`;node.style.top=`${y/7.2}%`;
   const planetAngle=(inner?180:0)+(reduceMotion.matches?0:elapsed*360/(inner?-11:32));
   const distance=Math.abs(((angle-planetAngle+540)%360+360)%360-180);
   const proximity=reduceMotion.matches?0:Math.pow(Math.max(0,1-distance/26),2);
   node.style.setProperty('--proximity',proximity.toFixed(3))});
  planets.forEach(planet=>{
   const inner=planet.dataset.planet==='indoor',items=inner?demoIndoor:demoOutdoor;
   const t=reduceMotion.matches?0:elapsed;
   const angle=(inner?180:0)+t*360/(inner?-11:32);
   const readingRotation=t*360/(inner?120:-360);
   const relative=((angle-readingRotation+90)%360+360)%360;
   const index=Math.round(relative/(360/items.length))%items.length;
   planet.style.transform=`rotate(${angle}deg) scale(${1+(inner?innerTide/195:outerTide/233)})`;
   planet.style.color=items[index].color;
   planet.dataset.activeMetric=items[index].id;
  });
  const innerAngle=180-elapsed*360/11,outerAngle=elapsed*360/32;
  const gap=Math.abs(((innerAngle-outerAngle+540)%360+360)%360-180);
  const aligned=gap<5;
  if(aligned&&!wasAligned&&!reduceMotion.matches){
   encounterStarted=elapsed;encounterAngle=outerAngle;
   const colors=planets.map(planet=>getComputedStyle(planet).color.match(/[\d.]+/g).slice(0,3).map(Number));
   const blended=colors[0].map((v,i)=>Math.round((v+colors[1][i])/2));
   encounter.style.color=`rgb(${blended.join(',')})`;
  }
  wasAligned=aligned;
  const age=elapsed-encounterStarted;
  if(age>=0&&age<1.6&&!reduceMotion.matches){
   const phase=age/1.6,[x,y]=point(214+(innerTide+outerTide)/2,encounterAngle);
   encounter.setAttribute('transform',`translate(${x} ${y})`);
   encounter.style.opacity=String(Math.sin(Math.PI*phase)*.55);
   encounter.querySelector('.encounter-wave').setAttribute('r',String(5+phase*31));
   encounter.querySelector('.encounter-glow').setAttribute('r',String(8+phase*14));
  }else encounter.style.opacity='0';
  nodes.forEach(node=>node.style.setProperty('--match-light','0'));
  matchedPairs.forEach(pair=>{
   const t=reduceMotion.matches?0:elapsed;
   const ai=-90+pair.inside*360/demoIndoor.length+t*360/120;
   const ao=-90+pair.outside*360/demoOutdoor.length-t*360/360;
   const difference=Math.abs(((ai-ao+540)%360+360)%360-180);
   const aligned=difference<3;
   if(aligned&&!pair.active&&!reduceMotion.matches)pair.started=elapsed;
   pair.active=aligned;
   const age=elapsed-pair.started;
   if(age<0||age>4||reduceMotion.matches){pair.element.style.opacity='0';return}
   const phase=age/4,strength=Math.sin(Math.PI*phase);
   const a=point(139+innerTide+35,ai),b=point(294+outerTide-35,ao);
   const line=`M${a}L${b}`;
   pair.element.querySelectorAll('path').forEach(path=>path.setAttribute('d',line));
   const signal=pair.element.querySelector('.match-signal');
   signal.setAttribute('cx',a[0]+(b[0]-a[0])*phase);signal.setAttribute('cy',a[1]+(b[1]-a[1])*phase);
   pair.element.style.color=demoIndoor[pair.inside].color;
   pair.element.style.opacity=String(strength*.65);
   nodes[pair.inside].style.setProperty('--match-light',String(strength));
   nodes[demoIndoor.length+pair.outside].style.setProperty('--match-light',String(strength));
  });
  orbitFrame=requestAnimationFrame(frame);
 }
 orbitFrame=requestAnimationFrame(frame);
}

const point=(r,a)=>[360+r*Math.cos(a*Math.PI/180),360+r*Math.sin(a*Math.PI/180)];
const arc=(r,a,b)=>{const p=point(r,a),q=point(r,b);return `M${p} A${r} ${r} 0 ${b-a>180?1:0} 1 ${q}`};
function metric(m,x,y,i,extra=''){return `<div class="orbit-metric ${extra}" data-orbit-index="${i}" style="left:${x/7.2}%;top:${y/7.2}%;--tone:${m.color};--delay:${-i*1.3}s"><div class="orbit-label">${english?metricNames[m.id]:m.name}</div><div class="orbit-number"><strong>${m.value}</strong><div class="orbit-unit-stack"><div class="orbit-grade">${gradeLabel(m)}</div><span>${m.unit}</span></div></div></div>`}
function planetOrbit(radius,scope){if(scope==='outdoor')return `<g class="orbit-planet" data-planet="outdoor" style="color:#16A34A"><circle cx="${360+radius}" cy="360" r="6" fill="currentColor" opacity=".25" filter="url(#orbitGlow)"/><circle cx="${360+radius}" cy="360" r="2.5" fill="currentColor"/></g>`;return `<g class="orbit-planet" data-planet="${scope}" style="color:#16A34A"><circle cx="360" cy="360" r="${radius}" fill="none" stroke="currentColor" stroke-width=".7" opacity=".22"/>${Array.from({length:24},(_,i)=>`<path d="${arc(radius,scope==='indoor'?i*2.5:-i*2.5-2.5,scope==='indoor'?i*2.5+2.5:-i*2.5)}" fill="none" stroke="currentColor" stroke-width="${i<3?2.5:1.3}" opacity="${.9-i*.036}"/>`).join('')}<circle cx="${360+radius}" cy="360" r="9" fill="currentColor" opacity=".4" filter="url(#orbitGlow)"/><circle cx="${360+radius}" cy="360" r="3.8" fill="currentColor"/><circle cx="${360+radius}" cy="360" r="1.3" fill="#f2ffff" opacity=".85"/></g>`}
const orbitMetrics=outdoorMetrics.filter(m=>m.id!=='aqi');
function scene(){const inner=indoorMetrics;return `<div class="orbit-aura"></div><div class="orbit-ambient"></div><div class="orbit-corona"></div><svg class="orbit-diagram" viewBox="0 0 720 720" aria-hidden="true"><defs><radialGradient id="orbitHalo"><stop stop-color="#112c35" stop-opacity=".35"/><stop offset="1" stop-color="#061015" stop-opacity="0"/></radialGradient><linearGradient id="orbitMetal" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#b8e4df"/><stop offset=".38" stop-color="#3e7c89"/><stop offset=".72" stop-color="#3d475d"/><stop offset="1" stop-color="#a5cbc6"/></linearGradient><filter id="orbitGlow"><feGaussianBlur stdDeviation="2"/></filter></defs><circle cx="360" cy="360" r="244" fill="url(#orbitHalo)"/><g fill="none" stroke="url(#orbitMetal)"><circle data-tide="outer" data-tide-radius="239" cx="360" cy="360" r="239" opacity=".24" stroke-width=".6"/><circle data-tide="inner" data-tide-radius="198" cx="360" cy="360" r="198" opacity=".18" stroke-width=".6"/></g><g stroke="#39636c" fill="none"><circle data-tide="inner" data-tide-radius="201" cx="360" cy="360" r="201" opacity=".28"/><circle data-tide="outer" data-tide-radius="233" cx="360" cy="360" r="233" opacity=".18"/><g class="orbit-outer-scale">${Array.from({length:120},(_,i)=>{const a=i*3,p=point(i%5===0?217:220,a),q=point(224,a);return `<path d="M${p}L${q}" opacity="${i%5===0?.35:.12}"/>`}).join('')}</g></g><g class="orbit-rotor orbit-rotor-slow" fill="none" stroke="#76ccd3">${[0,120,240].map(a=>`<path d="${arc(208,a,a+42)}" stroke-width="2" opacity=".6"/>`).join('')}</g>${planetOrbit(233,"outdoor")}${planetOrbit(195,"indoor")}<g class="orbit-encounter" opacity="0" pointer-events="none"><circle class="encounter-glow" r="8" fill="currentColor" opacity=".28" filter="url(#orbitGlow)"/><circle class="encounter-wave" r="5" fill="none" stroke="currentColor" stroke-width=".8"/></g><g class="orbit-outer-scale">${orbitMetrics.map((m,i)=>{const a=-90+i*360/orbitMetrics.length,p=point(237,a),q=point(251,a);return `<path d="M${p}L${q}" stroke="${m.color}" opacity=".65"/><circle cx="${p[0]}" cy="${p[1]}" r="3" fill="${m.color}" class="orbit-node" style="animation-delay:${-i*.8}s"/>`}).join('')}</g><g class="orbit-matches" aria-hidden="true" pointer-events="none"></g><circle class="orbit-pulse" cx="360" cy="360" r="72" fill="none" stroke="#7bd0d8"/><circle class="orbit-pulse delayed" cx="360" cy="360" r="72" fill="none" stroke="#7bd0d8"/></svg>${inner.map((m,i)=>{const [x,y]=point(139,-90+i*360/inner.length);return metric(m,x,y,i,'orbit-inner')}).join('')}${orbitMetrics.map((m,i)=>{const [x,y]=point(294,-90+i*360/orbitMetrics.length);return metric(m,x,y,i,'orbit-outer')}).join('')}<div class="orbit-source"></div>`}
window.showEnvironmentSaver=()=>{if(!saver.hidden)return;previousFocus=document.activeElement;demoIndoor=seedReadings(indoorMetrics);demoOutdoor=seedReadings(orbitMetrics);saver.innerHTML=scene();updateOutdoorTimestamp();updateDaylight();saver.hidden=false;animateReadings();saver.focus({preventScroll:true})};
function close(){if(saver.hidden)return;saver.hidden=true;cancelAnimationFrame(orbitFrame);saver.innerHTML='';previousFocus?.focus({preventScroll:true});if(location.hash==='#screensaver')history.replaceState(null,'',location.pathname+location.search)}
saver.addEventListener('pointerdown',e=>e.stopPropagation());saver.addEventListener('pointerup',e=>e.stopPropagation());saver.addEventListener('click',close);saver.addEventListener('keydown',e=>{if(['Escape','Enter',' '].includes(e.key)){e.preventDefault();close()}});
const btn=document.createElement('button');btn.className='saver-preview-trigger';btn.textContent=english?'Preview screensaver':'预览环境星系屏保';btn.onclick=window.showEnvironmentSaver;document.querySelector('header').append(btn);
window.hideEnvironmentSaver=close;
if(window.snowInitialHash==='#screensaver')window.showEnvironmentSaver();
})();
