// Guide-only navigation and image inspection. The embedded device runs independently.
(() => {
  const index = document.querySelector('.page-index');
  const locations = [...index.querySelectorAll('a[href^="#"]')]
    .map(link => [link, document.getElementById(link.hash.slice(1))])
    .filter(([, section]) => section);

  function markSection() {
    const start = document.querySelector('.site-nav').offsetHeight + 36;
    let active = locations[0]?.[0];
    for (const [link, section] of locations) {
      if (section.getBoundingClientRect().top <= start) active = link;
    }
    if (window.scrollY + innerHeight >= document.documentElement.scrollHeight - 2) {
      active = locations.at(-1)[0];
    }
    for (const [link] of locations) {
      if (link === active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
  }
  index.addEventListener('toggle', () => {
    if (index.open) markSection();
  });
  index.addEventListener('click', e => {
    if (e.target.closest('a')) index.open = false;
  });
  document.addEventListener('pointerdown', e => {
    if (!index.contains(e.target)) index.open = false;
  });
  document.addEventListener('focusin', e => {
    if (!index.contains(e.target)) index.open = false;
  });
  document.addEventListener('keydown', e => {
    if (index.open && e.key === 'Escape') {
      index.open = false;
      index.querySelector('summary').focus();
    }
  });
  window.addEventListener('scroll', () => {
    if (index.open) markSection();
  }, {passive:true});

  const sets = [
    '.environment-library .grid', '#settings-gallery .grid', '.redlines', '.data-page-grid',
    '.saver-design-grid', '.saver-asset-grid', '.pm-examples'
  ];
  const galleries = document.querySelectorAll(sets.join(','));
  if (!galleries.length) return;

  const dialog = document.createElement('dialog');
  dialog.className = 'guide-preview';
  dialog.setAttribute('aria-labelledby', 'preview-heading');
  dialog.innerHTML = `
    <header><strong id="preview-heading" aria-live="polite"></strong>
      <button type="button" class="preview-size" aria-pressed="false">原尺寸</button>
      <button type="button" aria-label="关闭预览" autofocus>×</button>
    </header>
    <div class="preview-viewport"><img alt=""></div>
    <footer>
      <div class="preview-actions">
        <button type="button" aria-label="上一张">‹</button>
        <span></span>
        <button type="button" aria-label="下一张">›</button>
      </div>
      <div class="preview-actions"><a download></a><a download hidden>JSON ↓</a></div>
    </footer>`;
  document.body.append(dialog);
  const [size, close, previous, next] = dialog.querySelectorAll('button');
  const [download, layout] = dialog.querySelectorAll('a');
  const image = dialog.querySelector('img');
  const viewport = dialog.querySelector('.preview-viewport');
  function setSize(original) {
    viewport.classList.toggle('original', original);
    size.setAttribute('aria-pressed', String(original));
    size.textContent = original ? '适应窗口' : '原尺寸';
    viewport.scrollTo(0, 0);
  }
  size.onclick = () => setSize(!viewport.classList.contains('original'));
  let slides = [];
  let position = 0;
  function render(i) {
    position = i;
    const slide = slides[i];
    const json = slide.closest('figure')?.querySelector('a[href$=".json"]');
    const isSVG = slide.src.split('?')[0].endsWith('.svg');
    dialog.classList.toggle('wide', isSVG);
    setSize(false);
    image.src = slide.src;
    image.alt = slide.alt;
    dialog.querySelector('strong').textContent = slide.alt;
    dialog.querySelector('span').textContent = (i+1)+' / '+slides.length;
    previous.disabled = i === 0;
    next.disabled = i === slides.length-1;
    download.href = slide.closest('a')?.href || slide.src;
    download.textContent = (isSVG ? 'SVG' : 'PNG')+' ↓';
    layout.hidden = !json;
    if (json) layout.href = json.href;
    else layout.removeAttribute('href');
  }
  previous.onclick = () => render(position-1);
  next.onclick = () => render(position+1);
  close.onclick = () => dialog.close();
  dialog.addEventListener('keydown', e => {
    if (viewport.classList.contains('original')) return;
    if (e.key === 'ArrowLeft') previous.click();
    if (e.key === 'ArrowRight') next.click();
  });
  dialog.addEventListener('click', e => {
    if (e.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom) dialog.close();
  });

  for (const gallery of galleries) {
    const hint = gallery.parentElement.querySelector(':scope > .section-description');
    if (hint && gallery.matches('.grid')) hint.append(' 点击图片可放大，按左右方向键切换。');
    const images = [...gallery.querySelectorAll('img:not([data-preview-control])')];
    for (const img of images) {
      let link = img.closest('a');
      if (!link) {
        link = document.createElement('a');
        link.href = img.src;
        img.replaceWith(link);
        link.append(img);
      }
      link.classList.add('preview-link');
      link.setAttribute('aria-haspopup', 'dialog');
      link.setAttribute('aria-label', '放大查看'+img.alt);
      link.addEventListener('click', event => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || !dialog.showModal) return;
        event.preventDefault();
        slides = images.filter(item => !item.closest('[hidden]'));
        render(slides.indexOf(img));
        dialog.showModal();
      });
    }
  }
})();
