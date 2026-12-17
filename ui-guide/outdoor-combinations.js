const gallery = document.querySelector('#gallery');
const labels = {aqi:'AQI',pm25:'PM2.5',pm10:'PM10',o3:'O₃',no2:'NO₂',so2:'SO₂',co:'CO',uv:'紫外线'};
const format = n => n.toLocaleString('en-US')+' 个城市 · '+(n*100/5626).toFixed(2)+'%';
const sizes = new ResizeObserver(entries => {
  for(const {target,contentRect} of entries){
    target.firstElementChild.style.transform = 'scale(' + contentRect.width/720 + ')';
  }
});
const resetters = [];
function zoom(article){
  const open = article.classList.toggle('expanded');
  for(const node of document.querySelectorAll('header,.intro,.counts,footer,article')){
    if(node !== article) node.inert = open;
  }
  const button = article.querySelector('.zoom');
  button.title = open ? '关闭放大预览' : '放大预览';
  button.setAttribute('aria-label',button.title + ' · ' + article.querySelector('h2').textContent);
  button.focus({preventScroll:true});
}
for(let n=2;n<=10;n++){
  const rows = combinationsByCount(n);
  const article = document.querySelector('template').content.firstElementChild.cloneNode(true);
  const get = selector => article.querySelector(selector);
  const select = get('select'), frame = get('iframe');
  const title = n+' 项参数';
  article.id = 'count-'+n;
  const shortcut = document.createElement('a');
  shortcut.href = '#'+article.id;
  shortcut.textContent = n;
  shortcut.setAttribute('aria-label',title);
  document.querySelector('.counts').append(shortcut);
  get('h2').textContent = title;
  const cities = rows.reduce((total,row)=>total+(row[1] || 0),0);
  get('.coverage').textContent = cities ? format(cities) : 'AQI 演示';
  get('.zoom').title = '放大预览';
  get('.zoom').setAttribute('aria-label','放大预览 · '+title);
  get('.zoom').onclick = ()=>zoom(article);
  select.setAttribute('aria-label',title+'的附加项组合');
  frame.title = '室外环境 · '+title;
  frame.onload = ()=>frame.contentDocument?.addEventListener('keydown',event=>{
    if(event.key==='Escape' && article.classList.contains('expanded') && !event.defaultPrevented) zoom(article);
  });
  rows.forEach(([ids,count],index)=>{
    const names = Object.keys(labels).filter(id=>ids.includes(id)).map(id=>labels[id]).join(' + ');
    const text = names || '仅温度和相对湿度';
    select.add(new Option(text+'　'+(count===null?'演示':count.toLocaleString('en-US')+' 个城市'),index));
    select.options[index].dataset.names = text;
  });
  article.classList.toggle('only',rows.length===1);
  let revision = 0;
  function show(index){
    const i = (index+rows.length)%rows.length;
    const [ids,count] = rows[i];
    select.selectedIndex = i;
    const name = select.options[i].dataset.names;
    get('label span').textContent = name;
    get('label').title = name;
    get('.detail span').textContent = '组合 '+(i+1)+' / '+rows.length;
    get('.detail span:last-child').textContent = count===null ? 'AQI 演示 · 无城市统计' : format(count);
    // Re-open even the same combination after the user has swapped the primary card.
    const url = new URL('../device.html?ui=20261217-baseline&embed=1&preview='+revision+++'&outdoor-items='+ids.join(',')+'#outdoor',location.href);
    if(frame.isConnected) frame.contentWindow.location.replace(url.href);
    else frame.src = url.href;
  }
  select.onchange = ()=>show(select.selectedIndex);
  get('.previous').onclick = ()=>show(select.selectedIndex-1);
  get('.next').onclick = ()=>show(select.selectedIndex+1);
  sizes.observe(get('.screen'));
  resetters.push(()=>show(0));
  show(0);
  gallery.append(article);
}
document.querySelector('#reset').onclick = ()=>resetters.forEach(reset=>reset());
document.addEventListener('keydown',event=>{
  const article = gallery.querySelector('.expanded');
  if(article && event.key==='Escape') zoom(article);
});

const compact = matchMedia('(max-width:1120px)');
const shortcuts = [...document.querySelectorAll('.counts a')];
function markCount(){
  if(!compact.matches || document.querySelector('article.expanded')) return;
  const current = [...gallery.children].filter(el=>el.getBoundingClientRect().top <= 85);
  for(const link of shortcuts){
    if(current.some(el=>'#'+el.id===link.hash && el.offsetTop===current.at(-1).offsetTop))
      link.setAttribute('aria-current','location');
    else link.removeAttribute('aria-current');
  }
}
window.addEventListener('scroll',markCount,{passive:true});
window.addEventListener('resize',markCount);
markCount();
