/* The directory, menus and reading order share one set of chapters. */
(() => {
  'use strict';

  const $ = (selector, node = document) => node.querySelector(selector);
  const $$ = (selector, node = document) => [...node.querySelectorAll(selector)];
  $('.navbar').innerHTML = `<div class="shell navbar-inner">
      <a class="brand" href="./index.html" aria-label="HK1V11 综合与签核实践首页">
        <svg viewBox="0 0 32 32" aria-hidden="true"><path d="M5 20h5V10h6v12h6V12h5"/></svg>
        HK1V11 <span>Signoff</span>
      </a>
      <div class="navbar-links" id="nav-links">
        <a href="./index.html" class="home-link">首页</a>
      </div>
      <div class="nav-tools">
        <button type="button" class="find" data-search aria-keyshortcuts="/ Control+k Meta+k" aria-haspopup="dialog" aria-label="搜索全站">
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="10" r="6.5"/><path d="m15 15 5 5"/></svg>
          <span>搜索全站</span><kbd>/</kbd>
        </button>
        <button type="button" id="motionToggle" class="navbar-motion" aria-pressed="true" aria-label="页面动效" title="切换动效与静态模式">动效</button>
        <button type="button" class="nav-toggle" aria-controls="nav-links" aria-expanded="false" aria-label="章节导航"><span></span></button>
      </div>
    </div>`;
  const groups = ["综合与验证", "时序与功耗", "排障与复盘", "时钟专题"];
  const chapters = [
    [0, "ch01-env", "环境与配置", "配置 design.set、工艺库和分析角"],
    [0, "ch02-rtl-check", "RTL 检查", "用 CKF 和 nLint 检查连接与语法"],
    [0, "ch03-synthesis", "综合", "核对 DC 和 PT 的约束分支"],
    [0, "ch04-lec", "LEC 验证", "检查网表与 RTL 的逻辑等价性"],
    [1, "ch05-apr-signoff", "APR SIGNOFF", "核对网表、postcts.sdc 和 SPEF"],
    [1, "ch06-postpt", "POSTPT", "沿时钟树读懂余量与时钟偏差"],
    [1, "ch07-memory-power", "Memory 与功耗", "生成 mem_wrap，运行 PTPX 仿真"],
    [1, "ch08-powerpro", "PowerPro 功耗评估", "按测试图案对比 RTL 功耗"],
    [1, "ch09-to-signoff", "TO SIGNOFF", "复核 PT 汇总、时钟约束与偏差窗口"],
    [2, "ch10-warstories", "排障实录", "从 21 个案例追查约束失效的原因"],
    [2, "ch11-violation-atlas", "违例归因", "逐条分析约束收窄后的 482 条违例"],
    [2, "ch12-constraint-tutorial", "时序约束入门", "判断多周期路径与跨时钟域例外"],
    [2, "ch13-toolchain-map", "目录与工具链", "追踪脚本输入、输出和报告版本"],
    [2, "ch14-violation-disposition", "违例分组处置", "对照 RTL 和约束决定如何修复"],
    [2, "ch15-memory-jogger", "G13 打拍记录", "回看长码、短码分支的修改和回归"],
    [2, "ch16-dc1004-review", "1004 DC 复核", "追查 setup 违例从 452 条降至 11 条的原因"],
    [2, "ch17-rtl-1006-sync", "1006 RTL 同步", "核对源码清单与综合使用的版本"],
    [3, "ch18-skew", "Clock Skew 原理与实测", "从采样边沿读到 skew 报告"],
    [3, "ch19-skew-audit", "Skew 报告复核", "复查 10 月 15 日的探针和读数"],
    [3, "ch20-half-cycle-mutual-blocking", "半周期路径", "分析 setup 与 hold 互相制约的原因"],
    [3, "ch21-skew-probe-audit", "Skew 探针更正", "定位 DPLC CLKB 假出窗的原因"]
  ].map(([group, id, title, summary], i) => ({
    group, id, title, summary, num: String(i + 1).padStart(2, '0'), href: `./${id}.html`
  }));
  const page = document.body.dataset.page;
  const otherPages = {
    'learning-path': {group: 0, title: '学习路径', href: './learning-path.html'},
    'cases': {group: 2, title: '实战与复盘索引', href: './cases.html'},
    'tosignoff-1223': {group: 1, title: 'TOSIGNOFF 1223 历史记录', href: './tosignoff-1223.html'}
  };
  if (page === 'index') $('.home-link').setAttribute('aria-current', 'page');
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
    nav.insertAdjacentHTML('beforeend', `<div class="group${(chapters[current] || otherPages[page])?.group === i ? ' current' : ''}">
      <button type="button" aria-expanded="false" aria-controls="group-${i}">${title}<span aria-hidden="true"></span></button>
      <div id="group-${i}" class="dropdown">${list.map(link).join('')}</div>
    </div>`);
    for (const item of Object.values(otherPages).filter(item => item.group === i)) {
      $('#group-' + i).insertAdjacentHTML('beforeend', `<a class="related" href="${item.href}"${item === otherPages[page] ? ' aria-current="page"' : ''}><span aria-hidden="true">↗</span>${item.title}</a>`);
    }
    if (directory) {
      directory.insertAdjacentHTML('beforeend', `<section class="chapter-group">
        <h3>${title}</h3>${list.map(c => `<a href="${c.href}">
          <span class="index-no">${c.num}</span><strong>${c.title}</strong>
          <span class="summary">${c.summary}</span><span class="go" aria-hidden="true">→</span>
        </a>`).join('')}</section>`);
    }
  });
  if (directory) {
    const utility = Object.entries(otherPages).map(([key, item]) => `<a href="${item.href}">
      <span class="index-no">↗</span><strong>${item.title}</strong>
      <span class="summary">从独立入口继续阅读</span><span class="go" aria-hidden="true">→</span>
    </a>`).join('');
    directory.insertAdjacentHTML('beforeend', `<section class="chapter-group home-utility">
      <h3>独立入口</h3>${utility}</section>`);
  }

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


  const label = $('#chapter-label');
  if (!label) return;
  const chapter = chapters[current];
  const item = chapter || otherPages[page];
  label.innerHTML = `<a href="./index.html#chapters">${groups[item.group]}</a><span>/</span>${chapter ? '第 ' + chapter.num + ' 章' : item.title}`;
  const directoryLink = {title: '章节目录', href: './index.html#chapters'};
  let previous = directoryLink, next = chapters[0];
  if (chapter) {
    previous = chapters[current - 1] || otherPages['learning-path'];
    next = chapters[current + 1] || directoryLink;
  } else if (page === 'cases') {
    next = chapters[9];
  } else if (page === 'tosignoff-1223') {
    next = chapters[8];
  }
  $('#page-nav').innerHTML = `<a class="prev" href="${previous.href}"><small>← ${previous.num ? '上一章' : '返回'}</small><strong>${previous.title}</strong></a>
    <a class="next" href="${next.href}"><small>${next.num ? (chapter ? '下一章' : '前往') : '返回'} →</small><strong>${next.title}</strong></a>`;
})();
/* ymzhu 2026-12-25 10:57 */
/* ymzhu 2026-12-25 11:40 */
