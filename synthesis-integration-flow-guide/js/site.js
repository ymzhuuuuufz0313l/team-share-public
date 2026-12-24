/* The directory, menus, search and reading order share one set of chapters. */
(() => {
  'use strict';

  const $ = (selector, node = document) => node.querySelector(selector);
  const $$ = (selector, node = document) => [...node.querySelectorAll(selector)];
  const groups = ['综合与验证', '时序与功耗', '清单与工具'];
  const chapters = [
    [0, "environment", "环境与配置", "配置 design.set、库和 filelist"],
    [0, "rtl-check", "RTL 检查", "用 CKF 和 nLint 排查连接与语法问题"],
    [0, "synthesis-upf", "综合", "运行 DC 或 Genus，检查约束和报告"],
    [0, "lec", "LEC 验证", "在三个交付节点核对逻辑等价性"],
    [1, "signoff-timing", "APR SIGNOFF", "校验交付版本，发布网表和约束"],
    [1, "pt-intro", "POSTPT", "配置 PrimeTime，解读余量和时钟偏差"],
    [1, "memory-power", "Memory 与功耗", "生成 mem_wrap，运行 PTPX 功耗仿真"],
    [1, "powerpro", "PowerPro 功耗评估", "检查 RTL 功耗报告，对照项目实测"],
    [1, "to-signoff", "TO SIGNOFF", "复查五份 CSV、IO 和时钟约束覆盖"],
    [2, "faq", "FAQ 与清单", "按常见问题核对交付条件"],
    [2, "learning-path", "学习路径", "分六步练习并记录进度"],
    [2, "script-dict", "脚本字典", "按任务查找文件、命令和变量"]
  ].map(([group, id, title, summary], i) => ({
    group, id, title, summary, num: String(i + 1).padStart(2, '0'), href: './' + id + '.html'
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
      if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
      event.preventDefault();
      openGroup(box, true);
      $$('a', box).at(event.key === 'ArrowDown' ? 0 : -1).focus();
    });
    box.addEventListener('keydown', event => {
      if (mobile.matches || !event.target.closest('a')) return;
      const items = $$('a', box);
      const i = items.indexOf(document.activeElement);
      const next = {ArrowUp: i - 1, ArrowDown: (i + 1) % items.length, Home: 0, End: -1}[event.key];
      if (next === undefined) return;
      event.preventDefault();
      items.at(next).focus();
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
    $('#toc [aria-current]')?.scrollIntoView({block: 'nearest'});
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
    let major = 0, minor = 0;
    for (const heading of headings) {
      const first = heading.firstChild;
      if (first?.nodeType === Node.TEXT_NODE) {
        first.nodeValue = first.nodeValue.replace(/^\s*\d+(\.\d+)*[.、]?\s+/, '');
      }
      if (heading.tagName === 'H2') {
        minor = 0;
        heading.prepend(++major + '. ');
      } else {
        heading.prepend(major + '.' + ++minor + ' ');
      }
    }
    let section;
    const links = headings.map((heading, i) => {
      heading.id = 'sec-' + i;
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
  }

  function enableChecklist(article) {
    const progress = $('#check-progress');
    if (!progress) return;
    const boxes = $$('li > input[type=checkbox]', article);
    const key = 'learning-path-checks';
    let state = {};
    try {
      const saved = JSON.parse(localStorage.getItem(key));
      if (saved && typeof saved === 'object') state = saved;
    } catch { /* Storage can be disabled when reading from a local file. */ }
    progress.innerHTML = '<span class="progress-text" role="status"></span>' +
      '<div class="progress-bar"><div class="progress-fill"></div></div>' +
      '<button type="button" id="check-reset">重置进度</button>';
    function refresh() {
      const done = boxes.filter(box => box.checked).length;
      $('.progress-text', progress).textContent = '已完成 ' + done + ' / ' + boxes.length + ' 项';
      $('.progress-fill', progress).style.width = Math.round(done / boxes.length * 100) + '%';
    }
    boxes.forEach((box, i) => {
      const item = box.closest('li');
      box.disabled = false;
      box.id = 'lp-' + i;
      box.checked = !!state[box.id];
      box.setAttribute('aria-label', item.textContent.trim());
      item.classList.toggle('done', box.checked);
      box.addEventListener('change', () => {
        state[box.id] = box.checked;
        item.classList.toggle('done', box.checked);
        try { localStorage.setItem(key, JSON.stringify(state)); } catch { /* In-memory progress only. */ }
        refresh();
      });
    });
    $('#check-reset').addEventListener('click', () => {
      state = {};
      try { localStorage.removeItem(key); } catch { /* In-memory progress only. */ }
      for (const box of boxes) {
        box.checked = false;
        box.closest('li').classList.remove('done');
      }
      refresh();
    });
    refresh();
  }

  // Each mode uses the same 21 clock objects. Keep filtering local for offline use.
  function initialiseClockAudit() {
    const audit = document.getElementById('clock-audit');
    if (!audit) return;
    const filter = document.getElementById('clock-filter');
    const count = document.getElementById('clock-count');
    const rows = Array.from(audit.querySelectorAll('tbody tr'));
    const modes = audit.querySelectorAll('button[data-mode]');
    function render(mode) {
      audit.dataset.mode = mode;
      modes.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.mode === mode)));
      const index = mode === '1p' ? 0 : 1;
      let shown = 0, missing = 0, withPins = 0;
      rows.forEach(row => {
        const gap = row.dataset.covered === '0';
        const active = gap && row.dataset.seq[index] === '1';
        row.hidden = !(filter.value === 'all' || row.dataset.kind === filter.value ||
                       (filter.value === 'gap' && gap) || (filter.value === 'active' && active));
        if (!row.hidden) {
          shown++;
          if (gap) missing++;
          if (active) withPins++;
        }
      });
      count.textContent = mode.toUpperCase() + ' · 显示 ' + shown + ' 个时钟，' +
        (missing ? missing + ' 个缺直接约束，其中 ' + withPins + ' 个有时序引脚。' : '均有直接 setup 和 hold 约束。');
    }
    modes.forEach(button => button.addEventListener('click', () => render(button.dataset.mode)));
    filter.addEventListener('change', () => render(audit.dataset.mode));
    render(audit.dataset.mode);
  }

  function settleChapter(article) {
    // Do not move readers who have already started navigating.
    const initialTarget = location.hash.slice(1);
    const initialNavigation = new AbortController();
    for (const eventName of ['wheel', 'touchstart', 'pointerdown', 'keydown', 'hashchange']) {
      window.addEventListener(eventName, () => initialNavigation.abort(),
        {once: true, passive: true, signal: initialNavigation.signal});
    }

    // The glossary processes the page first, while chart sources are still fenced code.
    let chartReady;
    document.addEventListener('DOMContentLoaded', () => {
      const legend = $('.cmd-legend', article);
      if (legend) ($('h1 + p', article) || $('h1', article)).after(legend);
      const blocks = article.querySelectorAll('pre > code.language-mermaid');
      if (!blocks.length) return;
      if (typeof mermaid === 'undefined') {
        blocks.forEach(code => {
          code.parentElement.hidden = false;
          formatCode(code.parentElement);
        });
        return;
      }
      blocks.forEach(code => {
        const div = document.createElement('div');
        div.className = 'mermaid';
        div.textContent = code.textContent;
        code.parentElement.replaceWith(div);
      });
      mermaid.initialize({
        startOnLoad: false,
        theme: window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'default'
      });
      const diagrams = $$('.mermaid', article);
      chartReady = mermaid.run({nodes: diagrams}).then(() => {
        for (const diagram of diagrams) {
          const svg = $('svg', diagram);
          if (!svg) continue;
          // Mermaid reuses edge names when several charts start with A and B.
          for (const edge of $$('path[id^="L-"]', svg)) edge.id = svg.id + '-' + edge.id;
          svg.style.minWidth = Math.ceil(svg.viewBox.baseVal.width * .8) + 'px';
          diagram.tabIndex = 0;
          diagram.setAttribute('role', 'region');
          diagram.setAttribute('aria-label', '流程图，可横向滚动查看');
        }
      }).catch(() => {
        diagrams.forEach((diagram, i) => {
          const source = document.createElement('pre');
          source.append(blocks[i]);
          diagram.replaceWith(source);
          formatCode(source);
        });
      });
    }, {once: true});
    window.addEventListener('load', async () => {
      if (!initialTarget) return initialNavigation.abort();
      await Promise.allSettled([chartReady, document.fonts.ready]);
      requestAnimationFrame(() => {
        const target = document.getElementById(initialTarget);
        if (target && !initialNavigation.signal.aborted && article.contains(target) &&
            location.hash === '#' + initialTarget && performance.getEntriesByType('navigation')[0]?.type !== 'back_forward') {
          target.scrollIntoView({block: 'start', behavior: 'instant'});
        }
        initialNavigation.abort();
      });
    }, {once: true});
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
      if (para.textContent.trim()) continue;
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
    $$('table', article).filter(table => !table.closest('#clock-audit')).forEach(formatTable);
    for (const pre of $$('pre', article)) {
      // The deferred chart library must not block the text, navigation or search.
      if ($('.language-mermaid', pre)) pre.hidden = true;
      else formatCode(pre);
    }
    enableChecklist(article);
    initialiseClockAudit();
    settleChapter(article);
    buildContents(article);
  }

  window.guide = { chapters, closeMenus: () => setDrawer() };
  if (directory) overview();
  else if (current >= 0) renderChapter();
})();
/* ymzhu 2026-12-24 20:33 */
