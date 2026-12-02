const demos=[
 {name:'室内',title:'室内环境',hash:'',design:'home.html',description:'点击任意小卡片，与主参数交换；点击趋势图查看历史数据。'},
 {name:'室外',title:'室外环境',hash:'#outdoor',design:'home.html',description:'点击卡片切换主参数，点击趋势图查看未来 24 小时与未来 7 天预报。'},
 {name:'设置',title:'设备设置',hash:'#settings',design:'settings.html',description:'从简化入口进入完整设置，体验闹钟、规则、补偿及校准流程。'},
 {name:'环境星系',title:'环境星系',hash:'#screensaver',design:'savers.html',description:'内外环境读数随轨道运行。轻触屏幕退出，点击重新载入再次观看。'},
 {name:'环境地平线',title:'环境地平线',hash:'&sky=day&weather=few-clouds#horizon',design:'savers.html',description:'天气天空与室内分层读数结合。轻触屏幕退出。'},
 {name:'翻页时钟',title:'翻页时钟',hash:'#flip',design:'savers.html',description:'每分钟自动翻页，上方显示室外环境，下方显示室内读数。'}
];
let selected=0;
const tabs=document.querySelector('.site-demo-tabs');
function loadDemo(index){selected=index;const demo=demos[index];document.querySelector('#site-demo').src='../device.html?ui=20261202-metric-icons&embed=1&demo='+index+'&load='+Date.now()+demo.hash;document.querySelector('#demo-name').textContent=demo.title;document.querySelector('#demo-description').textContent=demo.description;document.querySelector('#demo-design').href=demo.design;[...tabs.children].forEach((button,i)=>button.setAttribute('aria-pressed',String(i===index)))}
demos.forEach((demo,index)=>{const button=document.createElement('button');button.type='button';button.textContent=demo.name;button.setAttribute('aria-pressed',String(index===0));button.onclick=()=>loadDemo(index);tabs.append(button)});
document.querySelector('#demo-restart').onclick=()=>loadDemo(selected);
