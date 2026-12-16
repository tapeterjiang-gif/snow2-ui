(()=>{
// The prototype's sample outdoor data is loaded at page initialization.
const updatedAt=new Date();
function update(){const location=outdoor.querySelector('.outdoor-location-label');if(!location)return;let label=location.querySelector('.outdoor-updated');if(!label){label=document.createElement('time');label.className='outdoor-updated';location.append(label)}const minutes=Math.max(0,Math.floor((Date.now()-updatedAt.getTime())/60000));label.dateTime=updatedAt.toISOString();const elapsed=minutes===0?'刚刚':minutes<60?`${minutes} 分钟前`:minutes<1440?`${Math.floor(minutes/60)} 小时前`:`${updatedAt.getFullYear()}/${updatedAt.getMonth()+1}/${updatedAt.getDate()}`;label.textContent=elapsed+'更新';label.setAttribute('aria-label',`室外数据更新于${elapsed}`)}
new MutationObserver(update).observe(outdoor,{childList:true});update();setInterval(update,60000);
})();
