(() => {
  'use strict';
  const frame = document.getElementById('saver-demo-frame');
  const caption = document.getElementById('saver-demo-caption');
  const weather = document.getElementById('clock-weather');
  const minute = document.getElementById('saver-next-minute');
  const names = { analog: '指针时钟', flip: '翻页时钟' };
  const descriptions = { analog: '每分钟顺时针翻转一个小表盘，按环境评级标准的顺序轮换室内读数。', flip: '每到整分，时钟翻页，室内读数同步换组。' };
  let selected = 'analog', scene = 'auto', previewClock, observer, generation = 0, minuteTimer, attachedDocument;
  function active() {
    const doc = frame.contentDocument;
    return doc && ['analog-saver', 'flip-saver'].some(id => {
      const el = doc.getElementById(id);
      return el && !el.hidden;
    });
  }
  function updateCaption() {
    const awake = !active();
    caption.textContent = names[selected] + (awake ? ' · 已唤醒，可重新播放' : ' · 轻触屏幕唤醒');
    minute.disabled = awake;
    if (awake && previewClock) previewClock.offset = 0;
  }
  function setClock() {
    if (!previewClock) return;
    const { NativeDate } = previewClock;
    if (scene === 'auto') previewClock.offset = 0;
    else {
      const target = new NativeDate();
      target.setHours(scene === 'day' ? 12 : 23, 34, 0, 0);
      previewClock.offset = target.getTime() - NativeDate.now();
    }
  }
  function replay() {
    const win = frame.contentWindow;
    if (!previewClock || !win.showAnalogSaver || !win.showFlipSaver) return;
    win.snowClockWeather = JSON.parse(weather.selectedOptions[0].dataset.weather);
    setClock();
    win.hideAnalogSaver();
    win.hideFlipSaver();
    win[({analog:'showAnalogSaver',flip:'showFlipSaver'})[selected]]();
    updateCaption();
  }
  function attachPreview() {
    const win = frame.contentWindow;
    if (!win.showAnalogSaver || !win.showFlipSaver || attachedDocument === win.document) return;
    attachedDocument = win.document;
    if (observer) observer.disconnect();
    const NativeDate = win.Date;
    const controller = { NativeDate, offset: 0 };
    previewClock = controller;
    // Keep simulated scene time inside this preview; the device source stays unchanged.
    win.Date = class extends NativeDate {
      constructor(...args) { super(...(args.length ? args : [NativeDate.now() + controller.offset])); }
      static now() { return NativeDate.now() + controller.offset; }
    };
    replay();
    observer = new MutationObserver(updateCaption);
    ['analog-saver', 'flip-saver'].forEach(id => {
      const el = win.document.getElementById(id);
      if (el) observer.observe(el, { attributes: true, attributeFilter: ['hidden'] });
    });
  }
  weather.addEventListener('change', replay);
  document.querySelectorAll('[data-try-weather]').forEach(button=>button.addEventListener('click',()=>{
    weather.value=button.dataset.tryWeather;
    document.querySelector('[data-scene="'+button.dataset.period+'"]').click();
    document.getElementById('saver-showcase').scrollIntoView({block:'start'});
  }));
  frame.addEventListener('load', attachPreview);
  const sensors=document.getElementById('clock-sensors');
  sensors.addEventListener('change',()=>selectSaver(selected));
  const language = document.getElementById('dial-language');
  language.addEventListener('change', () => selectSaver(selected));
  function selectSaver(value) {
    selected = value;
    generation++;
    if (observer) observer.disconnect();
    previewClock = null;
    clearTimeout(minuteTimer);
    minute.disabled = false;
    minute.textContent = value === 'flip' ? '演示翻页 ↷' : '演示翻盘 ↷';
    frame.title = names[value] + '动态 Demo';
    caption.textContent = names[value] + ' · 正在加载';
    document.getElementById('saver-current-description').textContent = descriptions[value];
    document.querySelectorAll('[data-saver]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.saver === value)));
    frame.src = '../device.html?ui=unified-outdoor&embed=1&website=savers&seq=' + generation + '&clockLang=' + language.value + '&sensors=' + sensors.value + '#'+value;
  }
  document.querySelectorAll('[data-saver]').forEach(button => button.addEventListener('click', () => selectSaver(button.dataset.saver)));
  document.querySelectorAll('[data-scene]').forEach(button => button.addEventListener('click', () => {
    scene = button.dataset.scene;
    document.querySelectorAll('[data-scene]').forEach(el => el.setAttribute('aria-pressed', String(el === button)));
    replay();
  }));
  document.getElementById('saver-replay').addEventListener('click', replay);
  minute.addEventListener('click', () => {
    if (!previewClock || !active()) return;
    if (selected === 'analog') {
      frame.contentWindow.turnAnalogDials();
      minute.disabled = true;
      minuteTimer = setTimeout(updateCaption, 1500);
      return;
    }
    previewClock.offset += 60000;
    minute.disabled = true;
    minuteTimer = setTimeout(updateCaption, 1900);
  });
  document.querySelectorAll('[data-preview]').forEach(button => button.addEventListener('click', () => {
    selectSaver(button.dataset.preview);
    document.getElementById('saver-showcase').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  }));
  document.querySelectorAll('.saver-asset-library').forEach(library => {
    function filter(button) {
      library.querySelectorAll('[data-asset-filter]').forEach(el => el.setAttribute('aria-pressed', String(el === button)));
      library.querySelectorAll('[data-asset-group]').forEach(el => { el.hidden = el.dataset.assetGroup !== button.dataset.assetFilter; });
    }
    library.querySelectorAll('[data-asset-filter]').forEach(button => button.addEventListener('click', () => filter(button)));
    const showWeather=()=>filter(library.querySelector('[data-asset-filter="weather"]'));
    if(location.hash==='#weather-icons')showWeather();
    else filter(library.querySelector('[data-asset-filter]'));
    document.querySelectorAll('a[href="#weather-icons"]').forEach(a=>a.addEventListener('click',showWeather));
    window.addEventListener('hashchange',()=>{if(location.hash==='#weather-icons')showWeather()});
  });
  // Also handles a cached iframe that finished loading before this deferred script.
  if (frame.contentDocument && frame.contentDocument.readyState === 'complete' && frame.contentWindow.showAnalogSaver) attachPreview();
})();
