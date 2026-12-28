/* fx.js — PAGE FX v2 特效引擎（2026-11-02 ymzhu；v4 零重载切换架构不变）
   v2 新增（2026-11-02，预览版，仅 hk1v11-longcode-420b-verification 一站，待用户验收后再同步全仓库副本）：
     ① hero 标题扫光：init 给 .hero h1 挂 fx-shine（CSS 双层背景 + background-clip:text）；
        扫光与"标题字级升起"互斥——clip-to-text 的父级背景无法稳定穿透拆出的 inline-block
        子 span（transform 中的字形会脱离裁剪），故挂 fx-shine 的 h1 不再拆字（splitHero 直接返回）；
     ② chip 微弹：hero meta chips 与 .stat 卡片加 fx-pop（spring 上浮缩放入场，stagger 错拍）；
     ③ 噪点纹理 / 缓动令牌：纯 CSS 侧（fx.css §3/§15），JS 无改动。
   接管原内联 IIFE 的全部职责（模式解析 / #motionToggle / img src 交换 / 滚动重播）
   + 页面级特效：滚动进度条 / 滚动显现 / 蓝图底纹 / 导航阴影 / 返回顶部 /
     hero 网格漂移与光晕 / 标题扫光（v2）/ 标题字级升起（逐字 assert；无扫光时）/ 数字滚动 /
     表格行级联 / 章节标题画线 / chip 微弹（v2）。
   v4 = blueprint-ui-style skill「动画/静态双版 SVG 站点架构 v4」§2 运行时切换契约（治切换错位/闪跳）：
     ① 布局锁定：SVG img 加载完成即写 aspect-ratio + width:100%/height:auto，此后任何
        src 变化盒子尺寸恒定 → 切换零位移；② 预载后交换：先 new Image() 预载目标版，
        onload 才赋 img.src（onerror 保持原 src 防断图），全程禁止 ?v=时间戳 强刷；
     (v4.1) scroll replay = same-src reassign (restart animations, zero network, node unchanged). Old clone-node approach dropped: replacing the node lost external listeners (lightbox zoom broke).
   纯原生、零依赖；隐藏基态 CSS 全部由 html.fx-on 前缀控制（无 JS = 完整静态页面），
   静态模式 = fx-on 移除 + page-static kill 块双保险。 */
