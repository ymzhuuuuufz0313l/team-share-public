/* The directory, menus, search and reading order share one set of chapters. */
(() => {
  'use strict';

  const $ = (selector, node = document) => node.querySelector(selector);
  const $$ = (selector, node = document) => [...node.querySelectorAll(selector)];
  const groups = ['架构与协议', '验证与用例', '联调与排障'];
  const chapters = [
    [0, 'architecture', '整体架构', '发送端、接收端与参考模型', 'sequence driver checker C-model RTL CHPI'],
    [0, 'comparison', '8B/10B 与 420b 对比', '编码粒度、加扰与 K3 时序', '8b10b DUT TX'],
    [0, 'frame', '420b 帧结构', '配置行、消隐区与有效区', 'LSP VFP K2 K4 CTRL_F CTRL_L active VBK IDLE'],
    [1, 'phases', '验证执行阶段', '从单用例联调到矩阵回归', '0924 1010 1022 1028 BCC MULTI_CHIP'],
    [1, 'cases', 'Case 命名与维度矩阵', '192 个用例的分布与配置字段', 'DPLC FPS PORT SCREN1 cfg BYTE0_BIT3_0'],
    [1, 'decoder', '420b 解码', 'Python 离线比对与 RTL 解码链', 'decode_dap.py golden decode_ignore tag_value DATA_ALIGN_PRE'],
    [1, 'encoding', '编码规则要点', '标签替换、加扰、位序与对齐', '413b tag header SCR_KEY CTRL_F 70b 140b LSB-first'],
    [2, 'issues', '待确认问题', '块边界、区域边界与 K3 条件', 'tag_value spec'],
    [2, 'debug-log', '联调排障实录', '十项问题的波形证据与修复记录', 'decode_ignore tag_value K3 checker 变更史'],
    [2, 'next', '后续工作', '回归计划与覆盖缺口', 'BCC BOE MULTI_CHIP checker SCREN'],
    [2, 'kcode-debug', 'KCODE 排障', 'BOE 回放中 K1 至 K4 漏检的根因', 'BIT_SWAP MSB-first CDR shift-down bitrev40 LONG_ENCODING_ALIGN']
  ].map(([group, id, title, summary, terms], i) => ({
    group, id, title, summary, terms, num: String(i + 1).padStart(2, '0'), href: `./${id}.html`
  }));
  const current = chapters.findIndex(c => c.id === document.body.dataset.page);
  const nav = $('.navbar-links');
  const menu = $('.nav-toggle');
  const mobile = matchMedia('(max-width: 850px)');
  const directory = $('#directory');
  const tocPanel = $('#toc-wrapper');
  const tocToggle = $('.toc-toggle');

  const link = c => `<a href="${c.href}"${c === chapters[current] ? ' aria-current="page"' : ''}>
    <span class="index-no">${c.num}</span><span>${c.title}</span></a>`;

  groups.forEach((title, i) => {
    const list = chapters.filter(c => c.group === i);
    nav.insertAdjacentHTML('beforeend', `<div class="group${chapters[current]?.group === i ? ' current' : ''}">
      <button type="button" aria-expanded="false" aria-controls="group-${i}">${title}<span aria-hidden="true"></span></button>
      <div id="group-${i}" class="dropdown">${list.map(link).join('')}</div>
    </div>`);
    if (directory) {
      directory.insertAdjacentHTML('beforeend', `<section class="chapter-group">
        <h3>${title}</h3>${list.map(c => `<a href="${c.href}">
          <span class="index-no">${c.num}</span><strong>${c.title}</strong>
          <span class="summary">${c.summary}</span><span class="go" aria-hidden="true">→</span>
        </a>`).join('')}</section>`);
    }
  });

  const menus = $$('.group', nav);
  let pinned = null;
  function openGroup(active = null, pin = false) {
    pinned = pin ? active : null;
    for (const box of menus) {
      box.classList.toggle('open', box === active);
      $('button', box).setAttribute('aria-expanded', box === active || mobile.matches);
    }
  }

  function setDrawer(which) {
    openGroup();
    nav.classList.toggle('visible', which === 'nav');
    menu.setAttribute('aria-expanded', which === 'nav');
    tocPanel?.classList.toggle('visible', which === 'toc');
    tocToggle?.setAttribute('aria-expanded', which === 'toc');
  }

  for (const box of menus) {
    const button = $('button', box);
    box.addEventListener('pointerenter', event => {
      if (!mobile.matches && !pinned && event.pointerType === 'mouse') openGroup(box);
    });
    box.addEventListener('pointerleave', () => {
      if (!pinned && !box.contains(document.activeElement)) openGroup();
    });
    button.addEventListener('click', () => {
      if (!mobile.matches) openGroup(box === pinned ? null : box, true);
    });
    button.addEventListener('keydown', event => {
      if (event.key !== 'ArrowDown') return;
      event.preventDefault();
      openGroup(box, true);
      $('a', box).focus();
    });
    box.addEventListener('focusout', event => {
      if (box.contains(event.relatedTarget) || !box.classList.contains('open')) return;
      openGroup();
    });
  }

  menu.addEventListener('click', () => {
    const expand = !nav.classList.contains('visible');
    setDrawer(expand ? 'nav' : null);
    if (expand) $('.home-link').focus({preventScroll: true});
  });
  tocToggle?.addEventListener('click', () => {
    setDrawer('toc');
    $('.toc-close').focus({preventScroll: true});
  });
  $('.toc-close')?.addEventListener('click', () => { setDrawer(); tocToggle.focus(); });
  document.addEventListener('click', event => {
    if (event.target.closest('.group > button, .nav-toggle, .toc-toggle')) return;
    if (event.target.closest('.toc-wrapper') && !event.target.closest('a')) return;
    if (event.target.closest('.navbar-links') && !event.target.closest('a')) return;
    setDrawer();
  });
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || $('dialog[open]')) return;
    if (nav.classList.contains('visible')) menu.focus();
    else if (tocPanel?.classList.contains('visible')) tocToggle.focus();
    else $('.group.open button')?.focus();
    setDrawer();
  });
  function adaptMenu() {
    setDrawer();
    for (const box of menus) $('button', box).disabled = mobile.matches;
  }
  mobile.addEventListener('change', adaptMenu);
  matchMedia('(max-width: 1040px)').addEventListener('change', () => setDrawer());
  adaptMenu();

  function chapterSearch() {
    const dialog = document.createElement('dialog');
    dialog.className = 'search';
    dialog.setAttribute('aria-label', '搜索章节');
    dialog.innerHTML = `<form>
      <input type="search" placeholder="输入章节名或关键词，如 KCODE" aria-label="章节名或关键词" autofocus>
      <button type="button" aria-label="关闭搜索">×</button>
      </form><div class="results"></div>`;
    document.body.append(dialog);
    const field = $('input', dialog);
    const results = $('.results', dialog);
    function update() {
      const query = field.value.toLowerCase().trim().split(/\s+/);
      const matches = chapters.filter(c => {
        const tokens = [c.num, groups[c.group], c.title, c.summary, c.terms].join(' ').toLowerCase();
        return query.every(q => tokens.includes(q));
      });
      results.innerHTML = matches.map(link).join('') || '<p role="status">没有匹配的章节，请换一个关键词。</p>';
      results.scrollTop = 0;
    }
    function open() {
      setDrawer();
      field.value = '';
      update();
      dialog.showModal();
      field.focus();
    }
    $('.find').addEventListener('click', open);
    field.addEventListener('input', update);
    $('form', dialog).addEventListener('submit', e => { e.preventDefault(); $('a', results)?.click(); });
    $('button', dialog).addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', e => { if (e.target === dialog || e.target.closest('a')) dialog.close(); });
    dialog.addEventListener('keydown', e => {
      if (!['ArrowUp', 'ArrowDown'].includes(e.key)) return;
      e.preventDefault();
      const nodes = [field, ...$$('a', results)];
      const next = nodes.indexOf(document.activeElement) + (e.key === 'ArrowUp' ? -1 : 1);
      nodes[(next + nodes.length) % nodes.length].focus();
    });
    document.addEventListener('keydown', e => {
      if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey || $('dialog[open]')) return;
      if (e.target.matches('input, textarea, [contenteditable]')) return;
      e.preventDefault();
      open();
    });
  }

  function overview() {
    // Each column represents seven bits. Three rows of 20 groups make one full block.
    $('.matrix').innerHTML = '<i></i>'.repeat(60);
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

  function formatTable(table) {
    const frame = document.createElement('div');
    frame.className = 'table-wrap' + (table.rows.length > 40 ? ' table-tall' : '');
    frame.tabIndex = 0;
    frame.setAttribute('role', 'region');
    frame.setAttribute('aria-label', [...table.rows[0].cells].map(cell => cell.textContent).join('、'));
    table.before(frame);
    frame.append(table);
    const rows = [...table.rows].slice(1);
    for (const [i, head] of [...table.rows[0].cells].entries()) {
      head.scope = 'col';
      const columns = rows.map(row => row.cells[i]).filter(Boolean);
      const numeric = columns.filter(cell => /^[-−+]?[\d,.]+\s*(%|GHz|MHz|ns|ps|ms|µs|bit|B)?$/.test(cell.textContent.trim()));
      if (columns.length && numeric.length / columns.length >= .8) {
        [head, ...columns].forEach(cell => cell.classList.add('numeric'));
      }
    }
  }

  function formatCode(pre) {
    const block = document.createElement('div');
    const language = $('code', pre)?.className.replace('language-', '') || 'text';
    block.className = 'code-block';
    block.classList.toggle('log', ['text', 'log'].includes(language));
    block.innerHTML = '<div><span></span><button type="button">复制</button></div>';
    $('span', block).textContent = language;
    pre.before(block);
    block.append(pre);
    pre.tabIndex = 0;
    const copy = $('button', block);
    let timeout;
    copy.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(pre.textContent);
        copy.textContent = '已复制';
      } catch {
        const area = document.createElement('textarea');
        area.value = pre.textContent;
        area.className = 'copy-source';
        document.body.append(area);
        area.select();
        try {
          copy.textContent = document.execCommand('copy') ? '已复制' : '复制失败';
        } catch {
          copy.textContent = '复制失败';
        } finally {
          area.remove();
          copy.focus({preventScroll: true});
        }
      }
      clearTimeout(timeout);
      timeout = setTimeout(() => { copy.textContent = '复制'; }, 1800);
    });
  }

  function buildContents(article) {
    const toc = $('#toc');
    const headings = $$('h2, h3', article);
    let section;
    const links = headings.map((heading, i) => {
      heading.id = 'toc-' + i;
      const level = heading.tagName === 'H2' ? 2 : 3;
      const anchor = document.createElement('a');
      anchor.href = '#' + heading.id;
      anchor.textContent = heading.textContent;
      anchor.className = 'level-' + level;
      if (level === 2) {
        const row = document.createElement('div');
        row.className = 'toc-row';
        row.append(anchor);
        section = document.createElement('div');
        section.className = 'subsections';
        section.id = 'subs-' + i;
        toc.append(row, section);
      } else {
        if (!section.childElementCount) {
          const fold = document.createElement('button');
          fold.className = 'toc-arrow';
          fold.type = 'button';
          fold.setAttribute('aria-label', '展开或收起 ' + section.previousElementSibling.textContent);
          fold.setAttribute('aria-expanded', 'true');
          fold.setAttribute('aria-controls', section.id);
          fold.addEventListener('click', () => {
            const subs = document.getElementById(fold.getAttribute('aria-controls'));
            subs.hidden = !subs.hidden;
            fold.setAttribute('aria-expanded', !subs.hidden);
            sync();
          });
          section.previousElementSibling.append(fold);
        }
        section.append(anchor);
      }
      return anchor;
    });

    let active, frame, allowFollow = 0;
    function sync() {
      frame = 0;
      const top = $('.navbar').offsetHeight + 54;
      let i = headings.findLastIndex(h => h.getBoundingClientRect().top <= top);
      if (window.scrollY + innerHeight >= document.documentElement.scrollHeight - 2) i = headings.length - 1;
      let item = links[Math.max(i, 0)];
      if (!item) return;
      if (item.parentElement.hidden) item = item.parentElement.previousElementSibling.firstElementChild;
      if (item === active) return;
      active?.removeAttribute('aria-current');
      active = item;
      active.setAttribute('aria-current', 'location');
      if (performance.now() < allowFollow) return;
      const target = item.getBoundingClientRect();
      const port = toc.getBoundingClientRect();
      if (target.bottom > port.bottom || target.top < port.top) {
        toc.scrollTop += target.top - port.top - port.height / 3;
      }
    }
    for (const name of ['wheel', 'pointerdown', 'touchstart']) {
      toc.addEventListener(name, () => { allowFollow = performance.now() + 4000; }, {passive: true});
    }
    const schedule = () => { if (!frame) frame = requestAnimationFrame(sync); };
    window.addEventListener('scroll', schedule, {passive: true});
    window.addEventListener('resize', schedule);
    new ResizeObserver(schedule).observe(article);
    sync();
    // Positioned after Markdown is rendered, including when opened from a local file.
    if (/^#toc-\d+$/.test(location.hash)) {
      const target = document.getElementById(location.hash.slice(1));
      target?.scrollIntoView();
    }
  }

  function renderChapter() {
    const c = chapters[current];
    $('#chapter-label').innerHTML = `<a href="./index.html#chapters">${groups[c.group]}</a><span>/</span>第 ${c.num} 章`;
    const prev = chapters[current - 1];
    const next = chapters[current + 1];
    $('.page-nav').innerHTML = `<a href="${prev?.href || './index.html'}">
        <small>← ${prev ? '上一章' : '返回'}</small><strong>${prev?.title || '首页'}</strong></a>
      <a href="${next?.href || './index.html#chapters'}">
        <small>${next ? '下一章' : '返回'} →</small><strong>${next?.title || '章节目录'}</strong></a>`;
    const article = $('#article');
    const source = $('#md').textContent.trim();
    if (!window.marked?.parse) {
      const raw = document.createElement('pre');
      raw.className = 'md-offline-fallback';
      raw.textContent = source;
      article.append(raw);
      tocToggle.hidden = tocPanel.hidden = true;
      return;
    }
    article.innerHTML = window.marked.parse(source);
    for (const img of $$('p > img:only-child', article)) {
      const para = img.parentElement;
      const note = para.nextElementSibling;
      const figure = document.createElement('figure');
      para.replaceWith(figure);
      figure.append(img);
      if (note?.matches('blockquote')) {
        const caption = document.createElement('figcaption');
        caption.append(...note.childNodes);
        figure.append(caption);
        note.remove();
      }
    }
    for (const box of $$('li > input[type=checkbox]', article)) {
      box.closest('li').classList.add('task');
    }
    $$('table', article).forEach(formatTable);
    $$('pre', article).forEach(formatCode);
    buildContents(article);
  }

  chapterSearch();
  if (directory) overview();
  else if (current >= 0) renderChapter();
})();
/* ymzhu 2026-12-24 18:57 */
