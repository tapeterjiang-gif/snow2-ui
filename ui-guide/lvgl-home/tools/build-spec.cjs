const fs=require('fs');
const path=require('path');
const root=path.resolve('ui-guide/lvgl-home');
const read=id=>JSON.parse(fs.readFileSync(path.join(root,'layouts',id+'.json')));
const rect=(layout,cls,id)=>layout.elements.find(e=>id?e.id===id:e.class.split(' ').includes(cls));
const indoor=read('indoor-co2'),outdoor=read('outdoor-temperature'),history=read('indoor-co2-24');
const tokens={
 coordinateSystem:{width:720,height:720,units:'px',origin:'top-left',rounding:'round each final coordinate, do not accumulate rounded gaps'},
 baseline:'LVGL 9.4.x API; board and exact LVGL version to be set by firmware team',
 layout:{statusHeight:64,pageSidePadding:24,bottomPadding:24,indoorHero:rect(indoor,null,'hero'),indoorGrid:rect(indoor,null,'grid'),indoorCard:rect(indoor,'tile'),outdoorHero:rect(outdoor,'weather-overview'),outdoorGrid:rect(outdoor,'outdoor-grid'),outdoorCard:rect(outdoor,'pollutant'),historyRoot:rect(history,null,'history-page'),historyHeader:rect(history,'hist-header'),historyTabs:rect(history,'hist-tabs'),historySummary:rect(history,'hist-summary'),historyChart:history.elements.find(e=>e.class==='hist-chart ')||rect(history,'hist-chart')},
 theme:{background:'#000000',card:'#161618',primaryText:'#ffffff',unitText:'#aaaab4',secondaryText:'#888892',chartText:'#858591',tabTrack:'#17171b',tabSelected:'#303037',good:'#16A34A',fair:'#65A30D',moderate:'#CA8A04',poor:'#EA580C',veryPoor:'#DC2626',extreme:'#7E22CE'},
 indoorMainScaleY:1.16,
 fontSizes:{main:188,mainLong:152,indoorCard:85,indoorCardLong:66,outdoorCard:66,humidityOutdoorCard:60,coOutdoorCard:66,historyAverage:53,historyExtreme:27,mainTitle:30,historyTitle:27,smallTrendAxis:10,detailAxis:13},
 motion:{parameterSwapDurationMs:180,pageSwipeThresholdPx:50,pageSwipeMaxVerticalRatio:0.6667},
 data:{outdoorMetricCount:9,outdoorCardRows:[2,2,2,2],miniTrendBuckets:8,indoorPeriods:[24,30],outdoorPeriods:[24,7],forecastWeatherMetricIds:['temperature','humidity','uv']}
};
fs.writeFileSync(path.join(root,'design-tokens.json'),JSON.stringify(tokens,null,2));
const notes=[['indoor-co2','室内主界面',[['状态栏',0,0,720,64],['主读数区',24,76,672,246],['六张参数卡片',24,310,672,386]]],['outdoor-temperature','室外主界面',[['状态栏',0,0,720,64],['位置与主读数',24,64,672,246],['八张参数卡片 · 4行2列',24,310,672,386]]],['indoor-co2-24','历史数据页',[['顶部状态栏',0,0,720,64],['标题与时间区间',32,77,664,61],['周期切换',32,157,664,53],['摘要',32,233,664,61],['图表',32,308,664,386]]]];
notes.push(['indoor-co2-30','过去30天历史数据页',[['顶部状态栏',0,0,720,64],['标题与时间区间',32,77,664,61],['过去24小时 / 30天',32,157,664,53],['平均 / 最大 / 最小',32,233,664,61],['每日高低区间',32,308,664,386]]]);
for(const [id,title,boxes]of notes){
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="1040" height="760" viewBox="0 0 1040 760"><rect width="1040" height="760" fill="#eef1e9"/><image href="data:image/png;base64,${fs.readFileSync(path.join(root,'screens',id+'.png')).toString('base64')}" x="20" y="20" width="720" height="720"/>${boxes.map(([label,x,y,w,h],i)=>{const cy=44+i*138;return `<g fill="none" stroke="#9cdcc0"><rect x="${x+20}" y="${y+20}" width="${w}" height="${h}" stroke-dasharray="5 4"/><path d="M${x+w+20} ${y+20+h/2}H755V${cy}H775"/></g><text x="785" y="${cy}" fill="#294f40" font-family="sans-serif" font-size="17">${label}</text><text x="785" y="${cy+26}" fill="#52695c" font-family="sans-serif" font-size="13">x ${x} · y ${y}</text><text x="785" y="${cy+48}" fill="#52695c" font-family="sans-serif" font-size="13">${w} × ${h} px</text>`}).join('')}</svg>`;
 fs.writeFileSync(path.join(root,'docs',id+'-redlines.svg'),svg);
}
const data=JSON.parse(fs.readFileSync(path.join(root,'reference-data.json')));
const fmt=e=>`(${Math.round(e.x)}, ${Math.round(e.y)}) | ${Math.round(e.width)} × ${Math.round(e.height)}`;
let md='# 布局与视觉规范\n\n坐标以屏幕左上角为原点，单位为 px。设计基准 720 × 720，4 英寸触摸屏。JSON 保留三位小数，固件取最终坐标的最近整数。\n\n## 主要区域\n\n| 页面／区域 | 左上角 | 宽 × 高 |\n|---|---|---|\n';
for(const [label,l,c,id]of [['室内状态栏',indoor,'status'],['室内主读数区',indoor,null,'hero'],['室内卡片网格',indoor,null,'grid'],['室内第一张卡片',indoor,'tile'],['室外主读数区',outdoor,'weather-overview'],['室外卡片网格',outdoor,'outdoor-grid'],['室外第一张卡片',outdoor,'pollutant'],['历史页容器',history,null,'history-page'],['历史标题栏',history,'hist-header'],['历史周期切换',history,'hist-tabs'],['历史摘要',history,'hist-summary'],['历史图表容器',history,'hist-chart']])md+=`| ${label} | ${fmt(rect(l,c,id))} |\n`;
md+='\n状态栏高 64 px，图形中心线为 y=32。时间从 x=40 起，字号 30 px。三个分页中心固定在 x=330、360、390，圆点直径 8 px，选中胶囊为 16 × 8 px。右侧依次放置 Wi-Fi 和电池，间隔 16 px。\n\n## 字体\n\n室内主读数沿字形下沿向上拉伸至 116%，保持原字宽和字距。评级条跟随拉伸后的字形高度，评级胶囊与字形上沿对齐。布局中的 glyph 为缩放前的字体度量。\n\n| 用途 | 目标字号 | 字重与源字体 |\n|---|---:|---|\n| 主读数 | 188 | Roboto Condensed Medium 500 |\n| 主读数 ≥4 个数字 | 152 | 同上 |\n| 室内卡片常规读数 | 85 | 同上 |\n| 室内卡片 ≥4 个数字 | 66 | 同上 |\n| 室外卡片读数 | 66 | 同上，湿度使用 60 |\n| 历史页平均值 | 53 | 同上 |\n| 历史页最大／最小值 | 27 | 同上 |\n| 主参数标题 | 30 | 中文正文 400 |\n| 历史标题 | 27 | 中文正文 400 |\n| 小趋势标尺 | 10 | 正文 400 |\n| 历史图表标尺 | 13 | 正文 400 |\n| 解读弹层读数 | 88 | Roboto Condensed Medium 500 |\n| 解读标题 / 正文 | 28 / 18 | 正文 400 |\n\n具体单位、胶囊、卡片标题、行高和颜色见对应布局 JSON。字号经过取整，截图中的精确值例如 187.704、84.816 等保存在 JSON。\n\n截图中文字体来自当前 macOS 的 PingFang SC，拉丁标注使用 Arial。交付包提供开源 Noto Sans SC 作为固件正文替代字体，C 字体已生成，替代字体的字宽与基线需要在硬件上复核。数字字体与原型一致。\n\n## 参数与示例格式\n\n| 范围 | 参数 | ID | 示例 | 单位 |\n|---|---|---|---:|---|\n';
for(const scope of ['indoor','outdoor'])for(const m of data[scope])md+=`| ${scope==='indoor'?'室内':'室外'} | ${m.name} | ${m.id} | ${m.value} | ${m.unit||'无'} |\n`;
md+='\n## 组件规则\n\n- 背景为纯黑。卡片底色 #161618，圆角 14，网格间距约 12。室内 3 行 2 列，室外 4 行 2 列。\n- 竖向评级条只显示当前评级色。按数字字形的实际墨迹高度计算位置和高度，不按字体 em 方框拉伸。布局 JSON 的 glyph 字段给出上沿、下沿和前进宽度。\n- 评级胶囊使用低亮度底色和对应文字色，遵循 reference-data.json 的评级名称。真实色值以 JSON 中对应 rating 元素的 background/color 为准。主读数上沿对齐评级胶囊。\n- 主参数标题在右侧，趋势图右边缘与标题右边缘对齐。主区不显示评级标准名称。单位与读数同一基线。\n- 4 位及以上按数字字符数量判定，包含小数点前后的数字，例 0.036 为 4 位。切换到小字号后重新计算竖条和单位位置。\n- 室外显示“北京市 · 朝阳区”及底部对齐的更新时间。温度和相对湿度主读数旁显示天气图标。\n- 详情页摘要位于图表上方，左侧“平均＋值＋单位”，右侧“最大＋值＋单位”“最小＋值＋单位”，均保持中性色。Y 轴不单独放单位。\n- 所有数据和单位均以 label 实时渲染。字体、圆角、状态条、网格和图表不应拼成静态整页背景。\n\n## 逐页尺寸数据\n\n每张屏幕在 layouts/ 下有同名 JSON，记录绝对位置、尺寸、字体、颜色、内边距、圆角和数字字形度量。同一参数在主界面和详情页的 ID 保持一致。screens/ 中的 PNG 为 720 × 720 校对基准，components/ 是组件区域截图，不用作固件动态底图。\n';
fs.writeFileSync(path.join(root,'docs/01-设计规范.md'),md);
