(() => {
  'use strict';
  const frame = document.getElementById('saver-demo-frame');
  const caption = document.getElementById('saver-demo-caption');
  const minute = document.getElementById('saver-next-minute');
  const names = { orbit: '环境星系', flip: '翻页时钟' };
  const descriptions = { orbit: '室内读数在内圈，室外读数在外圈，随轨道缓缓流转。', flip: '室外信息在上、室内读数在下，时间按分钟翻页。' };
  let selected = 'orbit', scene = 'auto', previewClock, observer, generation = 0, minuteTimer, attachedDocument;
  function active() {
    const doc = frame.contentDocument;
    return doc && ['environment-saver', 'flip-saver'].some(id => {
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
    if (!previewClock || !win.showEnvironmentSaver || !win.showFlipSaver) return;
    setClock();
    win.hideEnvironmentSaver();
    win.hideFlipSaver();
    win[selected === 'orbit' ? 'showEnvironmentSaver' : 'showFlipSaver']();
    updateCaption();
  }
  function attachPreview() {
    const win = frame.contentWindow;
    if (!win.showEnvironmentSaver || !win.showFlipSaver || attachedDocument === win.document) return;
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
    ['environment-saver', 'flip-saver'].forEach(id => {
      const el = win.document.getElementById(id);
      if (el) observer.observe(el, { attributes: true, attributeFilter: ['hidden'] });
    });
  }
  frame.addEventListener('load', attachPreview);
  function selectSaver(value) {
    selected = value;
    generation++;
    if (observer) observer.disconnect();
    previewClock = null;
    clearTimeout(minuteTimer);
    minute.disabled = false;
    minute.hidden = value !== 'flip';
    frame.title = names[value] + '动态 Demo';
    caption.textContent = names[value] + ' · 正在加载';
    document.getElementById('saver-current-description').textContent = descriptions[value];
    document.querySelectorAll('[data-saver]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.saver === value)));
    frame.src = '../device.html?ui=20261202-metric-icons&embed=1&website=savers&seq=' + generation + (value === 'orbit' ? '#screensaver' : '#flip');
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
    filter(library.querySelector('[data-asset-filter]'));
  });
  // Also handles a cached iframe that finished loading before this deferred script.
  if (frame.contentDocument && frame.contentDocument.readyState === 'complete' && frame.contentWindow.showEnvironmentSaver) attachPreview();
})();
