(()=>{
const panel=document.createElement('div');panel.className='horizon-playground';function group(label,key,items){
 const buttons=items.map(([value,name])=>`<button type="button" data-${key}="${value}">${name}</button>`).join('');
 return `<div class="playground-group" role="group" aria-label="${label}"><span>${label}</span>${buttons}</div>`;
}
panel.innerHTML='<div class="playground-title">气象控制台</div><div class="playground-controls">'
 +group('光照','sky',[['auto','自动'],['day','白天'],['night','夜晚']])
 +Object.entries(horizonWeatherGroups).map(([label,items])=>group(label,'weather',items)).join('')+'</div>';
document.querySelector('header').after(panel);
function sync(){const params=new URLSearchParams(location.search);panel.querySelectorAll('button').forEach(b=>{const key=b.dataset.sky?'sky':'weather',value=b.dataset[key],active=(key==='sky'?(params.get('sky')||'auto'):currentCondition(params)[0])===value;b.setAttribute('aria-pressed',String(active))})}
panel.addEventListener('click',e=>{const button=e.target.closest('button');if(!button)return;const url=new URL(location.href);const key=button.dataset.sky?'sky':'weather';url.searchParams.set(key,button.dataset[key]);url.hash='horizon';history.replaceState(null,'',url);showHorizonSaver();sync()});sync();
})();
