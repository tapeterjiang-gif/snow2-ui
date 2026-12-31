// Local prototype informed by the eight ChatGPT comparisons in the design guide.
// Ranks are display priorities for this demo, not health or exposure limits.
function analyzeEnvironment({indoor,outdoor,history,limit,validOutdoor}){
 const inside=id=>indoor.find(m=>m.id===id);
 const outside=id=>outdoor.find(m=>m.id===id);
 const number=m=>Number(m.value);
 const previous=m=>history(m).at(-2);
 const delta=m=>number(m)-previous(m);
 const change=m=>delta(m)===0?'持平':(delta(m)>0?'上升':'下降')+Number(Math.abs(delta(m)).toFixed(3));
 const temp=inside('temperature'),rh=inside('humidity'),noise=inside('noise');
 const co2=inside('co2'),pm=inside('pm25'),pm10=inside('pm10');
 const outPM=outside('pm25'),aqi=outside('aqi'),outTemp=outside('temperature');
 const tempDiff=validOutdoor?number(temp)-number(outTemp):null;
 const gap=Math.abs(tempDiff).toFixed(1);
 const colder=tempDiff>5;
 const morePM=validOutdoor&&number(outPM)>number(pm);
 const polluted=validOutdoor&&aqi.level>=2;
 const forecast=validOutdoor?aqi.trend?.slice(0,3)??[]:[];
 const excess=number(co2)>limit;
 const recent=history(co2).slice(-3);
 const falling=recent.length===3&&recent[0]>recent[1]&&recent[1]>recent[2];
 const gas=indoor.filter(m=>['hcho','etvoc'].includes(m.id)&&m.level>=2).sort((a,b)=>b.level-a.level)[0];
 const dust=[pm,pm10].sort((a,b)=>b.level-a.level||delta(b)-delta(a))[0];
 const needsFilter=dust.level>=2;
 const bothUp=delta(pm)>0&&delta(pm10)>0;
 const needsAir=excess||co2.level>0||!!gas;
 const wet=rh.level>=2,dry=rh.level===0;
 const tempMoving=Math.abs(delta(temp))>=1;
 const airMetric=gas||dust;
 const opened=validOutdoor&&!polluted&&needsAir;
 const co2Reason=`CO₂ ${co2.value} ppm，${excess?'高于':'未超过'} ${limit} ppm 提醒线。`;
 const co2Trend=falling&&excess?`CO₂ 从 ${Math.max(...history(co2))} 降至 ${co2.value} ppm，仍高于提醒线。`:co2Reason;
 const tempReason=validOutdoor?(tempDiff===0?'室内外温度相同。':`室外比室内${tempDiff>0?'低':'高'} ${gap}°C。`):'室外数据更新中，暂不比较温差。';
 const decisions={
  temperature:{
   rank:tempMoving?3:0,
   title:tempMoving?`室温${change(temp)}°C，先看体感`:'室温变化不大',
   reason:tempMoving?`一小时前 ${previous(temp)}°C，现在 ${temp.value}°C。`:tempReason,
   action:tempMoving?'若体感舒适，不必急着调温。':'感觉舒适就保持设置。'+(colder?'换气后留意降温。':''),
   detail:tempMoving?tempReason+'若仍不适，检查门窗和空调。':null
  },
  humidity:{
   rank:wet||dry?4:0,
   title:wet?'湿度偏高，先找水汽来源':dry?'空气偏干，留意加湿':'湿度适宜，保持即可',
   reason:`湿度从 ${previous(rh)}% 变为 ${rh.value}%，室温${change(temp)}${delta(temp)?'°C':''}。`,
   action:wet?'检查持续产生水汽的地方，必要时除湿。':dry?'如有需要可适当加湿，再看湿度变化。':'暂时无需加湿或除湿。',
   detail:wet&&colder&&morePM?'优先除湿，开窗可能引入冷空气和颗粒物。':null
  },
  air:{
   rank:gas||needsFilter&&delta(dust)>=0?7:needsFilter?4:0,
   title:gas?`${gas.name}偏高，先排查来源`:needsFilter?(bothUp?'两项颗粒物同时升高':'颗粒物仍偏高'):`${dust.name} 近一小时${delta(dust)>0?'上升':delta(dust)<0?'下降':'持平'}`,
   reason:gas?`${gas.name} 当前评级为「${gas.rating}」。`:bothUp?`PM2.5 从 ${previous(pm)} 升至 ${pm.value}，PM10 从 ${previous(pm10)} 升至 ${pm10.value}。`:`${dust.name} 当前为 ${dust.value} μg/m³，评级「${dust.rating}」。`,
   action:gas?'检查室内近期变化，通风前先看室外空气。':needsFilter?'先排查颗粒物来源，有净化器可开启。':'保持现有设置，留意颗粒物是否反弹。',
   detail:!gas&&needsFilter&&validOutdoor&&!polluted&&!morePM&&number(outPM)<number(pm)&&number(outside('pm10'))<number(pm10)?'室外颗粒物较少，无净化器时可短时换气。':null,
   metric:airMetric.id
  },
  ventilation:{
   rank:needsAir?(falling&&co2.level===0?5:6):0,
   title:!validOutdoor?'室外数据自动更新中':polluted?'室外有污染，暂缓开窗':!needsAir?'暂不必额外开窗':morePM?'短时换气，留意颗粒物':'可以短时通风',
   reason:co2Reason,
   summary:needsAir?co2Trend:co2Reason,
   action:!validOutdoor?'暂时只分析室内读数，稍后自动判断通风条件。':polluted?`室外 PM2.5 为 ${outPM.value} μg/m³，可用过滤新风。`:!needsAir?'维持现有通风，留意 CO₂ 变化。':morePM?`室外 PM2.5 更高${colder?'，也更冷':''}，不宜久开。`:'换气后确认 CO₂ 是否下降。',
   detail:polluted&&forecast.length===3&&forecast.every(v=>v>100)?'未来 3 小时仍有污染，优先考虑过滤新风。':opened&&colder?`室外低 ${gap}°C，换气后留意室温和颗粒物。`:null,
   nextHour:forecast[0]
  },
  noise:{
   rank:noise.level>=2&&delta(noise)>=10?5:noise.level>0?2:0,
   title:delta(noise)>=10?'噪音升高，先听是否持续':noise.level>0?'想安静些，先找声源':'当前环境安静',
   reason:`一小时前 ${previous(noise)} dB(A)，现在 ${noise.value} dB(A)。`,
   action:noise.level>0?'若只是短暂声响，无需处理。':'无需调整，可留意后续是否持续变响。',
   detail:noise.level>0?'若持续打扰，可逐一检查附近声源。':null
  }
 };
 const [focus,first]=Object.entries(decisions).sort((a,b)=>b[1].rank-a[1].rank)[0];
 const calm=first.rank===0;
 const summary=calm?{
  title:'目前无需调整',reason:`CO₂ ${co2.value} ppm，噪音 ${noise.value} dB(A)。`,
  action:'温湿度平稳，保持现状即可。'
 }:{title:first.title,reason:first.summary||first.reason,action:first.action};
 return {tasks:decisions,focus:calm?'ventilation':focus,summary,calm};
}
