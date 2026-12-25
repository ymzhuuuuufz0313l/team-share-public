/* Render chapter content before search, figures and navigation follow deep links. */
(() => {
  'use strict';
  const $ = (selector, node = document) => node.querySelector(selector);
  const $$ = (selector, node = document) => [...node.querySelectorAll(selector)];
  const art = $('#article');
  const md = $('#md');
  if (md) {
    art.innerHTML = marked.parse(md.textContent.replace(/^&gt; /gm, '> '));
    const title = $('h1', art);
    if (title) {
      title.textContent = title.textContent.replace(/^[一二三四五六七八九十]+、/, '');
      const lead = title.nextElementSibling;
      if (lead?.matches('blockquote, p')) lead.classList.add('intro');
      const after = lead?.matches('blockquote, p') ? lead : title;
      after.after(...$$('.content > .shortcuts, .content > .highlights'));
    }
  }

  /* 图注与历史说明默认折叠，保留关键结论在正文中可见。 */
  (function collapseEditorialNotes(root) {
    var candidates = Array.prototype.slice.call(root.querySelectorAll('blockquote, p'));
    candidates.forEach(function (el) {
      if (el.closest('details')) return;
      var text = (el.textContent || '').trim().replace(/\s+/g, ' ');
      if (!/^(?:图注|历史标记|历史存档说明|历史注|历史快照|历史基线)\s*[：:]/.test(text)) return;
      var details = document.createElement('details');
      details.className = 'editorial-note';
      var summary = document.createElement('summary');
      var label = text.split(/[：:]/)[0] || '图注';
      summary.textContent = label + ' · 点击展开';
      el.parentNode.insertBefore(details, el);
      details.appendChild(summary);
      details.appendChild(el);
    });
  })(art);


  /* 表格增强：滚动容器 + 超长表(>40 行)内部滚动+sticky 表头 + 纯数字列右对齐（UI 审 t62） */
  art.querySelectorAll('table').forEach(function (t) {
    var rows = t.querySelectorAll('tr');
    var wrap = document.createElement('div');
    wrap.className = 'table-wrap' + (rows.length > 40 ? ' table-tall' : '');
    t.parentNode.insertBefore(wrap, t);
    wrap.tabIndex = 0;
    wrap.appendChild(t);
    var cols = rows.length ? rows[0].children.length : 0;
    for (var ci = 0; ci < cols; ci++) {
      var numeric = 0, total = 0;
      rows.forEach(function (r, ri) {
        if (ri === 0 || !r.children[ci]) return;
        total++;
        var txt = (r.children[ci].textContent || '').trim();
        if (txt !== '' && /^[-−+]?[\d,.]+\s*(?:%|MHz|GHz|ns|ps|ms|µs|µW|nW|mW|kW|W|µm²|µm|nm|KB|MB|GB|TB|G|M|k)?$/.test(txt)) numeric++;
      });
      if (total > 0 && numeric / total >= 0.8) {
        rows.forEach(function (r) { if (r.children[ci]) r.children[ci].classList.add('num'); });
      }
    }
  });

  /* 代码块增强：语言标签 + log/text 浅底 + 复制按钮（UI 审 t62） */
  art.querySelectorAll('pre > code').forEach(function (c) {
    var lang = (c.className.match(/language-([\w-]+)/) || [])[1];
    var pre = c.parentNode;
    if (lang) {
      pre.setAttribute('data-lang', (lang === 'text') ? 'log' : lang);
      if (lang === 'text' || lang === 'log') pre.classList.add('log-view');
    }
    var btn = document.createElement('button');
    btn.className = 'code-copy';
    btn.type = 'button';
    btn.textContent = '复制';
    btn.addEventListener('click', function () {
      var mark = function (txt, ok) {
        btn.textContent = txt;
        btn.classList.toggle('done', !!ok);
        setTimeout(function () { btn.textContent = '复制'; btn.classList.remove('done'); }, 1600);
      };
      var fallback = function () {   /* 非安全上下文 / 权限拒：execCommand 降级（复审 t70） */
        try {
          var ta = document.createElement('textarea');
          ta.value = c.textContent;
          ta.style.cssText = 'position:fixed;opacity:0';
          document.body.appendChild(ta);
          ta.select();
          var ok = document.execCommand('copy');
          document.body.removeChild(ta);
          mark(ok ? '已复制' : '复制失败', ok);
        } catch (e) { mark('复制失败', false); }
      };
      if (navigator.clipboard && navigator.clipboard.writeText && window.isSecureContext) {
        navigator.clipboard.writeText(c.textContent).then(function () { mark('已复制', true); }, fallback);
      } else fallback();
    });
    pre.appendChild(btn);
  });

  /* mermaid 流程图：marked 把 ```mermaid 渲成 pre>code.language-mermaid
     → 转成 pre.mermaid 交给 mermaid 渲染（站点色板主题）；
     滚动到视口前 240px 加 .play 启动动画：节点阶梯淡入 + 边线画线（一次性 ≤2.5s）
     + 节点接力柔光（infinite 6s，纯装饰，reduced-motion 时整段跳过=完整静态图）（2026-10-26 ymzhu） */
  if (window.mermaid) {
    var mmNodes = [];
    art.querySelectorAll('pre code.language-mermaid').forEach(function (code) {
      var pre = document.createElement('pre');
      pre.className = 'mermaid';
      pre.textContent = code.textContent;
      code.parentElement.replaceWith(pre);
      mmNodes.push(pre);
    });
    if (mmNodes.length) {
      mermaid.initialize({
        startOnLoad: false,
        theme: 'default',
        themeVariables: {
          fontFamily: '"Microsoft YaHei", "PingFang SC", sans-serif',
          fontSize: '15px',
          background: '#f4f1ea',
          primaryColor: '#fffdf7',
          primaryTextColor: '#1c2534',
          primaryBorderColor: '#b45309',
          lineColor: '#5b6675',
          secondaryColor: '#f7e8d4',
          tertiaryColor: '#f4f1ea',
          edgeLabelBackground: '#fffdf7'
        }
      });
      mermaid.run({ nodes: mmNodes }).then(function () {
        var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        mmNodes.forEach(function (pre) {
          var arm = function () {
            if (reduced) return;
            /* mmRelay 不给 fill-mode：delay 前不生效（否则它会以 0%关键帧 opacity:1 覆盖 mmNode 的淡入）；
               delay 2.8s 起=入场(≤2s)播完后才接管；周期 8s 容纳 ≤11 节点按序接力（2.8+10*0.45=7.3<8） */
            var i = 0;
            pre.querySelectorAll('g.node').forEach(function (g) {
              g.style.animation = 'mmNode .6s ease-out ' + (0.1 + i * 0.12) + 's both, mmRelay 8s ease-in-out ' + (2.8 + i * 0.45) + 's infinite';
              i++;
            });
            pre.querySelectorAll('.edgePath path, .flowchart-link').forEach(function (p, j) {
              p.style.strokeDasharray = '1400';
              p.style.strokeDashoffset = '1400';
              p.style.animation = 'mmDash .9s ease-out ' + (0.3 + j * 0.12) + 's forwards';
            });
          };
          var r = pre.getBoundingClientRect();
          if (r.top < window.innerHeight && r.bottom > 0) { pre.classList.add('play'); arm(); return; }
          var mio = new IntersectionObserver(function (entries) {
            entries.forEach(function (e) {
              if (!e.isIntersecting) return;
              mio.unobserve(pre);
              pre.classList.add('play');
              arm();
            });
          }, { rootMargin: '240px 0px' });
          mio.observe(pre);
        });
      });
    }
  }


  function buildContents(article) {
    const toc = $('#toc');
    const headings = $$('h2, h3', article);
    const ids = new Set();
    function headingId(heading) {
      const base = heading.textContent.trim().replace(/\s+/g, '-').replace(/[^\w\u4e00-\u9fa5-]/g, '');
      let id = base, n = 2;
      while (ids.has(id)) id = base + '-' + n++;
      ids.add(id);
      return id;
    }
    let section;
    const links = headings.map((heading, i) => {
      heading.id = headingId(heading);
      const level = heading.tagName === 'H2' || !section ? 2 : 3;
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

  buildContents(art);
  // Keep older bookmarks usable after section renumbering and snapshot labels change.
  const legacy = {
    '收敛仪表盘': '0-收敛仪表盘',
    '案例-21约束明明写了却不生效三个真凶都在落地环节不在语法0921-POSTPT': '20-案例-21约束明明写了却不生效三个真凶都在落地环节不在语法0921-POSTPT',
    '55-1223-TOSIGNOFF-实测现状2026-12-23-最新基线': '55-1223-TOSIGNOFF-实测现状2026-12-23-历史基线',
    '最新实测--2026-12-23-TOSIGNOFF-PT-run1223': '2-历史实测--2026-12-23-TOSIGNOFF-PT-run1223',
    '2-最新实测--2026-12-23-TOSIGNOFF-PT-run1223': '2-历史实测--2026-12-23-TOSIGNOFF-PT-run1223',
    '13-工具命名与-pattern-匹配regn-vs-reg_npattern-必须-get_cells-验证': '13-工具命名与-pattern-匹配regn-vs-_reg_n_pattern-必须-get_cells-验证'
  };
  function followHash() {
    if (!location.hash) return;
    let id;
    try { id = decodeURIComponent(location.hash.slice(1)); } catch { return; }
    const target = document.getElementById(id) || document.getElementById(legacy[id]);
    if (!target) return;
    for (let parent = target.closest('details'); parent; parent = parent.parentElement.closest('details')) {
      parent.open = true;
    }
    target.scrollIntoView();
  }
  window.addEventListener('hashchange', followHash);
  window.addEventListener('load', followHash, {once: true});
})();
/* ymzhu 2026-12-25 10:57 */
/* ymzhu 2026-12-25 11:40 */
