(()=>{
 const frame=document.querySelector('.live iframe');
 const buttons=[...document.querySelectorAll('.topic-grid button')];
 const picker=document.querySelector('#environment-case');
 const assistant=()=>frame.contentWindow.snowAssistant;
 function render({detail:{page,index}}){
  const active=page==='ai';
  buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(active&&i===index)));
  document.querySelector('#position').textContent=active?'0'+(index+1)+' / 06':'— / 06';
  const topic=buttons[index].textContent;
  document.querySelector('#explain').textContent=active?topic+' · 模拟数据':'选择主题返回 AI 洞察';
 }
 function connect(){
  frame.contentWindow.addEventListener('snow-report',render);
  assistant()?.notify();
 }
 frame.addEventListener('load',connect);
 if(assistant())connect();
 function reveal(){
  const box=frame.getBoundingClientRect();
  if(box.top<75||box.bottom>innerHeight)frame.scrollIntoView({block:'center'});
 }
 buttons.forEach((b,i)=>b.onclick=()=>{assistant()?.select(i);reveal()});
 const initialSrc=frame.getAttribute('src');
 function loadCase(){
  const url=new URL(initialSrc,location.href);
  url.searchParams.set('case',picker.value);
  frame.src=url.href;
 }
 picker.onchange=()=>loadCase();
 document.querySelectorAll('[data-case]').forEach(b=>b.onclick=()=>{
  picker.value=b.dataset.case;loadCase();reveal();
 });
 document.querySelectorAll('[data-task]').forEach(b=>b.onclick=()=>{
  assistant()?.select(Number(b.dataset.task));reveal();
 });
 window.addEventListener('keydown',e=>{
  if(e.target===picker||!e.key.startsWith('Arrow')||frame.getBoundingClientRect().bottom<innerHeight/3)return;
  e.preventDefault();
  frame.contentWindow.dispatchEvent(new KeyboardEvent('keydown',{key:e.key}));
 });
})();

(()=>{
 const demo=document.querySelector('#ai-settings');
 const controls=[...document.querySelectorAll('[data-scenario]')];
 const descriptions={
  ready:document.querySelector('#scenario-note').textContent,
  engines:'选择新引擎后，确认数据接收方和发送范围。返回可保留原引擎。',
  consent:'阅读数据范围后选择「同意并开启」，或返回保持关闭。',
  off:'开启开关可进入授权说明。关闭后，本地监测和超限提醒照常工作。',
  offline:'进入「连接诊断」，查看网络状态并尝试重新连接。',
  denied:'进入「连接诊断」重新申请临时凭证。授权失败时不发送环境读数。',
  limit:'网络连接仍然正常，新的分析请求需等到额度重置。'
 };
 controls.forEach(button=>button.onclick=()=>{
  const scenario=button.dataset.scenario;
  controls.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
  document.querySelector('#scenario-note').textContent=descriptions[scenario];
  demo.src='../device.html?embed=1&ai-demo='+scenario+'&settings-section='+(['engines','consent'].includes(scenario)?'ai/'+scenario:'ai');
 });
})();
