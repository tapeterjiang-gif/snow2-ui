(()=>{
const link=document.createElement('link');link.rel='stylesheet';link.href='reading-insight.css?v=13';document.head.append(link);
const root=document.createElement('section');root.id='reading-insight';root.hidden=true;root.tabIndex=-1;root.setAttribute('role','dialog');root.setAttribute('aria-modal','true');root.setAttribute('aria-labelledby','insight-title');document.querySelector('.screen').append(root);
let metric,scope,model,previousFocus;
const fmt=v=>Number(v.toFixed(metric.id==='hcho'?5:metric.id==='temperature'||metric.id==='humidity'&&scope==='outdoor'||metric.id==='co'||metric.id==='pm25'&&model.g.period==='NowCast'?1:0)).toString();
// Qingping environment_rating 5204b56, zh-Hans aqi_hj and hj_633_2026 (Apache-2.0).
const chinaAqi={
  "name": "中国 AQI",
  "description": "中国的空气质量指数（HJ 633—2026）把室外空气质量分为六档，从“优”到“严重污染”。数值越高，空气污染越重。",
  "unknown": "目前没有可用的中国 AQI 数据。",
  "unknownAdvice": "目前还无法判断室外空气质量。出门前，请查看当地监测站最新发布的 AQI。",
  "adviceByLevel": [
    "当前适合户外活动。散步、骑车或跑步都可以照常安排。",
    "目前大多数人可以照常外出。如果你对空气污染特别敏感，建议缩短在户外停留的时间。",
    "目前建议儿童、青少年、老人和有心肺疾病的人缩短户外运动时间，放慢节奏，比如把长跑换成散步。",
    "目前建议大家减少户外运动。孩子、老人和有心肺疾病的人应避免长时间或剧烈的户外运动。",
    "当前请减少户外运动。孩子、老人和有心肺疾病的人应留在室内，暂停户外锻炼。",
    "当前请避免户外活动，留意当地预警。孩子、老人和患病的人应留在室内，尽量少做费力的事。"
  ],
  "standard": "HJ 633—2026",
  "standardText": "中国用 AQI 报告室外空气质量。这项标准规定了如何根据颗粒物、臭氧等污染物的浓度计算指数，并为从“优”到“严重污染”的六个等级提供户外活动建议。"
};
// Qingping environment_rating 2ebc1f9, zh-Hans metrics.outdoor_* (Apache-2.0).
const outdoorClimateCopy={
  "temperature": {
    "name": "室外气温",
    "description": "室外气温表示户外空气的冷热程度。这里参考中国气象局和日本气象厅的资料，将当前气温分为 12 档。各地全年使用相同的温度界限。",
    "reason": "读数直接按摄氏度分档，达到分界值就进入较暖一档。风、日晒和湿度会影响体感。出门前也请留意当地气象预警。",
    "tips": [
      "当前室外酷寒，尽量缩短在户外停留的时间，出门前确认沿途有可以取暖的地方。",
      "目前室外严寒，外出时注意防风，戴好帽子和手套，遮护耳朵和面部。",
      "当前气温很低，出门可多穿一层保暖衣物，长时间在外时留出取暖的时间。",
      "当前气温低于冰点，出门注意保暖，走过湿滑或背阴路面时留意结冰。",
      "目前室外偏冷，带件挡风的外套，早晚在外等车时尤其用得上。",
      "当前天气凉爽，步行时可以穿件薄外套，活动起来后再按需增减。",
      "目前气温温和，出门可穿方便增减的衣物，起风时多留意体感变化。",
      "当前室外温暖，轻便衣着通常就够了。若在阳光下久留，也要留意紫外线指数。",
      "目前气温偏热，外出时可穿透气衣物，带上饮用水，走路尽量选阴凉处。",
      "当前室外炎热，记得补水，户外活动时多安排几次阴凉处休息。",
      "目前室外酷热，尽量把费力的户外活动安排在较凉快的时段，留意当地预警。",
      "当前气温极高，尽量留在凉爽处，推迟不必要的户外活动，并留意当地高温预警。"
    ]
  },
  "humidity": {
    "name": "室外相对湿度",
    "description": "室外相对湿度表示当前气温下空气接近水汽饱和的程度。参考日本气象厅的用语，以 50% 和 80% 为分界，将两者之间的湿度标为“适中”。",
    "reason": "相同的湿度，清晨和午后的感受可能很不一样。判断是否闷热时，请结合气温和露点一起看。",
    "tips": [
      "当前室外空气较干。如果气温升高，即使空气中的水汽没有减少，相对湿度也可能继续下降。",
      "当前室外湿度适中。若准备长时间在户外活动，可以再看看气温和风速，了解实际体感。",
      "当前室外湿度较高。天气炎热时，汗水不容易蒸发，活动时可以多在阴凉处休息。天气凉时，湿度高也可能并不闷热。"
    ]
  }
};
// environment_rating 71b8c59, outdoor_pm25 and outdoor_pm10 (Apache-2.0).
const outdoorParticleCopy={
  "pm25": {
    "name": "室外 PM2.5",
    "description": "PM2.5 是直径不超过 2.5 微米的细颗粒物。车辆排放、燃烧产生的烟雾和大气中的化学反应都可能让室外浓度升高。",
    "reason": "出门或开窗前，看看附近站点的读数和过去一小时的变化。遇到烟雾时，沿途的浓度可能比站点读数高。",
    "tips": [
      "当前细颗粒物浓度较低。安排户外活动时，可以再看看当地 AQI 和天气。",
      "当前细颗粒物浓度略有升高。步行或骑行时，可选车流较少的路线。",
      "当前细颗粒物浓度处于中等水平。准备长时间运动时，先看看最近几小时的变化。",
      "当前细颗粒物浓度偏高。可以缩短户外运动时间，避开车流密集或有烟雾的路段。",
      "当前细颗粒物浓度很高。尽量把运动安排在空气较好的室内，并留意当地空气质量提示。",
      "当前细颗粒物浓度已达最高档。请暂缓户外运动，查看当地预警，等空气改善后再安排。"
    ],
    "graphic": [
      "#4ADE80",
      "#A3E635",
      "#DAD621",
      "#FB923C",
      "#F87171",
      "#C084FC"
    ]
  },
  "pm10": {
    "name": "室外 PM10",
    "description": "PM10 是直径不超过 10 微米的可吸入颗粒物，也包括 PM2.5。道路扬尘、施工和沙尘天气都可能让读数升高。",
    "reason": "如果 PM10 明显升高而 PM2.5 变化不大，可能有较粗的颗粒物增多。可以留意附近的施工、风向和扬尘情况。",
    "tips": [
      "当前可吸入颗粒物浓度较低。出行前可以再看看风力和沙尘预报。",
      "当前可吸入颗粒物浓度略有升高。经过施工路段时，尽量避开扬尘。",
      "当前可吸入颗粒物浓度处于中等水平。风大时，可选择铺装路面，远离容易起尘的空地。",
      "当前可吸入颗粒物浓度偏高。建议缩短户外运动时间，绕开工地和扬尘明显的道路。",
      "当前可吸入颗粒物浓度很高。尽量减少在户外停留，留意当地沙尘和空气质量提示。",
      "当前可吸入颗粒物浓度已达最高档。请暂缓户外活动，按照当地预警安排出行。"
    ],
    "graphic": [
      "#4ADE80",
      "#A3E635",
      "#DAD621",
      "#FB923C",
      "#F87171",
      "#C084FC"
    ]
  }
};
function scheme(m,s){
 if(s==='outdoor'&&(m.level===-1||m.value==null||String(m.value).trim()===''||!Number.isFinite(Number(m.value))||outdoorGrades[m.id]?.index(Number(m.value))===-1))return {missing:true,g:{names:['未知'],colors:['#64748B'],index:()=>0},static:true,source:m.id==='aqi'?chinaAqi.standard:outdoorGrades[m.id]?.standard||'室外数据服务',detail:'暂时没有有效数据，请查看数据来源和更新时间。'};
 if(m.level===-1)return {g:{names:['未知'],colors:['#64748B'],index:()=>0},static:true,recommended:'—',source:m.id==='co2'?'德国 UBA 2008 CO₂ 指导值':'Sensirion VOC Index',detail:'数据积累中'};

 if(s==='outdoor'&&outdoorClimateCopy[m.id]){
   const g=outdoorGrades[m.id],temp=m.id==='temperature',value=Number(m.value);
   return {g,edges:g.edges,source:g.standard,copy:outdoorClimateCopy[m.id],
     start:temp?Math.min(-40,Math.floor(value)):0,end:temp?Math.max(50,Math.ceil(value)):100,
     recommended:temp?'气温 12 档':'湿度 3 档'};
 }
 if(m.id==='etvoc')return {g:grading.etvoc,edges:grading.etvoc.edges,start:1,end:500,recommended:'1–150 · 正常',source:'Sensirion VOC Index',detail:'指数以近期典型水平为基准，100 附近表示接近背景水平。烹饪、清洁或香氛可能使指数升高。它不能用于判断绝对浓度是否达标。'};
 if(s==='outdoor'&&['o3','so2','co','no2','uv'].includes(m.id)){
   const g=outdoorGrades[m.id],uv=m.id==='uv';
   return {g,edges:g.edges,end:uv?13:g.edges.at(-1)*1.25,recommended:uv?'0–2 · 低':'首档 ≤ '+g.edges[0]+' '+m.unit,source:g.standard,
     detail:uv?'当前紫外线指数按最近整数分级，与当日最大值分开显示。':'按最近一小时的平均浓度分级。该读数是单项污染物浓度，与空气质量指数 AQI 分开显示。'};
 }
 if(s==='outdoor'&&isPM(m)){
   const g=outdoorGrades[m.id],copy=outdoorParticleCopy[m.id];
   return {g,copy,edges:g.edges,end:g.edges.at(-1)*1.3,source:g.standard,
     recommended:'首档 ≤ '+g.edges[0]+' '+m.unit};
 }
 if(s==='indoor'){
 const g=grading[m.id];if(m.id==='temperature')return {g,static:true,recommended:'需结合 PMV 综合计算',source:'PMV 七点冷热感',detail:'冷热感还与辐射温度、风速、活动量和衣着有关。当前为演示状态，不能仅用温度判断舒适度。'};
 const maximum={co2:4000,humidity:100,pm25:1000,pm10:1500,hcho:2,noise:100}[m.id];
 const edges=g.edges||[];if(!g.edges)for(let grade=0;grade<g.names.length-1;grade++){let a=0,b=maximum;for(let i=0;i<50;i++){const mid=(a+b)/2;if(g.index(mid)<=grade)a=mid;else b=mid}edges.push(Number(((a+b)/2).toPrecision(7)))}
 const end=m.id==='co2'?3000:m.id==='humidity'?100:m.id==='noise'?80:edges.at(-1)*1.3;
 const recommended=m.id==='co2'?'< 1000 ppm':m.id==='humidity'?`${edges[0]}–${edges[1]} %RH`:m.id==='hcho'?`≤ ${edges[2]} mg/m³`:m.id==='noise'?`≤ ${edges[0]} dB(A) · ${edges[0]===30?'睡眠':'住宅'}场景`:`首档 ≤ ${edges[0]} ${m.unit}`;
 const detail={co2:'CO₂ 是通风状况的参考。人员增加或通风不足时读数容易升高，可结合变化趋势安排通风。',humidity:'偏干或偏湿时，可通过加湿、除湿或通风调节。湿度提示不能代替完整的建筑防霉判断。',pm25:'细颗粒物可受室外污染、烹饪和扬尘影响。可结合室外空气状况选择通风或净化。',pm10:'可吸入颗粒物常受扬尘等影响。可减少扬尘，并结合室外空气状况安排通风。',hcho:'当前使用所选参考浓度进行产品六档映射，六档并非标准原有分级；达标评价还需符合标准规定的采样时长。',noise:'瞬时读数用于了解声音变化。正式评价需结合测量时段、持续时间及对应的等效声级。'}[m.id];
 return {g,edges,end,recommended,source:m.id==='co2'?'德国 UBA 2008 CO₂ 指导值':g.standard,detail};
 }
 if(m.id==='aqi')return {g:aqiGrade,edges:aqiGrade.edges,end:500,recommended:'0–50 · 优',source:chinaAqi.standard};
 return {g:{names:[m.rating],colors:[m.color],index:()=>0},static:true,recommended:'以天气服务发布的分级为准',source:'室外天气服务 · 演示数据',detail:m.id==='temperature'?'室外温度帮助了解冷热变化，体感还受风、湿度和日照影响。此处为演示天气状态。':'室外污染物的评级需结合数据源采用的标准和统计时段。当前展示天气服务的演示等级，不套用室内评级标准。'};
}
// Qingping guide graphic colours are brighter than the status colours on black.
const graphics={"#64748B": "#94A3B8", "#16A34A": "#4ADE80", "#CA8A04": "#FACC15", "#EA580C": "#FB923C", "#DC2626": "#F87171", "#7E22CE": "#C084FC", "#9F1239": "#FB7185", "#1D4ED8": "#60A5FA", "#0284C7": "#38BDF8", "#0891B2": "#22D3EE", "#D97706": "#FBBF24", "#A59408": "#DAD621", "#65A30D": "#A3E635", "#475569": "#94A3B8", "#6366F1": "#818CF8", "#0D9488": "#2DD4BF", "#289500": "#289500", "#F7E400": "#F7E400", "#F85900": "#F85900", "#D8001D": "#D8001D", "#6B49C8": "#6B49C8"};
const ink=color=>graphics[color]||color;
const stops=()=>[model.start||0,...model.edges,model.end];
function position(v){
 if(metric.id==='humidity')return Math.max(0,Math.min(100,v));
 const points=stops();
 if(v>=model.end)return 100;
 const i=Math.max(0,points.findIndex((end,j)=>j>0&&v<=end)-1);
 return Math.max(0,(i+(v-points[i])/(points[i+1]-points[i]))/model.g.names.length*100);
}
function valueAt(fraction){
 if(metric.id==='humidity')return 100*fraction;
 if(fraction>=1)return model.end;
 const points=stops(),scaled=Math.max(0,fraction)*model.g.names.length;
 const i=Math.floor(scaled);
 return points[i]+(points[i+1]-points[i])*(scaled-i);
}
function close(){pull=null;root.hidden=true;previousFocus?.focus({preventScroll:true})}
// Qingping environment_rating, zh-Hans.json → metrics.*.advice (关注原因).
// https://tapeterjiang-gif.github.io/environment_rating/downloads/environment-copy-web.zip
// Apache-2.0, see assets/environment-copy-LICENSE.txt. Keys mapped to device IDs.
const focusReasons={
  "temperature": "感觉冷或热时，可以先从衣着、空调和风扇做小幅调整，等一会儿再看体感是否改善。每个人的舒适点不同，不必为了追求“中性”反复调节。",
  "humidity": "空气偏干时，可以适当加湿；偏湿时，先看看浴室、晾衣或漏水是否带来水汽，再考虑排风或除湿。室外也很潮湿时，开窗未必能降湿。",
  "co2": "CO₂ 偏高通常提示通风不足。室外空气合适时，可以开窗或开启新风；开门也可能改善空气流通，但仍要有新鲜空气补入。人越多、门窗关闭越久，越值得留意。",
  "pm25": "做饭、点香或吸烟后读数升高，可以先减少烟雾来源、打开油烟机，或开启颗粒物净化设备。准备开窗前，先看看室外空气；外面污染较重时，开窗可能把颗粒物带进来。",
  "pm10": "打扫、走动或扬尘天气都可能让 PM10 升高。可以用湿擦代替干扫，减少室内扬尘，并检查过滤设备；室外沙尘较大时，先减少开窗。",
  "hcho": "新家具或装修材料可能持续释放甲醛。读数偏高时，先找来源，并在室外空气合适时通风；如果持续偏高，可以安排专业检测。只闻不到气味，不能说明甲醛已经降低。",
  "noise": "如果声音影响了专注或休息，可以先关小音量、移动发声设备，或去更安静的位置。睡眠时段会自动采用更严格的噪声分档。",
  "o3": "臭氧偏高时，可以把跑步、骑行等较费力的户外活动改到预报较低的时段，或缩短活动时间。开窗前也看看室外臭氧情况，不要仅靠“空气闻起来清新”来判断。",
  "no2": "当前 NO₂ 偏高时，可减少在繁忙道路附近停留，结合当地提示调整户外活动。通风前先确认室外空气情况。",
  "so2": "室外 SO₂ 偏高时，可以少在污染较重的地方停留，把户外活动改到空气较好的时段。是否通风也要结合室外读数，浓度高时不要盲目开窗。",
  "co": "这里的分档用于室外空气质量提示。如果一氧化碳报警器响起，或怀疑附近存在燃烧泄漏，应立即离开可疑环境并寻求当地应急帮助，不要等评级变化，也不要只靠开窗处理。",
  "etvoc": "默认算法将过去约 24 小时的典型水平记为 100。即使背景浓度持续偏高，指数也可能回到 100 附近，因此不能据此判断浓度是否达标。",
  "aqi": "准备出门时，看当地最新的 AQI。安排明天的户外活动时，可以先看预报，出发前再确认一次。",
  "uv": "出门前看看紫外线指数，准备遮阳帽、衣物或防晒用品；指数较高时，可以多走阴凉处，减少正午暴晒。天气凉爽或有云，也不一定代表紫外线很低。"
};
// environment_rating 8a3e5ed · zh-Hans metrics.co2.ratings (Apache-2.0).
const co2Tips={
  "未知": [
    "当前暂无可信读数。",
    "当前暂无可信读数。"
  ],
  "好": [
    "保持当前通风习惯",
    "当前 CO₂ 浓度较低，保持现有通风习惯即可。房间里的人多起来，或门窗长时间关闭时，可以再看看读数。"
  ],
  "中等": [
    "建议适当增加通风",
    "当前 CO₂ 浓度偏高，建议适当增加通风。室外空气合适时，可以开窗或开启新风，过一会儿再看看读数是否回落。"
  ],
  "差": [
    "建议尽快加强通风",
    "当前 CO₂ 浓度较高，建议尽快加强通风。如果房间里人多，可以分散到其他房间，换气后再看看读数是否下降。"
  ]
};
function advice(idx){
 const id=metric.id;
 if(id==='co2')return co2Tips[model.g.names[idx]]||co2Tips['未知'];
 if(id==='aqi')return [model.g.names[idx],metric.level===-1?chinaAqi.unknownAdvice:chinaAqi.adviceByLevel[idx]];
 if(metric.level===-1)return ['等待有效读数',scope==='outdoor'?'请查看当地数据的更新时间，等待下一次有效读数。':'数据积累中'];
 if(scope==='outdoor')return [model.g.names[idx],outdoorAdvice(idx)];
 if(id==='temperature')return ['结合体感调节室温','如果感觉偏冷或偏热，可以先调整衣着或风速，再观察体感变化。'];
 if(id==='humidity')return {
  '偏干':['空气偏干','可适当加湿。留意湿度变化，接近适宜区间时调低加湿量。'],
  '适宜':['湿度适宜','可以保持现有的通风和加湿习惯。'],
  '略湿':['湿度略高','先观察湿度是否持续上升，洗浴、做饭后可加强排风。'],
  '偏湿':['建议适当除湿','室外较干时可开窗换气，也可使用除湿设备。留意窗边和墙角是否结露。']
 }[model.g.names[idx]];
 if(id==='noise')return [['环境安静','能听到的背景声较轻。可继续观察较长时段的平均声级。'],['留意背景声','如果影响休息，可以先调低设备音量或关上临街的窗户。'],['环境较嘈杂','可以关小音量或远离声源。短暂响声也会抬高读数，留意声音持续了多久。'],['建议降低噪声','优先降低声源音量，或换到安静些的位置。长时间的影响需结合等效声级判断。']][idx];
 if(id==='etvoc')return [['接近近期背景水平','保持日常通风。'],['留意近期变化','烹饪、清洁或使用香氛后，指数可能短时升高。可以加强换气，观察是否回落。'],['建议排查挥发源','先暂停使用有明显气味的产品，适当通风并观察读数。'],['建议加强通风','尽量移开挥发源，增加新风。持续偏高时，检查近期添置的家具或装修材料。']][idx];
 if(id==='hcho')return [idx<=2?'读数在参考范围内':'读数高于参考浓度',idx<=2?'甲醛会随温度和通风变化。可结合最近 '+model.g.minutes+' 分钟的平均值，观察读数是否持续升高。':'适当增加新风，排查家具和装修材料等释放源。'];
 return [idx<2?'颗粒物浓度较低':idx===2?'留意颗粒物变化':'建议减少颗粒物来源',idx<2?'维持日常清洁即可。开窗前可对照室外的颗粒物读数，选择合适的通风时间。':id==='pm25'?'烹饪时打开油烟机，减少室内烟雾。室外污染较重时可使用空气净化器。':'打扫、走动或室外扬尘都可能带来粗颗粒物。可以湿式清洁，减少扬尘。'];
}
// Snow 2 outdoor adaptations of environment_rating, zh-Hans metrics and ratings.
// Always interpret the actual sample. The slider changes only the preview.
function outdoorAdvice(idx){
 const {id}=metric;
 if(model.copy)return model.copy.tips[idx];
 if(id==='uv')return [
   '若要在外停留较久，出门前可再查看当天的峰值。',
   '外出时带上帽子和防晒用品，长时间停留可选择阴凉处。',
   '外出做好防晒，正午尽量避免长时间暴晒。',
   '尽量避开正午，外出时用衣物遮挡并涂抹防晒霜。',
   '尽量缩短户外停留时间，选择有遮蔽的路线并做好防晒。'
 ][idx];
 const action={


   o3:'跑步或骑行可改到臭氧浓度较低的时段。',
   no2:'尽量少在车流密集的路边停留，步行可选择远离主干道的路线。',
   so2:'尽量避开污染较重的区域，开窗前先确认室外浓度是否回落。',
   co:'若一氧化碳报警器响起，立即离开可疑环境并寻求当地应急帮助，不要等待室外评级变化。'
 }[id];
 const status=[
   '可保持日常安排，继续观察变化。',
   '可留意附近的污染来源和后续读数。',
   '可结合当地空气质量提示调整出行或通风时间。',
   '建议减少在污染较重区域的停留时间。',
   '尽量减少接触，并留意当地预警。',
   '优先离开污染较重的位置，关注当地预警。'
 ][idx];
 return status+(idx===0&&id!=='co'?'':action);
}
// https://tapeterjiang-gif.github.io/environment_rating/downloads/icons.zip (icons.json)
// AQI shares its glyph across standards and follows the current grade.
const metricIconFiles={"temperature": "outdoor-temperature", "humidity": "outdoor-humidity", "pm25": "pm", "pm10": "pm", "o3": "o3", "so2": "so2", "co": "co", "no2": "no2", "uv": "uv-index", "etvoc": "speed"};
function metricIcon(id){
 const file=metricIconFiles[id]||id;
 return `<span class="insight-icon" aria-hidden="true"><i style="--icon:url(assets/icons/environment-rating/${file}.svg?v=5204b56)"></i></span>`;
}
// Shared guide descriptions. Each scene keeps its own grading and advice.
const climateDescriptions={
  "temperature": "温度表示空气的冷热程度，但体感还受湿度、风速、衣着和活动量影响。本项目结合这些条件计算 PMV，以七档描述冷热感，不按温度读数直接分档。",
  "humidity": "相对湿度表示当前温度下，空气中的水汽量相对于饱和状态的百分比。过干可能带来干燥感，持续潮湿则有利于霉菌生长。保持在所选参考范围内，有助于兼顾舒适与防潮。"
};
function backgroundText(){
 const id=metric.id;
 if(id==='aqi')return metric.level===-1?chinaAqi.unknown:chinaAqi.description;
 if(metric.level===-1)return scope==='outdoor'?'当前暂无可信的室外读数。':'请等待传感器或数据源提供有效读数。';
 if(model.copy)return model.copy.description;
 if(climateDescriptions[id])return climateDescriptions[id];
 if(scope==='outdoor')return {


   uv:'紫外线指数反映太阳紫外线对皮肤和眼睛的潜在影响。天空的明暗不能代表紫外线强弱。这里显示当前指数，全天峰值可能更高。',
   o3:'这里显示近地面臭氧的浓度。阳光会促使空气中的其他污染物发生反应，生成臭氧，因此晴朗的午后浓度可能较高。',
   no2:'二氧化氮常来自车辆尾气和燃料燃烧。繁忙道路附近的浓度会随车流和风向变化。',
   so2:'二氧化硫主要来自含硫燃料燃烧和部分工业排放。风向和排放量都会影响当地浓度。',
   co:'一氧化碳是燃料不完全燃烧时可能产生的无色无味气体。室外平均浓度无法反映室内泄漏风险，也不能替代专用报警器。'
 }[id];

 return {
   co2:'二氧化碳会随人员呼吸在室内积累，可用来观察通风是否充足。浓度持续升高时，可考虑增加新风；它不能代表所有空气污染物，也不能代替一氧化碳报警。',

   pm25:'PM2.5 是细颗粒物。烹饪、燃烧和室外污染都可能让读数升高，判断时还要留意高值持续了多久。',
   pm10:'PM10 包括细颗粒物和较粗的可吸入颗粒物。扬尘、清扫和室外空气变化都可能影响读数。',
   etvoc:'使用清洁剂、香氛或烹饪时，挥发性有机物可能增加。指数反映相对近期背景的变化，适合观察升高和回落的过程。',
   hcho:'家具、板材和装修材料可能释放甲醛。室温升高或通风减少时，室内浓度可能上升。',
   noise:'短促的声音也会使读数突然升高。判断环境是否安静，可结合声音持续时间和休息时段一起观察。',
 }[id];
}
function standardText(){
 const {id}=metric,{g,edges}=model;
 if(id==='aqi')return chinaAqi.standardText;
 if(metric.level===-1)return model.detail;
 if(scope==='outdoor'){
   if(id==='temperature')return '青萍参考中国气象局的寒冷等级和高温预警界限，以及日本气象厅的预报分色和气温用语，按当前气温分档。达到 35°C 或 40°C 不代表当地已发布高温预警。';
   if(id==='humidity')return '青萍参考日本气象厅的气象预报用语，将低于 50% 的相对湿度标为干燥，达到 50% 但低于 80% 标为适中，达到 80% 标为潮湿。此评级仅描述室外湿度。';
   if(id==='uv')return '世界卫生组织的全球太阳紫外线指数分为低、中、高、很高和极高五档。当前指数按最接近的整数分级。';
   if(isPM(metric))return '当前评级按室外 '+metric.name+' 浓度判断，和当地 AQI 分开显示。'+(g.period==='NowCast'?'美国 EPA 的 NowCast 使用最近 12 个完整小时的加权浓度。':'时段评级采用上一完整小时的平均浓度。')+(g.standard==='欧洲 EEA'?'昨日均值仅供参考。':'昨日评级采用自然日均值。');
   return '依据中国 HJ 633—2026 的浓度分界，按最近一小时的平均浓度评级。小时值和日均值不能混用，单项浓度也不能直接当作 AQI。';
 }
 if(id==='humidity')return edges.length===3
   ?'美国 EPA 建议将室内相对湿度保持在 30% 至 50%。高于 50% 但未到 60% 时提示略湿，达到 60% 时提示偏湿。'
   :'德国联邦环境署从住宅通风与防潮出发，建议室内相对湿度保持在 40% 至 60%。低于这个范围提示偏干，高于这个范围提示偏湿。';
 if(id==='co2')return '德国联邦环境署（UBA）以 1000 ppm 和 2000 ppm 为分界，帮助判断室内通风是否充足。本项目将 CO₂ 浓度分为“好”“中等”“差”三档，并为每一档提供通风建议。';
 if(isPM(metric))return g.standard+'对 PM2.5 和 PM10 分别设定浓度分界值。'+(g.period==='NowCast'?'时段评级采用最近 12 个完整小时的加权浓度，最近 3 小时至少需要 2 个有效小时。':'实时评级使用当前浓度，小时评级使用该时段的平均浓度。');
 if(id==='noise')return '当前采用'+(edges[0]===30?'睡眠':'住宅')+'场景，安静档上限为 '+edges[0]+' dB(A)。瞬间读数仅供参考，评价持续噪声时还需考虑对应时段的等效声级。';
 return model.detail;
}
function scaleHTML(idx){
 const {g}=model;
 if(model.static)return g.names.length===1?'':`<div class="insight-static">${g.names.map((name,i)=>`<span class="${i===idx?'active':''}" style="--band:${ink(g.colors[i])}">${name}</span>`).join('')}</div>`;
 const values=stops();
 return `<div class="insight-track" role="slider" tabindex="0" aria-label="探索${metric.name}评级" aria-valuemin="${model.start||0}" aria-valuemax="${model.end}">
   <div class="insight-bands">${g.colors.map((color,i)=>`<span style="background:${model.copy?.graphic?.[i]??g.graphic?.[i]??ink(color)};width:${position(values[i+1])-position(values[i])}%"></span>`).join('')}</div>
   <span class="insight-thumb"></span>
   ${values.slice(0,-1).map(v=>`<span class="insight-tick" style="left:${position(v)}%">${v}</span>`).join('')}
 </div>`;
}
function update(v,preview=false){
 if(preview)v=Math.max(model.start||0,Number(fmt(v)));
 const {g}=model,i=g.index(v),tone=g.colors[i]||'#64748B';
 const sheet=root.querySelector('.insight-sheet');
 sheet.classList.toggle('is-unrated',metric.level===-1||!g.names[i]||g.names[i]==='未知');
 sheet.style.setProperty('--tone',tone);
 sheet.style.setProperty('--ink',model.copy?.graphic?.[i]??g.graphic?.[i]??ink(tone));
 root.classList.toggle('is-exploring',preview);
 const number=preview?fmt(v):metric.value;
 const text=number+(metric.unit?' '+metric.unit:'');
 const grade=g.names[i]||'未知';
 sheet.querySelector('.insight-number strong').textContent=number;
 sheet.querySelector('.insight-grade').textContent=grade;
 const track=sheet.querySelector('.insight-track');
 if(track){
   track.style.setProperty('--position',position(v)+'%');
   track.setAttribute('aria-valuenow',fmt(v));
   track.setAttribute('aria-valuetext',text+'，'+grade);
 }
}
function outdoorParticlePeriods(m){
 const g=outdoorGrades[m.id],nowcast=g.period==='NowCast';
 // Only this outdoor metric's minute history may be used. Never substitute indoor or live data.
 const rows=[[nowcast?'NowCast':'上一完整小时',g.period],[g.standard==='欧洲 EEA'?'昨日均值（参考）':'昨日均值','day']];
 return rows.map(([label,period])=>{
   const mean=periodMean(m.id,m.minutes??[],m.endMinute??0,period);
   const reference=period==='day'&&g.standard==='欧洲 EEA';
   const value=mean===null?'数据积累中':Number(g.concentration(mean).toFixed(2))+' '+m.unit+
     (reference?'':' · '+g.names[g.index(mean)]);
   return `<div class="insight-source-row" role="listitem"><span>${label}</span><b>${value}</b></div>`;
 }).join('');
}
window.addEventListener('snow-noise-change',()=>{
 if(root.hidden||metric?.id!=='noise')return;
 const offset=root.querySelector('.insight-scroll').scrollTop;
 const focus=previousFocus;
 window.openReadingInsight(metric,scope);
 previousFocus=focus;
 root.querySelector('.insight-scroll').scrollTop=offset;
});
window.openReadingInsight=(m,s='indoor')=>{
 if(s==='indoor'&&sensorStarts.has(m.id))return;
 previousFocus=document.activeElement;scope=s;model=scheme(m,s);
 if(model.missing)m={...m,level:-1,value:'—'};
 metric=m;
 const value=Number(m.value),g=model.g,idx=g.index(value);
 const scale=scaleHTML(idx);
 const [summary,detail]=advice(idx);
 const ref=['pm25','pm10','o3','no2','so2','co','etvoc','aqi','uv'].includes(m.id);
 const caption=s==='outdoor'&&outdoorClimateCopy[m.id]?'分级参考':m.id==='temperature'?'评级方式':m.id==='hcho'?'参考浓度':ref?'分级参考':'建议区间';
 const basis=model.static?(s==='indoor'?'PMV 七点标尺':'天气服务'):model.recommended;
 root.innerHTML=`<div class="insight-sheet">
   <div class="insight-header"><div class="insight-grabber" aria-hidden="true"></div></div>
   <div class="insight-scroll" tabindex="0" role="region" aria-label="读数解读内容，可上下滚动">
     <div class="insight-card">
       <div class="insight-title" id="insight-title">${metricIcon(m.id)}<span>${m.id==='aqi'?chinaAqi.name:s==='outdoor'?(outdoorClimateCopy[m.id]||outdoorParticleCopy[m.id])?.name??m.name:m.name}</span><span class="insight-grade">${g.names[idx]}</span></div>
       <div class="insight-reading">
         <div class="insight-number"><strong>${m.value}</strong><span>${m.unit}</span></div>
         <div class="insight-recommend"><span>${caption}：</span><b></b></div>
       </div>
     </div>
     ${scale?`<div class="insight-scale"><h3>评级状态</h3>${scale}</div>`:''}
     <div class="insight-explanation"><h3>${m.id==='co2'&&m.level!==-1?summary:'建议'}</h3><p>${detail}</p></div>
     <p class="insight-description">${backgroundText()}</p>
     <p class="insight-reason">${model.copy?.reason??(model.missing?'':focusReasons[m.id])}</p>
     <div class="insight-source" role="list" aria-label="参考标准">
       <div class="insight-source-row" role="listitem"><span>参考标准</span><b>${model.source}</b></div>
     </div>
     <p class="insight-standard"></p>
   </div></div>`;
 root.querySelector('.insight-recommend b').textContent=m.level===-1?'—':basis;
 root.querySelector('.insight-standard').textContent=standardText();
 update(value);
 if(s==='outdoor'&&isPM(m)){
   root.querySelector('.insight-source').insertAdjacentHTML('afterbegin',outdoorParticlePeriods(m));
 }
 if(s==='indoor'&&(isPM(m)||m.id==='hcho')){
   const g=grading[m.id],period=g.period||'最近 '+g.minutes+' 分钟';
   // The demo has no live stream. Expand its completed hourly buckets into minute samples.
   const samples=m.minutes??indoorHistory[m.id].trend.slice(0,8).flatMap(v=>Array(60).fill(v));
   const mean=periodMean(m.id,samples,m.endMinute??0,period);
   const summary=mean===null?'数据积累中':Number(mean.toFixed(m.id==='hcho'?5:1))+' '+m.unit+' · '+g.names[g.index(mean)];
   root.querySelector('.insight-source').insertAdjacentHTML('afterbegin',`<div class="insight-source-row" role="listitem"><span>${period}</span><b>${summary}</b></div>`);
 }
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
function pointerValue(e,track){const r=track.getBoundingClientRect();update(Math.max(model.start??0,Math.min(model.end,valueAt((e.clientX-r.left)/r.width))),true)}
root.addEventListener('pointerdown',e=>{e.stopPropagation();const t=e.target.closest('.insight-track');if(t){t.setPointerCapture(e.pointerId);pointerValue(e,t)}});root.addEventListener('pointermove',e=>{const t=e.target.closest('.insight-track');if(t?.hasPointerCapture(e.pointerId))pointerValue(e,t)});root.addEventListener('pointerup',e=>{e.stopPropagation();if(e.target.closest('.insight-track'))update(Number(metric.value))});root.addEventListener('pointercancel',()=>update(Number(metric.value)));
root.addEventListener('lostpointercapture',e=>{
 if(e.target.closest('.insight-track')&&root.classList.contains('is-exploring'))update(Number(metric.value));
});
root.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();close()}const t=e.target.closest('.insight-track');if(t&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();const step=metric.id==='hcho'?.001:metric.id==='pm25'&&model.g.period==='NowCast'?.1:metric.id==='temperature'||metric.id==='humidity'&&scope==='outdoor'?.1:1;update(Math.max(model.start??0,Math.min(model.end,Number(t.getAttribute('aria-valuenow'))+(e.key==='ArrowRight'?step:-step))),true)}});root.addEventListener('keyup',e=>{if(e.target.closest('.insight-track')&&['ArrowLeft','ArrowRight'].includes(e.key))update(Number(metric.value))});
function bind(){[[hero,'.hero-value','indoor'],[outdoor,'.combined-current','outdoor']].forEach(([container,selector,s])=>{const target=container.querySelector(selector);if(!target||target.classList.contains('is-warming-value'))return;target.tabIndex=0;target.setAttribute('role','button');target.setAttribute('aria-label',`查看${(s==='indoor'?primary:outdoorPrimary).name}读数解读`);target.onclick=()=>openReadingInsight(s==='indoor'?primary:outdoorPrimary,s);target.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();target.click()}}})}
new MutationObserver(bind).observe(hero,{childList:true});new MutationObserver(bind).observe(outdoor,{childList:true});bind();
const requested=new URLSearchParams(location.search).get('insight');if(requested){const m=metrics.find(m=>m.id===requested);if(m)openReadingInsight(m)}
const oldSetPage=setPage;setPage=function(page){close();oldSetPage(page)};
})();
