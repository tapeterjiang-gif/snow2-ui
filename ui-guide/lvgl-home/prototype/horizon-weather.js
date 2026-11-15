const horizonWeatherGroups = {
 '天空': [['clear','晴','clear'],['few-clouds','少云','cloud'],['cloud','多云','cloud'],['overcast','阴','cloud']],
 '降雨': [['light-rain','小雨','rain',48],['rain','中雨','rain',58],['heavy-rain','大雨','rain',148],['rainstorm','暴雨','rain',246]],
 '雷雨': [['storm','雷阵雨','storm',34],['severe-storm','强雷阵雨','storm',78]],
 '降雪': [['light-snow','小雪','snow',32],['snow','中雪','snow',58],['heavy-snow','大雪','snow',136],['blizzard','暴雪','snow',192]],
 '混合降水': [['sleet','雨夹雪','rain',46],['freezing-rain','冻雨','rain',32]],
 '能见度': [['fog','雾霾','fog'],['dust','沙尘','fog']]
};
const horizonConditions = Object.values(horizonWeatherGroups).flat();
function currentCondition(params) {
 const requested = params.get('weather');
 const condition = requested === 'haze' ? 'fog' : requested;
 return horizonConditions.find(([id])=>id===condition) || horizonConditions[0];
}
// The prototype defaults to clear weather. Query options preview other conditions.
window.mountHorizonWeather=function(root){
 const params=new URLSearchParams(location.search);
 const [condition,,weather,count=0]=currentCondition(params);
 root.dataset.condition=condition;
 function update(){const hour=new Date().getHours(),night=params.get('sky')==='night'||(params.get('sky')!=='day'&&(hour<6||hour>=18));root.dataset.sky=night?'night':'day';root.dataset.weather=weather;}
 const fork = 'M542 -5 L519 31 524 39 500 64 508 67 480 99 485 105 451 140 456 142 422 183';
 const branches = 'M522 38 L543 48 549 62 567 69 M502 63 L483 67 477 78 458 86 M481 99 L500 111 503 129 518 142 M451 140 L433 144 425 157 409 161';
 const distant = 'M349 -4 L330 20 334 25 310 48 317 51 287 85 293 86 263 118 M312 48 L292 46 277 58';
 // A repeatable distribution keeps the downpour organic across preview switches.
 function scatter(index, salt) {
  const sample = Math.sin(index * 127.1 + salt * 311.7) * 43758.5453;
  return sample - Math.floor(sample);
 }
 function rainDepth(index) {
  if (condition !== 'rainstorm') return '';
  const depth = scatter(index, 1);
  return `--drop-length:${4.8 + depth * 5.4}cqw;--drop-width:${0.21 + depth * 0.19}cqw;--drop-alpha:${0.55 + depth * 0.43};--fall:${1.32 - depth * 0.63}s;--phase:${-scatter(index, 2) * 3}s;`;
 }
 const scene=document.createElement('div');scene.className='horizon-atmosphere';scene.setAttribute('aria-hidden','true');scene.innerHTML=`<div class="sky-clear-light"><i></i><i></i><i></i></div><div class="sky-sun-dust">${Array.from({length:12},(_,i)=>`<i style="left:${(i*37+17)%100}%;top:${(i*23+11)%85}%;animation-delay:${-i*1.3}s"></i>`).join('')}</div><div class="sky-lightning"></div><svg class="sky-lightning-bolt" viewBox="0 0 720 300" preserveAspectRatio="none"><path class="bolt-glow" d="${fork}"/><path class="bolt-core" d="${fork}"/><path class="bolt-branches" d="${branches}"/>${condition==='severe-storm'?`<path class="bolt-distant" d="${distant}"/>`:''}</svg><div class="sky-fog-bank"><i></i><i></i><i></i><i></i></div><div class="sky-sun"></div><div class="sky-moon"></div><div class="sky-stars">${Array.from({length:28},(_,i)=>`<i style="left:${(i*37+13)%100}%;top:${(i*19+5)%60}%;--delay:${-i*.7}s;opacity:${.15+(i%4)*.08}"></i>`).join('')}</div><div class="sky-cloud sky-cloud-one"></div><div class="sky-cloud sky-cloud-two"></div><div class="sky-cloud sky-cloud-three"></div><div class="sky-precipitation">${Array.from({length:count},(_,i)=>`<i style="${rainDepth(i)}left:${(i*61.8034+9)%100}%;--delay:${-i*.29}s;--speed:${(1.1+(i%7)*.17)/(0.8+count/110)}s;--snow-speed:${(6+(i%5))/(0.8+Math.min(count,136)/110)}s"></i>`).join('')}</div>`;if (condition === 'dust') {
 const grains = document.createElement('div');
 grains.className = 'horizon-dust-grains';
 scene.append(grains);
 }
 root.querySelector('.horizon-sky').after(scene);update();const timer=setInterval(update,60000);return()=>clearInterval(timer)
};
