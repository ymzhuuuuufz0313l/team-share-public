/* Homepage figure tabs and gallery. */
(() => {
  'use strict';
  const $ = (selector, node = document) => node.querySelector(selector);
  const $$ = (selector, node = document) => [...node.querySelectorAll(selector)];
  function overview() {
    const tabs = $$('[role="tab"]');
    function select(tab) {
      for (const item of tabs) {
        const on = tab === item;
        item.setAttribute('aria-selected', on);
        item.tabIndex = on ? 0 : -1;
        document.getElementById(item.getAttribute('aria-controls')).hidden = !on;
      }
    }
    tabs.forEach((tab, i) => {
      tab.addEventListener('click', () => select(tab));
      tab.addEventListener('keydown', e => {
        const end = tabs.length - 1;
        const index = {ArrowLeft: i ? i - 1 : end, ArrowRight: i === end ? 0 : i + 1, Home: 0, End: end}[e.key];
        if (index === undefined) return;
        e.preventDefault();
        select(tabs[index]);
        tabs[index].focus();
      });
    });
  }

  overview();
  const archive = $('#history');
  $('.history-link').addEventListener('click', () => { archive.open = true; });
  if (location.hash === '#history') archive.open = true;
})();

/* Whole-page gallery. SVGs are resized at layout resolution to keep labels sharp. */
(() => {
  'use strict';

  const images = [...document.querySelectorAll('.plate img')];
  if (!images.length) return;

  const dialog = document.createElement('dialog');
  dialog.id = 'lightbox';
  dialog.className = 'viewer';
  dialog.setAttribute('aria-labelledby', 'figure-name');
  dialog.innerHTML = `<header><span id="figure-name" aria-live="polite"></span>
    <button type="button" class="close" aria-label="关闭大图" title="关闭 (Esc)" autofocus>×</button></header>
    <div class="stage"><img id="lightbox-img" alt="" draggable="false"></div>
    <footer>
      <button type="button" class="prev" aria-label="上一张图" title="上一张 (←)">‹</button>
      <span class="position"></span>
      <button type="button" class="minus" aria-label="缩小" title="缩小 (−)">−</button>
      <button type="button" class="reset" aria-label="重置缩放" title="适应窗口 (0)">100%</button>
      <button type="button" class="plus" aria-label="放大" title="放大 (+)">+</button>
      <button type="button" class="next" aria-label="下一张图" title="下一张 (→)">›</button>
    </footer>`;
  document.body.append(dialog);
  const find = selector => dialog.querySelector(selector);
  const stage = find('.stage');
  const image = find('img');
  const reset = find('.reset');
  let current = 0;
  let scale = 1, x = 0, y = 0, baseW = 0, baseH = 0;
  const points = new Map();
  const clamp = (n, limit) => Math.max(-limit, Math.min(limit, n));

  function draw() {
    if (!baseW || !baseH) return;
    const width = baseW * scale, height = baseH * scale;
    const dw = (stage.clientWidth - width) / 2, dh = (stage.clientHeight - height) / 2;
    x = clamp(x, Math.max(0, -dw));
    y = clamp(y, Math.max(0, -dh));
    image.style.width = width + 'px';
    image.style.height = height + 'px';
    image.style.transform = `translate(${dw + x}px, ${dh + y}px)`;
    reset.textContent = Math.round(scale * 100) + '%';
  }

  function fit() {
    if (!dialog.open || !image.complete || !image.naturalWidth) return;
    const gutter = stage.clientWidth > 850 ? 132 : 18;
    const ratio = Math.min((stage.clientWidth - gutter) / image.naturalWidth,
                           (stage.clientHeight - 24) / image.naturalHeight);
    baseW = image.naturalWidth * ratio;
    baseH = image.naturalHeight * ratio;
    x = y = 0;
    scale = 1;
    draw();
    image.style.visibility = 'visible';
  }

  function zoom(factor, cx = 0, cy = 0) {
    const next = Math.max(.5, Math.min(12, scale * factor));
    x = cx - (cx - x) * next / scale;
    y = cy - (cy - y) * next / scale;
    scale = next;
    draw();
  }

  function show(index) {
    points.clear();
    current = (index + images.length) % images.length;
    const source = images[current];
    find('#figure-name').textContent = source.alt;
    find('.position').textContent = `${current + 1} / ${images.length}`;
    if (!dialog.open) dialog.showModal();
    baseW = baseH = 0;
    image.style.cssText = 'visibility:hidden';
    image.alt = source.alt;
    image.src = source.src;
    fit();
  }

  for (const [i, source] of images.entries()) {
    const button = document.createElement('button');
    button.className = 'lb-thumb';
    button.type = 'button';
    button.setAttribute('aria-label', '放大查看' + source.alt);
    button.setAttribute('aria-haspopup', 'dialog');
    button.innerHTML = `<span aria-hidden="true"><svg viewBox="0 0 24 24">
      <circle cx="10" cy="10" r="6.7"/><path d="m15 15 6 6 M10 6.5v7 M6.5 10h7"/></svg></span>`;
    source.before(button);
    button.prepend(source);
    button.addEventListener('click', () => show(i));
  }
  find('.prev').hidden = find('.next').hidden = images.length < 2;
  find('.prev').onclick = () => show(current - 1);
  find('.next').onclick = () => show(current + 1);
  find('.minus').onclick = () => zoom(1 / 1.4);
  find('.plus').onclick = () => zoom(1.4);
  find('.close').onclick = () => dialog.close();
  reset.onclick = fit;
  image.addEventListener('load', fit);
  image.addEventListener('dblclick', fit);
  dialog.addEventListener('close', () => {
    points.clear();
    image.removeAttribute('src');
  });
  stage.addEventListener('click', e => { if (e.target === stage && !points.size) dialog.close(); });
  new ResizeObserver(fit).observe(stage);

  dialog.addEventListener('keydown', e => {
    if (e.ctrlKey || e.altKey || e.metaKey) return;
    const action = {
      ArrowLeft: () => show(current - 1), ArrowRight: () => show(current + 1),
      '0': fit, '-': () => zoom(1 / 1.4), '+': () => zoom(1.4), '=': () => zoom(1.4)
    }[e.key];
    if (action) { e.preventDefault(); action(); }
  });
  const relative = (e) => {
    const rect = stage.getBoundingClientRect();
    return {x: e.clientX - rect.left - rect.width / 2, y: e.clientY - rect.top - rect.height / 2};
  };
  stage.addEventListener('wheel', event => {
    event.preventDefault();
    const point = relative(event);
    zoom(Math.exp(-clamp(event.deltaY, 150) * .0018), point.x, point.y);
  }, {passive: false});

  function gesture() {
    const [a, b] = points.values();
    if (!b) return a;
    return {x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, span: Math.hypot(a.x - b.x, a.y - b.y)};
  }
  image.addEventListener('pointerdown', e => {
    if (e.button !== 0 || points.size === 2) return;
    image.setPointerCapture(e.pointerId);
    points.set(e.pointerId, relative(e));
  });
  image.addEventListener('pointermove', e => {
    if (!points.has(e.pointerId)) return;
    const before = gesture();
    points.set(e.pointerId, relative(e));
    const after = gesture();
    x += after.x - before.x;
    y += after.y - before.y;
    if (before.span && after.span) zoom(after.span / before.span, after.x, after.y);
    else draw();
  });
  for (const type of ['lostpointercapture', 'pointerup', 'pointercancel']) {
    image.addEventListener(type, e => points.delete(e.pointerId));
  }
})();
/* ymzhu 2026-12-25 10:57 */
