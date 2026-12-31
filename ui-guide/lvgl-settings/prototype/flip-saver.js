(()=>{
const css=document.createElement('link');
css.rel='stylesheet';css.href='flip-saver.css?v=flip-aqi-title';document.head.append(css);
const two=v=>String(v).padStart(2,'0');
const indoorOrder=['temperature','humidity','co2','pm25','pm10','hcho','etvoc','noise'];
const inside=id=>indoorDisplay(indoorMetrics.find(m=>m.id===id));
const flipAqiColors=['#43D47A', '#E9B530', '#FF914D', '#FF6868', '#C18AFF', '#EF5885'];
const outside=id=>[outdoorPrimary,...outdoorSecondary].find(m=>m.id===id);
function weather(day,lang){
 const selection=window.snowClockWeather;
 const icon=selection?.[day?'day':'night']||('clear-'+(day?'day':'night'));
 const label=selection?.labels[lang]||{'zh-CN':'晴','zh-TW':'晴',en:'Clear',ja:'晴れ',de:'Klar',ru:'Ясно'}[lang];
 return {src:'assets/weather/fill/'+icon+'.svg',label,icon};
}
const glyph=n=>`<span data-digit="${n}">${n}</span>`;
const leaves=(top,bottom)=>`<span class="flip-half flip-top">${glyph(top)}</span><span class="flip-half flip-bottom">${glyph(bottom)}</span>`;
const pair=()=>'<div class="flip-pair"><div class="flip-digit"></div><div class="flip-digit"></div><i></i></div>';
function setPanel(panel,previous,current){
 if(previous===current)return;
 panel.querySelectorAll('.flip-leaf').forEach(el=>el.remove());
 const digits=panel.querySelectorAll('.flip-digit');
 const animate=previous&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
 digits.forEach((digit,i)=>{
  digit.innerHTML=leaves(current[i],animate?previous[i]:current[i]);
 });
 if(!animate)return;
 const leaf=(text,side)=>`<div class="flip-half flip-leaf flip-leaf-${side}">${glyph(text[0])}${glyph(text[1])}</div>`;
 panel.insertAdjacentHTML('beforeend',leaf(previous,'old')+leaf(current,'new'));
 const incoming=panel.lastElementChild;
 incoming.onanimationend=()=>{
  digits.forEach((digit,i)=>digit.querySelector('.flip-bottom').innerHTML=glyph(current[i]));
  panel.querySelectorAll('.flip-leaf').forEach(el=>el.remove());
 };
}
function flipFace(root){
 const lang=root.lang=clockLanguage(),labels=clockLabels[lang];
 const dayName=new Intl.DateTimeFormat(lang,{weekday:lang.startsWith('zh')||lang==='ja'?'long':'short'});
 root.innerHTML=`<div class="flip-outdoor-single"></div><div class="flip-clock">${pair()}${pair()}</div><div class="flip-indoor"></div>`;
 // Match the painted digits, excluding the font's side bearings.
 const ctx=document.createElement('canvas').getContext('2d');
 function alignReadings(){
  const weatherValue=root.querySelector('.flip-weather strong');
  if(weatherValue?.offsetWidth){
   const scale=Math.min(1,weatherValue.parentElement.clientWidth/weatherValue.offsetWidth);
   weatherValue.style.transform='scaleX('+scale+')';
  }
  for(const bar of root.querySelectorAll('.flip-metric i')){
   const number=bar.parentElement;
   const style=getComputedStyle(number);
   ctx.font=style.fontWeight+' '+style.fontSize+' '+style.fontFamily;
   const m=ctx.measureText(number.textContent);
   const size=parseFloat(style.fontSize);
   const pair=ctx.measureText('88');
   const minWidth=(pair.actualBoundingBoxLeft+pair.actualBoundingBoxRight)*2.5/2;
   if(m.actualBoundingBoxLeft+m.actualBoundingBoxRight<minWidth){
    // Equal insets keep short readings centered, including a narrow digit like 1.
    bar.style.left=bar.style.right=(m.width-minWidth)/(2*size)+'em';
    continue;
   }
   bar.style.left=-m.actualBoundingBoxLeft/size+'em';
   bar.style.right=(m.width-m.actualBoundingBoxRight)/size+'em';
  }
 }
 const panels=root.querySelectorAll('.flip-pair');
 const card=root.querySelector('.flip-indoor');
 const ids=indoorOrder.filter(inside);
 const fixed=ids.length===7?ids.shift():null;
 if(fixed)card.innerHTML='<div class="flip-fixed"></div><div class="flip-rolling"></div>';
 const strip=fixed?card.lastElementChild:card;
 const size=fixed?3:4;
 const groups=[ids.slice(0,size),ids.slice(size)].filter(g=>g.length);
 let group=0,old='';
 function metric(m){
   const name=({etvoc:'VOC',humidity:lang==='en'?'RH':labels.humidity,hcho:labels.hcho||'HCHO'})[m.id]||labels[m.id]||m.name;
   return `<div class="flip-metric" style="--tone:${m.warming?'transparent':m.color}"><span>${name}</span><strong style="--sx:${Math.min(1,5.4/String(m.value).length)}">${m.value}<i></i></strong></div>`;
 }
 function renderGroup(animate){
  if(fixed)card.firstElementChild.innerHTML=metric(inside(fixed));
  const row=document.createElement('div');
  row.className='flip-row';
  row.innerHTML=groups[group].map(id=>metric(inside(id))).join('');
  const previous=strip.lastElementChild;
  if(!animate||!previous||matchMedia('(prefers-reduced-motion: reduce)').matches){
   strip.replaceChildren(row);
   return;
  }
  previous.setAttribute('aria-hidden','true');
  strip.replaceChildren(previous,row);
  const timing={duration:460,easing:'cubic-bezier(.3,0,.2,1)'};
  const rest={transform:'translateY(0)',opacity:1};
  previous.animate([rest,{transform:'translateY(-100%)',opacity:0}],{...timing,fill:'forwards'}).onfinish=()=>previous.remove();
  row.animate([{transform:'translateY(100%)',opacity:0},rest],timing);
 }
 const update=(d,day,refresh)=>{
  const value=two(d.getHours())+two(d.getMinutes());
  if(value!==old){
   panels.forEach((panel,i)=>setPanel(panel,old.slice(i*2,i*2+2),value.slice(i*2,i*2+2)));
   old=value;
   root.querySelector('.flip-clock').setAttribute('aria-label',two(d.getHours())+':'+two(d.getMinutes()));
  }
  if(!refresh)return;
  const temp=outside('temperature'),rh=outside('humidity'),aqi=outside('aqi');
  const aqiText=String(aqi?.value??'').trim();
  const aqiTone=aqiText&&flipAqiColors[aqiGrade.index(Number(aqiText))];
  const sky=weather(day,lang);
  const weekend=d.getDay()===0||d.getDay()===6;
  const date=[two(d.getMonth()+1),two(d.getDate())];
  if(lang==='de'||lang==='ru')date.reverse();
  root.querySelector('.flip-outdoor-single').innerHTML=`
   <div class="flip-weather ${String(temp.value).length+String(rh.value).length>5?'compact':''} ${day?'day':'night'}"><img alt="" class="flip-climate-icon" src="${sky.src}">
   <div><span></span><strong>${temp.value}<sup>°</sup><em>/</em>${rh.value}<small>%</small></strong></div></div>
   ${aqi?`<div class="flip-air"><span style="color:${aqiTone||''}">AQI</span><strong>${aqiTone?aqiText:'--'}</strong></div>`:''}
   <div class="flip-date${weekend?' weekend':''}"><span>${dayName.format(d)}</span><strong>${date[0]}<em>/</em>${date[1]}</strong></div>`;
  const caption=root.querySelector('.flip-weather span');
  caption.textContent=labels.city+' · '+sky.label;
  if(caption.scrollWidth>caption.clientWidth)caption.textContent=sky.label;
  if(caption.scrollWidth>caption.clientWidth)caption.classList.add('compact-label');
  const advance=strip.childElementCount>0&&groups.length>1;
  if(advance)group=(group+1)%groups.length;
  renderGroup(advance);
  alignReadings();
  if(document.fonts.status==='loading')document.fonts.ready.then(alignReadings);
 };
 return update;
}
function dial(){
 const ticks=Array.from({length:60},(_,i)=>{
  const major=i%5===0;
  return `<path d="M360 69v${major?21:9}" transform="rotate(${i*6} 360 360)" stroke="${major?'#e4e6e9':'#616972'}" stroke-width="${major?5:3}" stroke-linecap="round"/>`;
 }).join('');
 return `<svg class="analog-dial" viewBox="0 0 720 720" xmlns="http://www.w3.org/2000/svg" font-family="Roboto Condensed, sans-serif">
 <defs>
  <radialGradient id="subdial-seat">
   <stop offset=".90" stop-color="#020305"/>
   <stop offset=".943" stop-color="#05080b"/>
   <stop offset=".979" stop-color="#242b33"/>
   <stop offset=".991" stop-color="#3b434b"/>
   <stop offset="1" stop-color="#1b2128"/>
  </radialGradient>
  <radialGradient id="dial-rim" gradientUnits="userSpaceOnUse" cx="360" cy="360" r="310">
   <stop offset=".9871" stop-color="#222830"/>
   <stop offset=".9952" stop-color="#444d56"/>
   <stop offset="1" stop-color="#2c333b"/>
  </radialGradient>
  <radialGradient id="face" cx=".5" cy=".5" r=".5">
   <stop stop-color="#212830"/><stop offset=".64" stop-color="#161c22"/>
   <stop offset=".88" stop-color="#11161c"/><stop offset="1" stop-color="#0a0d11"/>
  </radialGradient>
 </defs>
 <circle cx="360" cy="360" r="312" fill="#06080b"/>
 <circle cx="360" cy="360" r="308" fill="#14191f" stroke="url(#dial-rim)" stroke-width="4"/>
 <circle cx="360" cy="360" r="303" fill="url(#face)" stroke="#222931" stroke-width="2"/>
 <circle cx="360" cy="360" r="265" fill="none" stroke="#8597a9" stroke-opacity=".10"/>
 ${ticks}
 ${slots.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="85" fill="url(#subdial-seat)"/>`).join('')}</svg>`;
}
const clockLabels={
 'zh-CN':{temperature:'温度',humidity:'湿度',noise:'噪音',hcho:'甲醛',etvoc:'VOC 指数',city:'北京',rh:'室外湿度',sun:'晴天',moon:'晴夜'},
 'zh-TW':{temperature:'溫度',humidity:'濕度',noise:'噪音',hcho:'甲醛',etvoc:'VOC 指數',city:'北京',rh:'室外濕度',sun:'晴天',moon:'晴夜'},
 en:{temperature:'Temp',humidity:'Humidity',noise:'Noise',city:'Beijing',rh:'Outdoor RH',sun:'Sunny',moon:'Clear night'},
 ja:{temperature:'温度',humidity:'湿度',noise:'騒音',city:'北京',rh:'屋外湿度',sun:'晴れ',moon:'晴れの夜'},
 de:{temperature:'Temp.',humidity:'Feuchte',noise:'Lärm',city:'Peking',rh:'Außen-RF',sun:'Sonnig',moon:'Klare Nacht'},
 ru:{temperature:'Темп.',humidity:'Влажн.',noise:'Шум',city:'Пекин',rh:'Влажн. вне',sun:'Ясно',moon:'Ясная ночь'}
};
function clockLanguage(){
 const preview=new URLSearchParams(location.search).get('clockLang');
 if(Object.hasOwn(clockLabels,preview))return preview;
 try{
  const {language}=JSON.parse(localStorage.getItem('snow2-settings-demo')||'{}');
  return {'繁體中文':'zh-TW',English:'en','日本語':'ja',Deutsch:'de','Русский':'ru'}[language]||'zh-CN';
 }catch{return 'zh-CN'}
}
const slots=[[360,222],[498,360],[360,498],[222,360]];
// A fixed 270° scale shows the grade, independent of the reading's magnitude.
const marks=Array.from({length:31},(_,i)=>{
 const major=i%5===0;
 return `<path transform="rotate(${i*9-135})" d="M0 -60v${major?6:2.5}" stroke-width="${major?2.4:1.6}" opacity="${major?1:.65}"/>`;
}).join('');
function instrument([x,y]){
 return `<div class="subdial" style="left:${x/7.2}%;top:${y/7.2}%"></div>`;
}
// Keep the shaded blank separate from the live scale and text for LVGL.
function subdialBlank(id){
 return `<g class="subdial-blank">
 <defs>
  <radialGradient id="${id}-face" cx=".5" cy=".5" r=".5">
   <stop stop-color="#171f27"/><stop offset=".68" stop-color="#121920"/><stop offset="1" stop-color="#0c1117"/>
  </radialGradient>
 </defs>
 <circle r="70.5" fill="#06090d" stroke="#202730" stroke-width="1"/>
 <circle r="50.8" fill="url(#${id}-face)" stroke="#171d24" stroke-width="1.3"/>
 <circle r="49.4" fill="none" stroke="#000" stroke-opacity=".13"/>
 </g>`;
}
function readout(m,labels){
 const label=labels[m.id]||({etvoc:'VOC',hcho:'HCHO'}[m.id]||m.name);
 const compact=label.length>5;
 const size=[46,39,35][Math.min(2,Math.max(0,String(m.value).length-3))];
 return `<svg class="subdial-face" viewBox="-74 -74 148 148" text-anchor="middle" fill="#f5f6f7" font-family="Roboto Condensed, sans-serif">
 ${subdialBlank("subdial-"+m.id)}
 <g fill="none" stroke="${m.color}" stroke-linecap="round">
 <path d="M-45.96 45.96A65 65 0 1 1 45.96 45.96" stroke-width="3"/>
 ${marks}</g>
 <text y="12" font-size="${size}" font-weight="500">${m.value}</text>
 <text y="${compact?37:41}" fill="#b9c1cb" font-family="Arial,PingFang SC,sans-serif" font-size="${compact?15:18}">${label}</text></svg>`;
}
function setInstrument(el,m,labels,animate=false){
 const old=el.querySelector('.subdial-face');
 el.insertAdjacentHTML('beforeend',readout(m,labels));
 const next=el.lastElementChild;
 next.querySelectorAll('text').forEach((text,i)=>{
  const limit=i?64:88;
  if(text.getComputedTextLength()>limit){
   text.setAttribute('lengthAdjust','spacingAndGlyphs');
   text.setAttribute('textLength',limit);
  }
 });
 if(!animate||!old||matchMedia('(prefers-reduced-motion: reduce)').matches){
  old?.remove();
  return;
 }
 const pose=(angle,light,lift=0)=>({
  transform:`translateZ(${lift*.25}cqw) rotateX(${angle}deg)`,
  filter:`brightness(${light})`
 });
 const flat=pose(0,1);
 old.animate([flat,{...pose(-32,1.14,2),offset:.42},pose(-90,.25,1)],{
  duration:440,easing:'cubic-bezier(.36,0,.68,.78)',fill:'forwards'
 }).onfinish=()=>old.remove();
 next.animate([pose(90,.32,1),{...pose(48,.92,2),offset:.32},
  {...pose(-12,1.14,1),offset:.72},{...pose(3,1),offset:.91},flat],{
  delay:440,duration:560,easing:'cubic-bezier(.22,.38,.38,1)',fill:'backwards'
 });
}
function analogFace(root){
 const lang=root.lang=clockLanguage(),labels=clockLabels[lang];
 const dayName=new Intl.DateTimeFormat(lang,{weekday:'short'});
 root.innerHTML=dial()+slots.map(instrument).join('')+`<div class="analog-info"></div>
 <svg class="analog-hands" viewBox="0 0 720 720" xmlns="http://www.w3.org/2000/svg">
 <g stroke="#06090d" stroke-width="3" fill="#f3f4f4">
 <rect class="hour" x="350" y="150" width="20" height="237" rx="10"/>
 <rect class="minute" x="353" y="97" width="14" height="295" rx="7"/></g>
 <g class="second" fill="#ff704b"><rect x="358.5" y="79" width="3" height="338" rx="1.5"/><circle cx="360" cy="413" r="6"/></g>
 <circle cx="360" cy="360" r="13" fill="#ff704b"/><circle cx="360" cy="360" r="6" fill="#17191d"/></svg>`;
 const hands=['hour','minute','second'].map(c=>root.querySelector('.'+c));
 const dials=root.querySelectorAll('.subdial');
 const order=indoorOrder.filter(inside);
 const visible=order.slice(0,slots.length);
 let position=0,nextMetric=slots.length;
 function refreshDials(){
  dials.forEach((el,i)=>setInstrument(el,inside(visible[i]),labels));
 }
 const turning=()=>root.getAnimations({subtree:true}).some(a=>a.effect.target.closest('.subdial'));
 const update=(d,day,refresh)=>{
  const sec=d.getSeconds(),min=d.getMinutes()+sec/60;
  [(d.getHours()+min/60)*30,min*6,sec*6].forEach((a,i)=>hands[i].setAttribute('transform',`rotate(${a} 360 360)`));
  if(!refresh)return;
  if(!turning())refreshDials();
  const temp=outside('temperature');
  const air=outside('aqi')||outside('humidity');
  const sky=weather(day,lang);
  root.querySelector('.analog-info').innerHTML=`
   <div class="a-date"><span>${dayName.format(d)}</span><b>${two(d.getDate())}</b></div>
   <div class="a-weather ${sky.icon==='clear-night'?'is-night':day?'is-day':''}"><img alt="" src="${sky.src}"></div>
   <div class="a-temp"><span>${labels.city}</span><b>${temp.value}<sup>°</sup></b><i style="--tone:${temp.color}"></i></div>
   <div class="a-air"><span>${air.id==='aqi'?'AQI':labels.rh}</span><b${air.id==='aqi'?'':' data-rh'}>${air.value}${air.id==='aqi'?'':'%'}</b><i style="--tone:${air.color}"></i></div>`;
  root.querySelector('.a-weather img').alt=sky.icon.startsWith('clear-')?(day?labels.sun:labels.moon):sky.label;
 };
 update.turn=()=>{
  if(turning()||order.length<=slots.length)return;
  visible[position]=order[nextMetric];
  setInstrument(dials[position],inside(visible[position]),labels,true);
  position=(position+1)%slots.length;
  nextMetric=(nextMetric+1)%order.length;
 };
 return update;
}
function register(kind,name,draw){
 const key=kind.toLowerCase(),root=document.createElement('section');
 root.id=key+'-saver';root.className='snow-clock';root.hidden=true;root.tabIndex=0;
 root.setAttribute('aria-label',name+'屏保，轻触退出');document.querySelector('.screen').append(root);
 let timer,rotation,previous;
 const show=window['show'+kind+'Saver']=()=>{
  clearTimeout(timer);clearInterval(rotation);
  if(root.hidden)previous=document.activeElement;
  root.hidden=false;
  const update=draw(root);
  if(update.turn){
   window.turnAnalogDials=()=>{
    clearInterval(rotation);
    update.turn();
    rotation=setInterval(update.turn,60000);
   };
   rotation=setInterval(update.turn,60000);
  }
  let stamp;
  function tick(){
   const d=new Date(),day=d.getHours()>=6&&d.getHours()<18;
   const next=Math.floor(+d/60000);
   update(d,day,next!==stamp);stamp=next;
   timer=setTimeout(tick,1000-d.getMilliseconds()+3);
  }
  tick();root.focus({preventScroll:true});
 };
 const close=window['hide'+kind+'Saver']=()=>{
  if(root.hidden)return;
  if(kind==='Analog')delete window.turnAnalogDials;
  clearTimeout(timer);clearInterval(rotation);root.hidden=true;root.replaceChildren();previous?.focus({preventScroll:true});
  if(location.hash==='#'+key)history.replaceState(null,'',location.pathname+location.search);
 };
 root.onclick=close;
 root.onkeydown=e=>{if(['Escape','Enter',' '].includes(e.key)){e.preventDefault();close()}};
 for(const n of ['pointerdown','pointerup'])root.addEventListener(n,e=>e.stopPropagation());
 const button=document.createElement('button');button.className='saver-preview-trigger';button.textContent='预览'+name;
 button.onclick=()=>window['show'+kind+'Saver']();document.querySelector('body header')?.append(button);
 if(window.snowInitialHash==='#'+key)show();
}
register('Analog','指针时钟',analogFace);
register('Flip','翻页时钟',flipFace);
})();
