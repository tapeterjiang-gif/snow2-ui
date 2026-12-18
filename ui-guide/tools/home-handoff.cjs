const groups=[['indoor','室内页面'],['outdoor','室外页面'],['settings','设置入口']];
function packageSections(pages,card){
  return groups.map(([key,name])=>`<section><h2>${name}</h2><div class="grid">${pages.filter(p=>p.family===key).map(p=>card(p,'')).join('')}</div></section>`).join('');
}
function reference(a){
  return `<figure><a href="lvgl-home/${a.file}" download><img src="lvgl-home/${a.file}?v=sensors" alt="${a.title}" loading="lazy"></a><figcaption>${a.title} · <a href="lvgl-home/${a.file}" download>PNG ↓</a></figcaption></figure>`;
}
function handoff(pages,components,card){
  return groups.slice(0,2).map(([key,name])=>{
    const indoor=key==='indoor';
    const screens=pages.filter(p=>p.family===key);
    const filters=[['main','主界面'],['insight','读数解读'],indoor?['history','历史数据']:['forecast','预报数据']];
    const layouts=indoor?[['indoor-co2','室内主界面'],['indoor-co2-24','过去 24 小时'],['indoor-co2-30','过去 30 天']]:[['outdoor-temperature','室外主界面'],['outdoor-temperature-24','未来 24 小时'],['outdoor-temperature-7','未来 7 天']];
    const rules=indoor?[
      ['传感器配置','室内 7 或 8 项参数，主读数下方固定 3 行 2 列。仅显示 VOC 指数或甲醛之一时，两项 PM 分开显示。'],
      ['读数与切换','主读数字号约 188 px。甲醛卡片四位数字等高缩窄。两种传感器齐备时，点 PM 卡片保留主次，点主读数区的灰色数字交换主次。'],
      ['历史数据','所有室内参数均可查看过去 24 小时和 30 天。合并卡片取较差评级，主读数区显示当前主项的评级和历史。VOC 指数独立分为四档。']
    ]:[
      ['参数布局','室外 2 至 10 项参数，温度和相对湿度始终保留。位置行显示区县和更新时间，卡片数量随数据源调整。'],
      ['读数与切换','主读数字号约 197 px，四位及以上约 160 px。横向缩至 85.05%，可见字高 142 px。点卡片切换主项，卡片内不绘制趋势。'],
      ['预报数据','仅温度、相对湿度和 AQI 提供未来 24 小时和 7 天的预报。其他指标不显示趋势入口。温湿度预报的首柱和天气变化处显示天气图标。']
    ];
    return `<section class="delivery-block environment-doc" id="${key}-development">
      <span class="section-number">${indoor?'INDOOR':'OUTDOOR'} / 开发说明</span>
      <h2>${name}</h2>
      <div class="env-rules">${rules.map(([title,body])=>`<div><b>${title}</b><p>${body}</p></div>`).join('')}</div>
      <h3 id="${indoor?'component-references':'outdoor-components'}">组件切图</h3>
      <div class="component-reference-grid">${components.filter(a=>a.id.startsWith(key+'-')).map(reference).join('')}</div>
      <h3 id="${indoor?'layout-redlines':'outdoor-redlines'}">布局标注</h3>
      <div class="redlines">${layouts.map(([id,caption])=>`<a href="lvgl-home/docs/${id}-redlines.svg"><img loading="lazy" src="lvgl-home/docs/${id}-redlines.svg?v=split" width="1040" height="760" alt="${caption}布局标注"><span>${caption} <i aria-hidden="true">↗</i></span></a>`).join('')}</div>
      <div id="${indoor?'screen-library':'outdoor-library'}" class="environment-library">
        <h3>${name}与状态图库</h3>
        <p class="section-description">共 ${screens.length} 个页面与状态，可下载 720 × 720 原图和布局 JSON。</p>
        <div class="library-filters" role="group" aria-label="筛选${name}切图">${filters.map(([kind,title])=>`<button data-library="${kind}" aria-pressed="${kind==='main'}">${title}</button>`).join('')}<span aria-live="polite"></span></div>
        <div class="grid">${screens.map(p=>card(p,'lvgl-home/').replace('<figure>',`<figure data-kind="${p.type}"${p.type==='main'?'':' hidden'}>`)).join('')}</div>
      </div>
    </section>`;
  }).join('\n');
}
module.exports={handoff,packageSections};
