/* Guide-wide search. The versioned script also works when opened from disk. */
(() => {
  'use strict';

  const {chapters, closeMenus} = window.guide;
  const trigger = document.querySelector('.find');
  const dialog = document.createElement('dialog');
  dialog.className = 'search';
  dialog.setAttribute('aria-label', '搜索全站');
  dialog.innerHTML = '<form>' +
    '<input type="search" id="search-input" autocomplete="off" aria-label="搜索全站" ' +
      'placeholder="搜索章节、命令或时钟名" autofocus maxlength="180" role="combobox" ' +
      'aria-controls="search-results" aria-autocomplete="list" aria-expanded="false">' +
    '<button type="button" aria-label="关闭搜索">×</button></form>' +
    '<div class="results" id="search-results" role="listbox" aria-label="搜索结果"></div>' +
    '<footer><span role="status"></span><span>↑ ↓ 选择　Enter 跳转　Esc 关闭</span></footer>';
  document.body.append(dialog);
  const input = dialog.querySelector('input');
  const results = dialog.querySelector('.results');
  const status = dialog.querySelector('[role="status"]');
  const key = 'guide-search-state';
  const version = new URL(document.currentScript.src).search;
  const direct = chapters.map(c => ({
    page: c.id + '.html', id: '', group: c.num, title: c.title, text: c.summary
  }));
  let index, loading, focusBefore, limited = false, items = [], selected = -1;

  function fetchIndex() {
    if (Array.isArray(window.SEARCH_INDEX)) return Promise.resolve(window.SEARCH_INDEX);
    if (!loading) {
      loading = new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = './search-index.js' + version;
        script.onload = () => Array.isArray(window.SEARCH_INDEX) ? resolve(window.SEARCH_INDEX) : reject();
        script.onerror = reject;
        document.head.append(script);
      }).catch(async () => {
        if (location.protocol === 'file:') throw new Error('Offline index unavailable');
        const response = await fetch('./search-index.json' + version);
        if (!response.ok) throw new Error('Search index unavailable');
        return response.json();
      });
    }
    return loading;
  }

  function remember() {
    const chosen = items[selected];
    try {
      localStorage.setItem(key, JSON.stringify({
        keyword: input.value, page: chosen?.page || '', id: chosen?.id || ''
      }));
    } catch { /* Private browsing can disable storage. */ }
  }

  function select(i, scroll = true) {
    const rows = results.children;
    if (i < 0 || !rows[i]) return;
    if (selected !== -1) {
      rows[selected].classList.remove('selected');
      rows[selected].setAttribute('aria-selected', 'false');
    }
    selected = i;
    rows[i].classList.add('selected');
    rows[i].setAttribute('aria-selected', 'true');
    input.setAttribute('aria-activedescendant', rows[i].id);
    if (scroll) rows[i].scrollIntoView({block: 'nearest'});
  }

  // Use text nodes so matching command syntax and report text are always literal.
  function highlight(target, text, words) {
    const lower = text.toLowerCase();
    let start = 0;
    while (start < text.length) {
      let next = text.length, length = 0;
      for (const word of words) {
        const i = lower.indexOf(word, start);
        if (i >= 0 && i < next) {
          next = i;
          length = word.length;
        }
      }
      target.append(text.slice(start, next));
      if (!length) break;
      const mark = document.createElement('mark');
      mark.textContent = text.slice(next, next + length);
      target.append(mark);
      start = next + length;
    }
  }

  function snippet(text, words) {
    const lower = text.toLowerCase();
    const positions = words.map(w => lower.indexOf(w)).filter(i => i >= 0);
    const pos = positions.length ? Math.min(...positions) : 0;
    const start = Math.max(0, pos - 34);
    const end = Math.min(text.length, pos + 94);
    return (start ? '…' : '') + text.slice(start, end) + (end < text.length ? '…' : '');
  }

  function matches(words) {
    const hits = [];
    for (const entry of index) {
      const title = entry.title.toLowerCase();
      const body = entry.text.toLowerCase();
      const chapter = entry.group.toLowerCase();
      if (!words.every(w => title.includes(w) || body.includes(w) || chapter.includes(w))) continue;
      const score = words.every(w => title.includes(w)) ? 0 :
        words.every(w => body.includes(w)) ? 1 : 2;
      hits.push({...entry, score});
    }
    return hits.sort((a, b) => a.score - b.score);
  }

  function render(saved) {
    const words = [...new Set(input.value.trim().toLowerCase().split(/\s+/).filter(Boolean))];
    const pending = words.length && !index;
    const hits = !words.length ? direct : pending ? [] : matches(words);
    items = hits.slice(0, 40);
    results.replaceChildren();
    input.removeAttribute('aria-activedescendant');
    input.setAttribute('aria-expanded', items.length > 0);
    selected = -1;
    status.textContent = !words.length ? '全部章节' : pending ? '正在加载索引…' :
      '找到 ' + hits.length + ' 项' + (hits.length > items.length ? '，显示前 40 项' : '');
    if (limited) status.textContent = '全文索引暂不可用，仅搜索章节。关闭后可重试。';
    if (!items.length) {
      const message = document.createElement('p');
      message.textContent = pending ? '正在搜索全站…' : '没有匹配结果，请试试其他关键词。';
      results.append(message);
      return;
    }
    for (const [i, item] of items.entries()) {
      const a = document.createElement('a');
      a.className = 'search-item';
      const here = document.body.dataset.page + '.html';
      a.href = item.page === here ? '#' + (item.id || 'main') : './' + item.page + (item.id ? '#' + item.id : '');
      a.id = 'result-' + i;
      a.tabIndex = -1;
      a.setAttribute('role', 'option');
      a.setAttribute('aria-selected', 'false');
      const group = document.createElement('small');
      const title = document.createElement('strong');
      highlight(group, item.group, words);
      highlight(title, item.title, words);
      if (!words.length) {
        a.className = 'chapter-result';
        group.className = 'index-no';
      }
      a.append(group, title);
      if (words.length && item.text) {
        const context = document.createElement('span');
        context.className = 'snippet';
        highlight(context, snippet(item.text, words), words);
        a.append(context);
      }
      a.addEventListener('click', () => {
        select(i, false);
        dismiss();
      });
      results.append(a);
    }
    results.scrollTop = 0;
    const previous = saved?.keyword === input.value && words.length ?
      items.findIndex(item => item.page === saved.page && item.id === saved.id) : -1;
    select(Math.max(0, previous), previous > 0);
  }

  async function open() {
    if (document.querySelector('dialog[open]')) return;
    focusBefore = document.activeElement;
    closeMenus();
    let saved;
    try { saved = JSON.parse(localStorage.getItem(key)); } catch { /* Use the current query. */ }
    input.value = typeof saved?.keyword === 'string' ? saved.keyword : input.value;
    if (limited) {
      index = undefined;
      limited = false;
    }
    dialog.showModal();
    input.focus();
    input.select();
    render(saved);
    if (index) return;
    try {
      const pages = await fetchIndex();
      index = pages.flatMap(page => page.sections.map(section => ({
        page: page.page, group: page.pageTitle, ...section
      })));
      index.unshift(...direct);
      if (dialog.open) render(saved);
    } catch {
      loading = null;
      if (dialog.open) {
        limited = true;
        index = direct;
        render();
      }
    }
  }

  function dismiss() {
    if (!dialog.open) return;
    remember();
    dialog.close();
    if (!focusBefore?.getClientRects().length || focusBefore === document.body) {
      trigger.focus({preventScroll: true});
    }
  }

  trigger.addEventListener('click', open);
  dialog.querySelector('button').addEventListener('click', dismiss);
  dialog.addEventListener('click', e => { if (e.target === dialog) dismiss(); });
  dialog.addEventListener('cancel', e => {
    e.preventDefault();
    dismiss();
  });
  input.addEventListener('input', () => render());
  input.addEventListener('keydown', e => {
    if (e.isComposing) return;
    if (e.key === 'Escape') {
      // Native search fields would otherwise clear the query on the first Escape.
      e.preventDefault();
      dismiss();
      return;
    }
    if (!items.length || !['ArrowUp', 'ArrowDown'].includes(e.key)) return;
    e.preventDefault();
    select((selected + (e.key === 'ArrowUp' ? -1 : 1) + items.length) % items.length);
  });
  dialog.querySelector('form').addEventListener('submit', e => {
    e.preventDefault();
    if (selected >= 0) results.children[selected]?.click();
  });
  document.addEventListener('keydown', e => {
    if (e.isComposing || e.altKey || document.querySelector('dialog[open]')) return;
    const shortcut = (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k';
    if (!shortcut && (e.key !== '/' || e.ctrlKey || e.metaKey ||
        e.target.matches('input,textarea,select') || e.target.isContentEditable)) return;
    e.preventDefault();
    open();
  });
})();
/* ymzhu 2026-12-24 20:21 */
