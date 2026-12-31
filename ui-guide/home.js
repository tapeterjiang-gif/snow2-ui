(()=>{
 const $=selector=>document.querySelector(selector);
 const state={scope:'indoor',detail:'insight',period:24};
 const monitor=$('#monitor-demo-frame'),detail=$('#detail-demo-frame'),device=$('#device-demo-frame');
 const metrics={indoor:[['co2','CO₂'],['temperature','温度'],['humidity','相对湿度'],['pm25','PM2.5'],['pm10','PM10'],['etvoc','VOC 指数'],['hcho','甲醛'],['noise','噪音']],outdoor:[['temperature','温度'],['humidity','相对湿度'],['aqi','AQI'],['pm25','PM2.5'],['pm10','PM10'],['o3','O₃'],['no2','NO₂'],['so2','SO₂'],['co','CO'],['uv','紫外线强度']]};
 const descriptions={etvoc:'VOC 指数按相对近期背景的变化单独分为正常、偏高、高、很高四档。',aqi:'空气质量指数反映室外空气污染程度。点击趋势图，查看未来 24 小时和 7 天的 AQI 预报。',co2:'用浓度和评级了解通风状况，查看过去 8 小时的变化。',temperature:'温度与趋势一起呈现。冷热感的判断还需要结合其他环境条件。',humidity:'关注空气的干湿变化，结合当前选择的湿度参考范围查看状态。',pm25:'白色数字为 PM2.5，点击浅灰色数字可切换到 PM10。趋势图显示 PM2.5 的变化。',pm10:'白色数字为 PM10，点击浅灰色数字可切换到 PM2.5。趋势图显示 PM10 的变化。',hcho:'甲醛使用独立传感器读数，依据当前选择的参考标准进行等级提示。',noise:'噪音以 dB(A) 呈现。瞬时变化与长时间环境评价分别理解。',o3:'查看当前室外臭氧浓度及评级。',no2:'查看当前室外二氧化氮浓度及评级。',so2:'查看当前室外二氧化硫浓度及评级。',co:'室外一氧化碳浓度使用 mg/m³，单位随读数一起呈现。',uv:'查看当前紫外线强度及评级。'};
 const initialMetric=new URLSearchParams(location.search).get('metric');
 const sensorButtons=[...document.querySelectorAll('[data-sensors]')];
 const requestedSensors=new URLSearchParams(location.search).get('sensors');
 let sensors=sensorButtons.some(b=>b.dataset.sensors===requestedSensors)?requestedSensors:'both';
 function updateSensors(){
   for(const b of sensorButtons)b.setAttribute('aria-pressed',String(b.dataset.sensors===sensors));
   $('#indoor-count').textContent=sensors==='both'?'8 项参数':'7 项参数';
   $('#pm-mode').textContent=sensors==='both'?'PM2.5 和 PM10 共用一张卡片':'PM2.5 和 PM10 各有一张卡片';
 }
 updateSensors();
 for(const button of sensorButtons)button.onclick=()=>{
   if(sensors===button.dataset.sensors)return;
   sensors=button.dataset.sensors;
   updateSensors();
   for(const frame of [device,monitor]){
     if(ready(frame))frame.contentWindow.configureIndoorSensors(sensors);
   }
   syncMonitor();
 };
 const warmupButton=$('#preview-warmup');
 warmupButton.onclick=()=>{
   if(!ready(monitor))return;
   const win=monitor.contentWindow;
   win.setPage('indoor');
   win.startSensorPreview();
 };
 function initIndoor(frame){
   frame.contentWindow.configureIndoorSensors(sensors);
   if(new URLSearchParams(location.search).get('pmDigits')==='3')frame.contentWindow.previewThreeDigitPM();
   if(metrics.indoor.some(([id])=>id===initialMetric))selectMetric(frame,'indoor',initialMetric);
 }
 function ready(frame){return frame.contentDocument?.readyState==='complete'&&typeof frame.contentWindow?.setPage==='function'}
 function selectMetric(frame,scope,id){if(!ready(frame))return;const win=frame.contentWindow,doc=frame.contentDocument;win.setPage(scope);if(scope==='indoor'){win.selectIndoor(id);return}const title=metrics[scope].find(([key])=>key===id)?.[1];if(!title)return;const cards=[...doc.querySelectorAll(scope==='indoor'?'.tile':'[data-outdoor-index]')];const card=cards.find(card=>card.querySelector(scope==='indoor'?'.name':'.pollutant-name')?.textContent===title);card?.click()}
 function syncMonitor(){if(!ready(monitor))return;const doc=monitor.contentDocument;const settings=doc.querySelector('#settings-page');if(settings&&!settings.hidden){$('#sensor-config').hidden=true;$('#monitor-context').textContent='SETTINGS / 设置';$('#monitor-name').textContent='设备设置';$('#monitor-description').textContent='你已在设备内切换到设置，可用屏幕顶部指示器或上方环境按钮返回。';$('#monitor-reading').textContent='';$('#monitor-unit').textContent='';$('#monitor-grade').hidden=true;return}
 const scope=doc.querySelector('#outdoor').hidden?'indoor':'outdoor';state.scope=scope;
 $('#sensor-config').hidden=scope!=='indoor';
 const container=doc.querySelector(scope==='indoor'?'#hero':'.combined-weather');if(!container)return;
 const label=container.querySelector(scope==='indoor'?'.name':'.weather-location>span');
 const title=label?.dataset.selected||label?.firstChild?.textContent||'';
 const id=metrics[scope].find(([,name])=>name===title)?.[0]||'co2';const value=container.querySelector('strong')?.textContent||'';const unit=container.querySelector('.unit')?.textContent||'';const grade=container.querySelector('.rating')?.textContent||'';const tone=getComputedStyle(container.querySelector(scope==='indoor'?'.hero-value':'.combined-current')||container).getPropertyValue('--tone').trim()||'#16a34a';
 document.querySelectorAll('[data-monitor-scope]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.monitorScope===scope)));
 $('#monitor-context').textContent=scope==='indoor'?'INDOOR / 室内环境':'OUTDOOR / 北京市 · 朝阳区';$('#monitor-name').textContent=title;$('#monitor-description').textContent=scope==='outdoor'&&id==='temperature'?'室外气温按摄氏度分为 12 档。点击读数可查看当前等级和出行建议。':scope==='outdoor'&&id==='humidity'?'室外相对湿度分为干燥、适中和潮湿三档，分界为 50% 和 80%。':scope==='outdoor'&&['pm25','pm10'].includes(id)?'室外 '+title+' 按当前浓度独立评级。点击读数，可查看出行建议和时段评级。':scope==='indoor'&&sensors!=='both'&&['pm25','pm10'].includes(id)?title+' 单独显示读数、评级和历史趋势。点击另一张颗粒物卡片可切换主参数。':descriptions[id];$('#monitor-reading').textContent=value;$('#monitor-unit').textContent=unit;$('#monitor-grade').textContent=grade;$('#monitor-grade').hidden=!grade;$('#monitor-grade').style.setProperty('--grade',tone);$('#monitor-trend-description').parentElement.style.display=scope==='outdoor'&&!container.querySelector('.weather-trend-panel')?'none':'';$('#monitor-trend-description').textContent=scope==='indoor'?'查看过去 24 小时 / 30 天':'查看未来 24 小时 / 7 天';$('#monitor-open-link').href='../device.html?ui=reminders&charging=1&embed=1&sensors='+sensors+(scope==='outdoor'?'#outdoor':'');
 if(container.querySelector('.warming')){
   $('#monitor-description').textContent='倒计时期间照常显示读数，胶囊仅显示剩余时间。传感器就绪后恢复评级。';
   $('#monitor-grade').style.setProperty('--grade','#1fb6ae');
 }
 const picker=$('#monitor-metrics');const key=scope+'-'+sensors;
 if(picker.dataset.scope!==key){picker.dataset.scope=key;
 const available=metrics[scope].filter(([id])=>!['etvoc','hcho'].includes(id)||sensors==='both'||id===sensors);
 picker.replaceChildren(...available.map(([key,name])=>{const b=document.createElement('button');b.type='button';b.textContent=name;b.dataset.metric=key;b.onclick=()=>{selectMetric(monitor,scope,key);syncMonitor()};return b}))}picker.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.metric===id)));
 }
 document.querySelectorAll('[data-monitor-scope]').forEach(b=>b.addEventListener('click',()=>{state.scope=b.dataset.monitorScope;if(!ready(monitor))return;monitor.contentWindow.setPage(state.scope);syncMonitor()}));
 function attachMonitor(){if(!ready(monitor))return;monitor.contentWindow.setPage(state.scope);initIndoor(monitor);const obs=new MutationObserver(syncMonitor);for(const selector of ['#hero','#outdoor','#settings-page']){const el=monitor.contentDocument.querySelector(selector);if(el)obs.observe(el,{childList:true,subtree:selector==='#hero',attributes:true,attributeFilter:['hidden']})}syncMonitor()}
 monitor.addEventListener('load',attachMonitor);if(ready(monitor))attachMonitor();
 const notes={insight:{eyebrow:'READING INSIGHT',title:'这个读数意味着什么？',text:'顶部显示当前读数和评级。评级下方显示当前建议，上滑可查看指标含义、关注原因和参考标准。',quiet:'上下滚动阅读，从顶部下拉收起。',caption:'下拉收起 · 支持内容滚动'},history:{eyebrow:'INDOOR HISTORY',title:'回看过去，观察环境变化。',text:'切换过去 24 小时和过去 30 天。点击或拖动柱形图，查看所选条目的平均、最大和最小读数。',quiet:'右上角显示所选柱对应的时间。',caption:'过去 24 小时 / 过去 30 天'},forecast:{eyebrow:'OUTDOOR FORECAST',title:'看向未来，提前了解天气。',text:'切换未来 24 小时和未来 7 天。温度、相对湿度和 AQI 提供预报，温湿度还会显示天气图标。',quiet:'预报数据与天气状态均为演示样例。',caption:'未来 24 小时 / 未来 7 天'}};
 function renderDetailNotes(){document.querySelectorAll('[data-detail]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.detail===state.detail)));const n=notes[state.detail];$('#detail-notes').replaceChildren();for(const [tag,text,className]of [['span',n.eyebrow,'note-eyebrow'],['h3',n.title,''],['p',n.text,''],['p',n.quiet,'quiet-note']]){const el=document.createElement(tag);el.textContent=text;if(className)el.className=className;$('#detail-notes').append(el)}$('#detail-caption').textContent=n.caption;$('#detail-long').hidden=state.detail!=='insight';$('#detail-reset').innerHTML='重新打开 <span>↻</span>'}
 function showDetail(mode=state.detail,period=24){
   state.detail=mode;
   state.period=period;
   renderDetailNotes();
   if(!ready(detail))return;
   const doc=detail.contentDocument;
   const scope=mode==='forecast'?'outdoor':'indoor';
   selectMetric(detail,scope,scope==='outdoor'?'temperature':'co2');
   if(mode==='insight'){
     doc.querySelector('.hero-value')?.click();
     return;
   }
   doc.querySelector(scope==='indoor'?'.history-preview':'.weather-trend-panel')?.click();
   doc.querySelector(`#history-page [data-period="${period}"][aria-pressed="false"]`)?.click();
 }
 document.querySelectorAll('[data-detail]').forEach(b=>b.addEventListener('click',()=>showDetail(b.dataset.detail)));$('#detail-reset').addEventListener('click',()=>showDetail());detail.addEventListener('load',()=>showDetail(state.detail,state.period));
 $('#detail-long').addEventListener('click',()=>{if(!ready(detail))return;showDetail('insight');detail.contentWindow.openReadingInsight({id:'humidity',name:'相对湿度',value:'17',unit:'%RH'},'indoor')});
 // Reflect navigation performed inside the photographed screen in the outside controls.
 function syncDevice(){if(!ready(device))return;const doc=device.contentDocument;let mode='indoor';for(const [id,name]of [['analog-saver','analog'],['flip-saver','flip']]){const el=doc.getElementById(id);if(el&&!el.hidden)mode=name}if(mode==='indoor'){if(!doc.querySelector('#settings-page')?.hidden)mode='settings';else if(doc.querySelector('#assistant:not([hidden])'))mode='ai';else if(!doc.querySelector('#outdoor').hidden)mode='outdoor'}document.querySelectorAll('[data-device-page]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.devicePage===mode)));$('#device-view-label').textContent={indoor:'室内环境 · 可直接操作',outdoor:'室外环境 · 可直接操作',ai:'AI 洞察 · 上下滑动翻阅报告',settings:'设置首页 · 可直接操作',analog:'指针时钟 · 轻触屏幕唤醒',flip:'翻页时钟 · 轻触屏幕唤醒'}[mode]}
 function attachDevice(){if(!ready(device))return;if(device.src.includes("device=indoor"))initIndoor(device);else device.contentWindow.configureIndoorSensors(sensors);const obs=new MutationObserver(syncDevice);for(const id of ['outdoor','assistant','settings-page','analog-saver','flip-saver']){const el=device.contentDocument.getElementById(id);if(el)obs.observe(el,{attributes:true,attributeFilter:['hidden']})}syncDevice()}device.addEventListener('load',attachDevice);if(ready(device))attachDevice();
 document.querySelectorAll('[data-try]').forEach(b=>b.addEventListener('click',()=>{const action=b.dataset.try;if(action==='swap'||action==='outdoor'){const scope=action==='outdoor'?'outdoor':'indoor';selectMetric(monitor,scope,action==='swap'?'temperature':'pm25');syncMonitor();$('#design-demo').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth',block:'start'})}else{showDetail(action);$('#reading-interpretation').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth',block:'start'})}}));
 document.querySelectorAll('[data-data-demo]').forEach(a=>a.addEventListener('click',()=>showDetail(a.dataset.dataDemo,Number(a.dataset.period))));
 for(const library of document.querySelectorAll('.environment-library')){
   const buttons=library.querySelectorAll('[data-library]');
   const figures=library.querySelectorAll('figure');
   function filterLibrary(kind){
     let count=0;
     for(const button of buttons)button.setAttribute('aria-pressed',String(button.dataset.library===kind));
     for(const figure of figures){
       figure.hidden=figure.dataset.kind!==kind;
       if(!figure.hidden)count++;
     }
     library.querySelector('.library-filters span').textContent=count+' 个页面 / 状态';
   }
   for(const button of buttons)button.onclick=()=>filterLibrary(button.dataset.library);
   filterLibrary('main');
 }
})();

// Scale a full device viewport so the compact cards keep their native proportions.
(() => {
  const grid = document.querySelector('.outdoor-layout-grid');
  const sizes = new ResizeObserver(entries => {
    for (const {target,contentRect} of entries) {
      target.querySelector('iframe').style.transform = 'scale(' + contentRect.width / 720 + ')';
    }
  });
  const captions = [
    '单张大卡片', '2 行单列', '3 行单列', '2 行 2 列',
    '合并 PM · 2 行 2 列', '3 行 2 列', '合并 PM · 3 行 2 列', '4 行 2 列', '3 行 3 列'
  ];
  captions.forEach((caption,index) => {
    const count = index + 2;
    const [[ids]] = combinationsByCount(count);
    const title = count + ' 项参数';
    const url = '../device.html?ui=reminders&charging=1&embed=1&outdoor-items=' + ids.join(',') + '#outdoor';
    const item = document.createElement('article');
    item.innerHTML = `
      <a class="layout-open" target="_blank" rel="noopener">
        <h3>${title}</h3><span>${caption}</span>
        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9V4h5m6 0h5v5m0 6v5h-5M9 20H4v-5"/></svg>
      </a>
      <div class="layout-viewport"><iframe loading="lazy" width="720" height="720" title="室外环境 · ${title}"></iframe></div>`;
    const link = item.querySelector('a');
    link.href = url;
    link.title = '打开完整演示 · ' + title;
    link.setAttribute('aria-label',link.title + '，' + caption);
    item.querySelector('iframe').src = url;
    grid.append(item);
    sizes.observe(item.querySelector('.layout-viewport'));
  });
})();

// Both views use the same measurements, in the selected reading order.
(() => {
  const examples = document.querySelector('.pm-examples');
  const buttons = document.querySelectorAll('[data-pm-order]');
  const combinations = [[1,1],[1,2],[2,2],[2,3],[3,3]];
  const layouts = document.querySelectorAll('[data-pm-layout]');
  let layout = 'indoor', order = 'pm25';
  function show(){
    for(const b of layouts)b.setAttribute('aria-pressed',String(b.dataset.pmLayout===layout));
    for(const b of buttons)b.setAttribute('aria-pressed',String(b.dataset.pmOrder===order));
    for(const g of examples.children)g.hidden=g.dataset.order!==order||g.dataset.layout!==layout;
  }
  for(const b of layouts)b.onclick=()=>{layout=b.dataset.pmLayout;show()};
  for(const b of buttons)b.onclick=()=>{order=b.dataset.pmOrder;show()};
  for(const tab of layouts)for(const button of buttons){
    const id=button.dataset.pmOrder, mode=tab.dataset.pmLayout;
    const outdoor=mode!=='indoor';
    const group=document.createElement('div');
    group.dataset.order=id;
    group.dataset.layout=mode;
    group.innerHTML='<div class="pm-comparison pm-head"><span>位数组合</span><span>主读数区</span><span>小卡片</span></div>';
    combinations.forEach(([fine,coarse],i)=>{
      const label=(id==='pm25'?[fine,coarse]:[coarse,fine]).join(' 位 + ')+' 位';
      const prefix='images/pm-layouts/'+(outdoor?'outdoor-':'');
      const sample=id+'-'+(i+1);
      const alt=tab.textContent+' · '+button.textContent+' · '+label;
      group.insertAdjacentHTML('beforeend', `<div class="pm-comparison pm-example">
        <b>${label}</b>
        <img src="${prefix}${sample}-hero.png" width="720" height="${outdoor?230:222}" loading="lazy" alt="${alt} · 主读数区">
        <img src="${prefix}${outdoor?mode+'-':''}${sample}-card.png?v=aligned" width="331" height="${mode==='6'?187:122}" loading="lazy" alt="${alt} · 小卡片">
      </div>`);
    });
    examples.append(group);
  }
  show();
})();