(function () {
  'use strict';

  var root = document.documentElement;

  /* ===================== 1. 模式解析（原 IIFE 逻辑原样保留） =====================
     优先级：URL ?motion=static|anim > sessionStorage('motion-mode') > prefers-reduced-motion > anim；默认一律动画模式（2026-10-28 定稿：选择仅会话内记忆，关浏览器即重置为动画） */
  var mq = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : null;
  var param = new URLSearchParams(location.search).get('motion');
  var stored = null;
  try { stored = sessionStorage.getItem('motion-mode'); } catch (e) {}
  var mode = param === 'static' || param === 'anim' ? param
    : (stored === 'static' || stored === 'anim') ? stored
    : (mq && mq.matches ? 'static' : 'anim');

  var btn = document.getElementById('motionToggle');
  if (!btn) {
    /* 全仓库统一模板（2026-10-28 定稿）：按钮放顶部导航。规则见挂载点：
       横向 .navbar-links -> 内联小胶囊；纵向/下拉式 links（practice 站）-> 绝对定位于
       .navbar 右缘居中（不参与 links 布局，绝不独占一行）；无 .navbar -> 右上角固定兜底。 */
    btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'motionToggle';
    btn.title = '点击切换 动画 / 静态 版本';
    btn.setAttribute('aria-pressed', 'true');
    btn.className = 'navbar-motion';
  }

  /* ===================== 1.5. 统一站点 chrome（品牌 / 搜索 / 工具区） =====================
     参考 420b verification 的成熟导航结构，所有 LC_CPUWR 页面共享同一套可访问入口。 */
  var SITE_CHAPTERS = [
    ['首页', 'index.html', 'LC_CPUWR 1216v1'],
    ['引言与归档体系', 'intro.html', '模块定位 目录 归档规则'],
    ['寄存器图解', 'diagrams.html', '1216v1 CHIP_SEL 位段 全景图'],
    ['核心变更时间线', 'timeline.html', '版本 0612 1216v1 变更'],
    ['校验和机制演进', 'checksum.html', 'checksum NG Unlock 首帧'],
    ['寄存器映射与命名', 'regmap.html', '地址 位段 chip_sel'],
    ['寄存器规格交叉验证', 'register-research.html', 'RTL Excel 地址映射'],
    ['验证同步与 Checker', 'verification.html', 'checker case 验证'],
    ['当前状态与后续', 'status.html', '当前基线 待办'],
    ['1104 服务器同步', 'sync-1104.html', '1104 1104v1'],
    ['1106 服务器同步', 'sync-1106.html', '1106 1106v1'],
    ['1106v2 全链更新', 'sync-1106v2.html', '1106v2 历史'],
    ['复位规格与当前例外', 'reset-spec.html', '复位 unlock reset PORSD'],
    ['NG Unlock 专题', 'ngunlock.html', 'NG_UNLOCK_ERR 提案']
  ];

  /* 站点级分组导航。所有章节页与首页共用这套分组，避免首页与正文页出现两套导航口径。 */
  var SITE_GROUPS = [
    {
      label: '当前基线',
      items: [
        ['diagrams.html', '寄存器图解'],
        ['status.html', '当前状态与后续'],
        ['reset-spec.html', '复位规格']
      ]
    },
    {
      label: '寄存器与规格',
      items: [
        ['regmap.html', '寄存器映射'],
        ['register-research.html', '规格交叉验证'],
        ['checksum.html', '校验和机制'],
        ['intro.html', '引言与归档体系']
      ]
    },
    {
      label: '版本与验证',
      items: [
        ['timeline.html', '核心变更时间线'],
        ['verification.html', '验证同步'],
        ['sync-1104.html', '1104 同步'],
        ['sync-1106.html', '1106 同步'],
        ['sync-1106v2.html', '1106v2 全链'],
        ['ngunlock.html', 'NG Unlock 专题']
      ]
    }
  ];

  function currentPageFile() {
    return (location.pathname.split('/').pop() || 'index.html').split('?')[0] || 'index.html';
  }

  function buildGroupedNav() {
    var links = document.getElementById('navbar-links');
    if (!links || links.dataset.groupedNav === '1') return;
    links.dataset.groupedNav = '1';
    links.innerHTML = '';

    var file = currentPageFile();
    var current = file.replace(/_\d{8}\.html$/, '.html');
    var currentType = current === file ? 'page' : 'location';
    var home = document.createElement('a');
    home.href = './index.html';
    home.textContent = '首页';
    if (current === 'index.html') {
      home.classList.add('active');
      home.setAttribute('aria-current', currentType);
    }
    links.appendChild(home);

    SITE_GROUPS.forEach(function (group, groupIndex) {
      var wrap = document.createElement('div');
      wrap.className = 'nav-drop';
      var button = document.createElement('button');
      button.type = 'button';
      button.className = 'nav-drop-btn';
      button.setAttribute('aria-expanded', 'false');
      button.setAttribute('aria-haspopup', 'true');
      button.innerHTML = '<span>' + group.label + '</span><span class="caret" aria-hidden="true"></span>';
      var menu = document.createElement('div');
      menu.className = 'nav-drop-menu';
      menu.id = 'lc-group-' + groupIndex;
      button.setAttribute('aria-controls', menu.id);
      var hasActive = false;

      group.items.forEach(function (item, index) {
        var link = document.createElement('a');
        link.href = './' + item[0];
        link.textContent = item[1];
        link.dataset.navIndex = String(index + 1).padStart(2, '0');
        if (current === item[0]) {
          link.classList.add('active');
          link.setAttribute('aria-current', currentType);
          hasActive = true;
        }
        menu.appendChild(link);
      });

      if (hasActive) wrap.classList.add('active-parent');
      wrap.appendChild(button);
      wrap.appendChild(menu);
      links.appendChild(wrap);
    });
  }

  // Desktop groups support hover, click pinning and keyboard travel. Mobile lists every chapter.
  function bindNav(links, toggle) {
    var mobile = matchMedia('(max-width: 850px)');
    var groups = links.querySelectorAll('.nav-drop');
    var pinned = null;
    function openGroup(active, pin) {
      pinned = pin ? active : null;
      groups.forEach(function (group) {
        group.classList.toggle('open', group === active);
        var button = group.querySelector('button');
        button.setAttribute('aria-expanded', String(mobile.matches || group === active));
      });
    }
    function setDrawer(open) {
      openGroup();
      links.classList.toggle('visible', open);
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? '关闭章节导航' : '打开章节导航');
      document.body.classList.toggle('nav-drawer-open', open);
    }
    groups.forEach(function (group) {
      var button = group.querySelector('button');
      group.addEventListener('pointerenter', function (event) {
        if (!mobile.matches && !pinned && event.pointerType === 'mouse') openGroup(group);
      });
      group.addEventListener('pointerleave', function () {
        if (!pinned && !group.contains(document.activeElement)) openGroup();
      });
      button.addEventListener('click', function (event) {
        event.stopPropagation();
        if (!mobile.matches) openGroup(group === pinned ? null : group, true);
      });
      group.addEventListener('keydown', function (event) {
        if (mobile.matches) return;
        var groupIndex = Array.prototype.indexOf.call(groups, group);
        if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
          event.preventDefault();
          var step = event.key === 'ArrowRight' ? 1 : -1;
          var targetGroup = groups[(groupIndex + step + groups.length) % groups.length];
          openGroup(targetGroup, true);
          targetGroup.querySelector('.nav-drop-btn').focus();
          return;
        }
        if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
        event.preventDefault();
        var items = Array.from(group.querySelectorAll('a'));
        var index = items.indexOf(document.activeElement);
        var next = event.key === 'ArrowDown' ? (index < 0 ? 0 : (index + 1) % items.length) : (index <= 0 ? items.length - 1 : index - 1);
        openGroup(group, true);
        items[next].focus();
      });
      group.addEventListener('focusout', function (event) {
        if (!group.contains(event.relatedTarget) && group.classList.contains('open')) openGroup();
      });
    });
    toggle.addEventListener('click', function () {
      var open = !links.classList.contains('visible');
      setDrawer(open);
      if (open) links.querySelector('a').focus({ preventScroll: true });
    });
    document.addEventListener('click', function (event) {
      if (!toggle.contains(event.target) && !links.contains(event.target)) setDrawer(false);
    });
    document.addEventListener('keydown', function (event) {
      if (event.key !== 'Escape' || document.querySelector('dialog[open]')) return;
      if (links.classList.contains('visible')) toggle.focus();
      else {
        var active = links.querySelector('button[aria-expanded="true"]:enabled');
        if (active) active.focus();
      }
      setDrawer(false);
    });
    function adapt() {
      setDrawer(false);
      groups.forEach(function (group) { group.querySelector('button').disabled = false; });
    }
    mobile.addEventListener('change', adapt);
    adapt();
  }

  function enhanceBrand() {
    var brand = document.querySelector('.navbar-brand');
    if (!brand || brand.dataset.chromeReady === '1') return;
    brand.dataset.chromeReady = '1';
    brand.setAttribute('aria-label', 'HK1V11 LC_CPUWR 1216v1 首页');
    brand.innerHTML = '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M5 20h5V10h6v12h6V12h5"></path></svg><span class="brand-name">LC_CPUWR</span><span class="brand-rev">1216v1</span>';
  }

  function ensureTools() {
    var navbar = document.querySelector('.navbar');
    var inner = document.querySelector('.navbar-inner');
    if (!navbar || !inner) return;
    var tools = inner.querySelector('.nav-tools');
    if (!tools) {
      tools = document.createElement('div');
      tools.className = 'nav-tools';
      inner.appendChild(tools);
    }
    if (!tools.querySelector('.lc-search')) {
      var search = document.createElement('button');
      search.type = 'button';
      search.className = 'lc-search';
      search.setAttribute('aria-haspopup', 'dialog');
      search.setAttribute('aria-label', '搜索章节');
      search.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="10" r="6.5"></circle><path d="m15 15 5 5"></path></svg><span>搜索章节</span><kbd>/</kbd>';
      tools.appendChild(search);
    }
    if (btn) tools.appendChild(btn);
    var links = document.getElementById('navbar-links');
    if (links && !inner.querySelector('.nav-toggle')) {
      var toggle = document.createElement('button');
      toggle.type = 'button';
      toggle.className = 'nav-toggle';
      toggle.setAttribute('aria-controls', 'navbar-links');
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-label', '打开章节导航');
      toggle.innerHTML = '<span aria-hidden="true">☰</span>';
      inner.insertBefore(toggle, tools);
      bindNav(links, toggle);
    }
    return tools;
  }

  function initChapterSearch() {
    var trigger = document.querySelector('.lc-search');
    if (!trigger || trigger.dataset.ready === '1') return;
    trigger.dataset.ready = '1';
    var dialog = document.createElement('dialog');
    dialog.className = 'lc-search-dialog';
    dialog.setAttribute('aria-label', '搜索章节');
    dialog.innerHTML = '<form method="dialog"><input type="search" placeholder="输入章节名或关键词，如 1216v1" aria-label="章节名或关键词"><button type="button" aria-label="关闭搜索">×</button></form><div class="lc-search-results" role="listbox"></div>';
    document.body.appendChild(dialog);
    var field = dialog.querySelector('input');
    var results = dialog.querySelector('.lc-search-results');
    function update() {
      var query = field.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
      var matches = SITE_CHAPTERS.filter(function (item) {
        var haystack = item.join(' ').toLowerCase();
        return !query.length || query.every(function (q) { return haystack.indexOf(q) !== -1; });
      });
      results.innerHTML = matches.map(function (item) {
        return '<a href="./' + item[1] + '"><span class="search-index">' + String(SITE_CHAPTERS.indexOf(item) + 1).padStart(2, '0') + '</span><span><strong>' + item[0] + '</strong><small>' + item[2] + '</small></span></a>';
      }).join('') || '<p role="status">没有匹配的章节，请换一个关键词。</p>';
    }
    function openSearch() { field.value = ''; update(); dialog.showModal(); field.focus(); }
    trigger.addEventListener('click', openSearch);
    field.addEventListener('input', update);
    dialog.querySelector('button').addEventListener('click', function () { dialog.close(); });
    dialog.addEventListener('click', function (event) { if (event.target === dialog || event.target.closest('a')) dialog.close(); });
    document.addEventListener('keydown', function (event) {
      if (event.key !== '/' || event.ctrlKey || event.metaKey || event.altKey || dialog.open) return;
      if (event.target.matches('input, textarea, [contenteditable]')) return;
      event.preventDefault(); openSearch();
    });
  }

  /* 统一旧版 LC_CPUWR 页的阅读壳层。正文仍由各页自己的 Markdown 提供，
     这里只补新版 Skill 要求的章节信息、结论导语和窄屏抽屉入口。 */
  function enhanceReadingShell() {
    var container = document.querySelector('.container.with-toc');
    var article = document.getElementById('article');
    if (!container || !article) return;
    document.body.dataset.page = currentPageFile().replace(/\.html$/, '') || 'index';
    var title = article.querySelector('h1');
    if (title && !article.querySelector('.reading-kicker')) {
      var titleMatch = title.textContent.trim().match(/^([^、\s]+)[、.．]\s*(.*)$/);
      var kicker = document.createElement('div');
      kicker.className = 'reading-kicker';
      if (titleMatch) {
        var number = document.createElement('span');
        number.textContent = titleMatch[1];
        var chapterName = titleMatch[2].split(/[·：:]/)[0].trim();
        var name = document.createElement('span');
        name.textContent = chapterName;
        kicker.appendChild(number);
        var separator = document.createElement('b');
        separator.textContent = '/';
        kicker.appendChild(separator);
        kicker.appendChild(name);
      } else {
        kicker.textContent = (SITE_CHAPTERS.filter(function (item) { return item[1] === currentPageFile(); })[0] || ['', title.textContent.trim()])[0];
      }
      article.insertBefore(kicker, title);
    }
    if (title && title.nextElementSibling && /^(BLOCKQUOTE|P)$/.test(title.nextElementSibling.tagName)) {
      title.nextElementSibling.classList.add('reading-lead');
    }
    article.querySelectorAll('table').forEach(function (table) {
      if (table.closest('.table-scroll')) return;
      var scroller = document.createElement('div');
      scroller.className = 'table-scroll';
      table.before(scroller);
      scroller.appendChild(table);
    });
    var toc = document.getElementById('toc-wrapper');
    var tocToggle;
    function closeToc() {
      if (!toc) return;
      toc.classList.remove('visible');
      if (tocToggle) tocToggle.setAttribute('aria-expanded', 'false');
    }
    if (toc && !toc.querySelector('.toc-mobile-head')) {
      var head = document.createElement('div');
      head.className = 'toc-mobile-head';
      head.innerHTML = '<strong>本页目录</strong><button type="button" aria-label="关闭本页目录">×</button>';
      toc.insertBefore(head, toc.firstChild);
      head.querySelector('button').addEventListener('click', function () {
        closeToc();
      });
    }
    if (toc && !document.querySelector('.toc-toggle')) {
      tocToggle = document.createElement('button');
      tocToggle.type = 'button';
      tocToggle.className = 'toc-toggle';
      tocToggle.textContent = '本页目录';
      tocToggle.setAttribute('aria-expanded', 'false');
      tocToggle.setAttribute('aria-controls', 'toc-wrapper');
      tocToggle.addEventListener('click', function () {
        var open = !toc.classList.contains('visible');
        if (open) {
          var navLinks = document.getElementById('navbar-links');
          var navToggle = document.querySelector('.nav-toggle');
          if (navLinks) navLinks.classList.remove('visible');
          if (navToggle) navToggle.setAttribute('aria-expanded', 'false');
          document.body.classList.remove('nav-drawer-open');
        }
        toc.classList.toggle('visible', open);
        tocToggle.setAttribute('aria-expanded', String(open));
      });
      container.parentNode.insertBefore(tocToggle, container);
    }
    if (toc && !tocToggle) tocToggle = document.querySelector('.toc-toggle');
    if (toc) {
      toc.addEventListener('click', function (event) {
        if (event.target.closest('a') && matchMedia('(max-width: 850px)').matches) closeToc();
      });
      document.addEventListener('click', function (event) {
        if (toc.classList.contains('visible') && !toc.contains(event.target) && !(tocToggle && tocToggle.contains(event.target))) closeToc();
      });
      document.addEventListener('keydown', function (event) {
        if (event.key === 'Escape' && toc.classList.contains('visible')) {
          closeToc();
          if (tocToggle) tocToggle.focus();
        }
      });
    }
  }

  /* ===================== 2. SVG img 零重载交换 + 布局锁定 + same-src 重播（v4 契约） =====================
     全站统一 /anim/ 目录约定：页面默认引用动画版；静态模式 = 路径去掉 /anim/ 段。
     首次交换前把原始 src 记入 img.dataset.fxAnim，回程动效模式原样恢复
     （修复 v2 缺陷：静态→动效时把 images/anim/ 错重建为 ./anim/ 导致断图）。
     无 /anim/ 的单文件图（无静态对照）两模式原样保留。
     v4 三铁律（SKILL「动画/静态双版 SVG 站点架构 v4」§2，2026-10-28）：
     a) 布局锁定：加载完成即锁 aspect-ratio，src 任何变化盒子尺寸恒定 → 切换零位移；
     b) 预载后交换：目标版 onload 才落 src，失败保持原 src；全程禁止 ?v=时间戳 强刷；
     (v4.1) scroll replay = same-src reassign (restart animations, zero network, node unchanged). Old clone-node approach dropped: replacing the node lost external listeners (lightbox zoom broke). */
  var svgIo = null;
  function isSvgImg(img) {
    /* 只处理 src 以 .svg 结尾（可带 ?query）的 img */
    return /\.svg(\?|$)/.test(img.getAttribute('src') || '');
  }
  function svgImgs() {
    return Array.prototype.filter.call(document.querySelectorAll('img'), isSvgImg);
  }
  function staticSrcsOf(str) {
    /* 去掉 src 中的 /anim/ 段还原静态版候选（按优先级，与 scripts/check_anim_pairs.py static_candidates 同语义）：
       anim/foo.svg → [./foo.svg]；images/anim/foo.svg → [images/svg/foo.svg, images/foo.svg]（2026-11-30 起 hk1v11 站
       静态版统一在 images/svg/，其它站旧布局 images/ 兜底；swapSrc 按序预加载，第一个可加载的才切换）。无 /anim/ 原样返回单候选。 */
    var s2 = (str || '').split('?')[0];
    var idx = s2.indexOf('/anim/');
    if (idx === -1) return [s2];
    var prefix = s2.slice(0, idx).replace(/\/+$/, '');
    var name = s2.split('/').pop();
    var base = (prefix ? prefix + '/' : './') + name;
    if (prefix === 'images' || prefix.slice(-7) === '/images') return [prefix + '/svg/' + name, base];
    return [base];
  }
  function staticSrcOf(str) { return staticSrcsOf(str)[0]; }
  function animSrcOf(img) {
    if (img.dataset.fxAnim) return img.dataset.fxAnim;
    var s2 = (img.getAttribute('src') || '').split('?')[0];
    img.dataset.fxAnim = s2;
    return s2;
  }
  /* a) 布局锁定：已加载完成（complete && naturalWidth>0）的立即锁；未加载的挂一次性
        load 后锁（listener 挂在元素上，中途换 src 不丢失）。静态/动画两版同 viewBox，
        比例一致 → 盒子在任何 src 变化下恒定，零位移。 */
  function lockBox(img) {
    if (img.dataset.fxLocked === '1') return;
    if (!(img.complete && img.naturalWidth > 0)) return;
    img.style.aspectRatio = img.naturalWidth + '/' + img.naturalHeight;
    img.style.width = '100%';
    img.style.height = 'auto';
    img.dataset.fxLocked = '1';
  }
  function armLock(img) {
    if (img.complete && img.naturalWidth > 0) { lockBox(img); return; }
    img.addEventListener('load', function () { lockBox(img); }, { once: true });
  }
  /* b) 预载后交换：new Image() 先把目标版拉进缓存，onload 后才赋 img.src（缓存命中时
        即时，无空白窗口）；onerror 保持原 src 不动（防断图）。__fxWant 记录最新意图，
        预载期间模式又切走则放弃过期写入。目标与当前 src 相同（含初始化 anim 模式）则
        完全不动 → 页面加载即播的动画不被打断。全程禁止 Date.now()/随机数 query。 */
  function swapSrc(img, target, altTargets) {
    /* target 必须可加载才切换（v4.2：先预加载，防 404 断图）；altTargets 为回退候选（2026-11-30：
       静态版 images/svg/<n> 不存在时回退旧布局 images/<n>），按序尝试，全部失败保持原 src。 */
    var cands = Array.isArray(altTargets) && altTargets.length ? altTargets : [target];
    var want = cands.slice();           /* 本次请求的候选集合（竞态令牌）：onload 时集合未变才切换 */
    img.__fxWant = want;
    if ((img.getAttribute('src') || '').split('?')[0] === target) return;
    function tryNext() {
      if (img.__fxWant !== want) return; /* 期间用户又切换了模式：本次请求作废 */
      var t = cands.shift();
      if (!t) return;                    /* 目标版缺失/不可读：保持原 src */
      var pre = new Image();
      pre.onload = function () {
        if (img.__fxWant === want && (img.getAttribute('src') || '').split('?')[0] !== t) img.src = t;
      };
      pre.onerror = tryNext;
      pre.src = t;
    }
    tryNext();
  }
  function applySvg() {
    svgImgs().forEach(function (img) {
      img.loading = 'lazy';
      armLock(img);
      var a = animSrcOf(img);
      swapSrc(img, (mode === 'anim') ? a : staticSrcsOf(a)[0], (mode === 'anim') ? null : staticSrcsOf(a));
    });
    observe();
  }
  /* c) 滚动重播：rootMargin 240px 沿用。图片进入视口且当前是 anim 模式且尚未播过入场
        -> img.src = img.src: same-value reassign restarts CSS animations (zero network, node kept, listeners survive).
        dataset.fxPlayed 防重复：触发前打标，标记随克隆体延续；首屏内图片不重播（页面
        加载时动画本就在跑）；static 模式不注册 observer。 */
  function observe() {
    if (svgIo) { svgIo.disconnect(); svgIo = null; }
    if (mode !== 'anim') return;
    svgIo = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        svgIo.unobserve(e.target);
        var img = e.target;
        if (mode !== 'anim' || img.dataset.fxPlayed === '1') return;
        img.dataset.fxPlayed = '1';
        /* 同元素重播：aspect-ratio 锁在元素 style 上，src 重赋值不丢，无需重挂 */
        img.src = img.src;  /* v4.1: same-src reassign restarts in-SVG animations; node & external listeners (lightbox) survive; zero network */
      });
    }, { rootMargin: '240px 0px' });
    svgImgs().forEach(function (img) {
      if (img.dataset.fxPlayed === '1') return;
      var r = img.getBoundingClientRect();
      if (r.top < window.innerHeight && r.bottom > 0) {
        img.dataset.fxPlayed = '1'; /* 首屏内：初始加载即播，不重播 */
        return;
      }
      svgIo.observe(img);
    });
  }
  /* ===================== 3. 滚动进度条 / 导航阴影 / 返回顶部（rAF 节流） ===================== */
  var progress = document.createElement('div');
  progress.id = 'fx-progress';
  var topBtn = document.createElement('button');
  topBtn.type = 'button';
  topBtn.id = 'fx-top';
  topBtn.title = '返回顶部';
  topBtn.setAttribute('aria-label', '返回顶部');
  topBtn.textContent = '\u2191';
  var navbar = document.querySelector('.navbar');
  var ticking = false;

  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      ticking = false;
      var st = window.pageYOffset || root.scrollTop || 0;
      var max = Math.max(1, root.scrollHeight - window.innerHeight);
      progress.style.transform = 'scaleX(' + Math.min(1, st / max) + ')';
      if (navbar) navbar.classList.toggle('scrolled', st > 10);
      topBtn.classList.toggle('show', st > 600);
    });
  }

  /* ===================== 4. 滚动显现标记 + 表格行级联 + 章节标题画线 ===================== */
  var REVEAL_SEL = [
    '#article h2', '#article h3', '#article table', '#article figure',
    'main h2', 'main h3', 'main table', 'main figure',
    '.container h2', '.container h3', '.container table', '.container figure',
    '.article > p:first-of-type', '.stat', '.flow', '.hero-hint', '.page-nav a'
  ];
  var revealEls = [];
  var revIo = null;

  function markReveals() {
    var els = [];
    var statPopIdx = 0;
    REVEAL_SEL.forEach(function (sel) {
      Array.prototype.forEach.call(document.querySelectorAll(sel), function (el) {
        if (els.indexOf(el) === -1) els.push(el);
      });
    });
    els.forEach(function (el) {
      el.classList.add('fx-r');
      /* v2 chip 微弹：.stat 卡片挂 fx-pop，0.08s 错拍（animation-delay；transition 不延迟） */
      if (el.classList.contains('stat')) {
        el.classList.add('fx-pop');
        el.style.animationDelay = (0.08 * statPopIdx++) + 's';
      }
      /* v2.1 流程组件：.flow 进视口时 fbox 标题依次过光 + farrow 依次点亮（fx.css §18）。
         基色逐 b 取 computed color 写 --fx-flow-base；任一取不到/透明 → 整组不加 fx-flow-on（标题原样）。 */
      if (el.classList.contains('flow')) {
        var flowOk = true;
        var fbs = el.querySelectorAll('.fbox b');
        Array.prototype.forEach.call(fbs, function (b, k) {
          var c = null;
          try { c = getComputedStyle(b).color; } catch (e) {}
          if (!c || /rgba?\(\s*0+, ?0+, ?0+(?:, ?0)?\s*\)|transparent/i.test(c)) { flowOk = false; return; }
          b.style.setProperty('--fx-flow-base', c);
          b.style.animationDelay = (k * 0.18) + 's';
        });
        Array.prototype.forEach.call(el.querySelectorAll('.farrow'), function (a, k) {
          a.style.animationDelay = (1.2 + k * 0.3) + 's';
        });
        if (flowOk && fbs.length) el.classList.add('fx-flow-on');
      }
      if (el.tagName === 'TABLE') {
        el.classList.add('fx-t');
        /* 行级联：表头行 delay 0，正文行 0.03s × i，上限 0.9s */
        var rows = el.rows;
        for (var i = 0; i < rows.length; i++) {
          var d = rows[i].querySelector('th') ? 0 : Math.min(0.03 * i, 0.9);
          rows[i].style.transitionDelay = d + 's';
        }
      }
      if (el.tagName === 'H2') {
        /* 已有 ::before 装饰的 h2 整体跳过 fx-hdr，避免双重装饰 */
        var cs = window.getComputedStyle(el, '::before');
        var c = cs ? cs.getPropertyValue('content') : 'none';
        if (!c || c === 'none' || c === 'normal') el.classList.add('fx-hdr');
      }
    });
    /* hero meta 行 chips 与 hero badge：fx-r + fx-pop（v2 微弹）+ 0.1s 递增 delay（不存在则自然跳过）
       transitionDelay 管 opacity 过渡，animationDelay 管 fxPopIn（backwards 填充覆盖等待窗口） */
    var chips = document.querySelectorAll('.hero .meta > *, .hero .badge');
    Array.prototype.forEach.call(chips, function (chip, i) {
      chip.classList.add('fx-r');
      chip.classList.add('fx-pop');
      chip.style.transitionDelay = (0.1 * (i + 1)) + 's';
      chip.style.animationDelay = (0.1 * (i + 1)) + 's';
      els.push(chip);
    });
    return els;
  }

  function startReveals() {
    if (revIo) { revIo.disconnect(); revIo = null; }
    if (mode !== 'anim') return;
    revIo = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        revIo.unobserve(e.target);
        e.target.classList.add('fx-in');
      });
    }, { rootMargin: '120px 0px' });
    revealEls.forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.top < window.innerHeight && r.bottom > 0) {
        /* 加载时已在视口：rAF 后直接 fx-in，让 transition 播放入场 */
        requestAnimationFrame(function () { el.classList.add('fx-in'); });
      } else {
        revIo.observe(el);
      }
    });
  }

  /* ===================== 5. hero 标题字级升起（拆 span + 逐字 assert） ===================== */
  var heroH1 = null, heroHTML = null, heroText = null;

  function splitHero() {
    if (!heroH1 || heroHTML === null) return;
    /* v2：挂了扫光的标题不拆字（与 clip-to-text 互斥，见文件头 ①） */
    if (heroH1.classList.contains('fx-shine')) return;
    heroH1.innerHTML = heroHTML; /* 每次从原文重建，支持重复重播 */
    var nodes = Array.prototype.slice.call(heroH1.childNodes);
    heroH1.textContent = '';
    var idx = 0;
    nodes.forEach(function (node) {
      if (node.nodeType !== 3) { heroH1.appendChild(node); return; } /* <br>/<span> 原样保留 */
      var text = node.nodeValue;
      var re = /[A-Za-z0-9]+|[\u3400-\u9fff\uf900-\ufaff\u3001-\u303f\uff01-\uff5e]/g;
      var m, last = 0, piece;
      while ((m = re.exec(text)) !== null) {
        if (m.index > last) heroH1.appendChild(document.createTextNode(text.slice(last, m.index)));
        piece = document.createElement('span');
        piece.className = 'fx-w';
        piece.textContent = m[0];
        piece.style.animationDelay = (0.06 * idx) + 's';
        idx++;
        heroH1.appendChild(piece);
        last = m.index + m[0].length;
      }
      if (last < text.length) heroH1.appendChild(document.createTextNode(text.slice(last)));
    });
    /* 铁律 assert：拆分后可见文本必须与原文逐字相等；不等则整体还原 */
    if (heroH1.textContent !== heroText) {
      heroH1.innerHTML = heroHTML;
      if (window.console) console.warn('[fx] hero split assert failed, restored original');
    }
  }

  /* ===================== 6. 数字滚动（结束值 = 原值） ===================== */
  var statEls = [], statHTML = [], numEpoch = 0;

  function stopNums() {
    numEpoch++;
    statEls.forEach(function (v, i) { v.innerHTML = statHTML[i]; });
  }

  function runNums() {
    var epoch = numEpoch;
    statEls.forEach(function (v, cardIdx) {
      /* "0720v1" 这类数字+字母后缀：跳过滚动（卡片仍走 reveal） */
      if (/^\d+[A-Za-z]/.test((v.textContent || '').trim())) return;
      Array.prototype.slice.call(v.childNodes).forEach(function (node) {
        if (node.nodeType !== 3) return; /* <em>/</em> 等结构原样保留 */
        var text = node.nodeValue;
        var re = /\d+/g, m, last = 0, parts = [];
        while ((m = re.exec(text)) !== null) {
          if (m.index > last) parts.push({ t: text.slice(last, m.index) });
          parts.push({ n: m[0] });
          last = m.index + m[0].length;
        }
        if (!parts.length) return;
        if (last < text.length) parts.push({ t: text.slice(last) });
        var frag = document.createDocumentFragment();
        parts.forEach(function (p) {
          if (p.t !== undefined) { frag.appendChild(document.createTextNode(p.t)); return; }
          var s = document.createElement('span');
          s.className = 'fx-n';
          s.textContent = '0';
          frag.appendChild(s);
          animateNum(s, p.n, cardIdx * 120, epoch);
        });
        v.replaceChild(frag, node);
      });
    });
  }

  function animateNum(el, targetStr, delayMs, epoch) {
    var target = parseInt(targetStr, 10) || 0;
    var dur = 900, start = null;
    function step(ts) {
      if (epoch !== numEpoch) return; /* 模式已切换/重置：停止写入（DOM 已还原） */
      if (start === null) start = ts;
      var p = Math.max(0, Math.min(1, (ts - start - delayMs) / dur));
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = String(Math.round(target * eased));
      if (p < 1) requestAnimationFrame(step);
      else el.textContent = targetStr; /* 结束值 = 原值（含前导零等原样） */
    }
    requestAnimationFrame(step);
  }

  /* ===================== 7. 模式应用 / 一键切换 / 全量重放 ===================== */
  function applyMode(replay) {
    root.classList.toggle('fx-on', mode === 'anim');
    root.classList.toggle('page-static', mode === 'static');
    if (btn) {
      btn.textContent = '动效';
      btn.setAttribute('aria-pressed', mode === 'anim' ? 'true' : 'false');
    }
    applySvg();
    /* 页面特效重置（还原数字与 hero 原文）后重新入场 */
    stopNums();
    revealEls.forEach(function (el) { el.classList.remove('fx-in'); });
    if (heroH1 && heroHTML !== null) heroH1.innerHTML = heroHTML;
    if (mode === 'anim') {
      splitHero();
      runNums();
      startReveals();
    }
  }

  /* ===================== 8. 初始化（body 末尾；marked.parse 已同步完成） ===================== */
  function init() {
    buildGroupedNav();
    enhanceBrand();
    ensureTools();
    initChapterSearch();
    enhanceReadingShell();
    if (btn && !btn.parentNode) {
      var fallbackNav = document.querySelector('.navbar');
      if (fallbackNav) {
        try { if (getComputedStyle(fallbackNav).position === 'static') fallbackNav.style.position = 'relative'; } catch (e) {}
        btn.classList.add('navbar-abs');
        fallbackNav.appendChild(btn);
      } else {
        btn.className = 'float-motion';
        document.body.appendChild(btn);
      }
    }
    heroH1 = document.querySelector('.hero h1');
    if (heroH1) {
      heroHTML = heroH1.innerHTML;
      heroText = heroH1.textContent;
      /* v2 通用化（推广前置，PAGE_FX §7）：扫光基底色取自页面实际标题色（computed color）；
         透明（站点用渐变字/背景裁剪字）→ 该站跳过扫光，回退拆字升起；
         居中标题 → 补 margin-inline:auto，配合 width:fit-content 不产生位移。
         420b 预览时为硬编码 #f7f3e8/#f0a137，推广后由运行时取色，任何配色的站点都安全。 */
      heroH1.classList.add('fx-shine');
      try {
        var hc = getComputedStyle(heroH1).color;
        if (!hc || /rgba?\(\s*0+, ?0+, ?0+(, ?0)?\s*\)|transparent/i.test(hc)) {
          heroH1.classList.remove('fx-shine');        /* 透明标题色：回退拆字 */
        } else {
          heroH1.style.setProperty('--fx-shine-base', hc);
          if (getComputedStyle(heroH1).textAlign === 'center') heroH1.style.marginInline = 'auto';
          var thin = heroH1.querySelector('.thin');
          if (thin) {
            var tc = getComputedStyle(thin).color;
            if (tc && !/rgba?\(\s*0+, ?0+, ?0+(, ?0)?\s*\)|transparent/i.test(tc)) {
              thin.style.setProperty('--fx-shine-thin-base', tc);
            } else {
              thin.classList.add('fx-shine-flat');    /* .thin 透明 → 不参与光带，保持原样 */
            }
          }
        }
      } catch (e) { /* 取色失败（怪异样式表）→ 保守回退拆字 */
        heroH1.classList.remove('fx-shine');
      }
    }
    statEls = Array.prototype.slice.call(document.querySelectorAll('.stat .v'));
    statHTML = statEls.map(function (v) { return v.innerHTML; });

    document.body.appendChild(progress);
    /* 站点已有自带返回顶部（如 #toTop）时跳过，避免双按钮 */
    if (!document.getElementById('toTop')) {
      document.body.appendChild(topBtn);
      topBtn.addEventListener('click', function () {
        window.scrollTo({ top: 0, behavior: mode === 'anim' ? 'smooth' : 'auto' });
      });
    }
    window.addEventListener('scroll', onScroll, { passive: true });

    if (btn) btn.addEventListener('click', function () {
      mode = (mode === 'anim') ? 'static' : 'anim';
      try { sessionStorage.setItem('motion-mode', mode); } catch (e) {}
      applyMode(true);
    });

    revealEls = markReveals();
    applyMode(false);
    onScroll();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();

// ymzhu 2026-12-28 11:14
