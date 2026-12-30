/* Noven Design · 通用无框架交互控件（按钮 / 3 图标上限工具条 / 避障浮层 / 提示 / 分段选择） */
(function (root) {
  'use strict';

  const listen = (node, type, fn, owner, options) =>
    node.addEventListener(type, fn, { ...options, signal: owner.signal });

  function button(label, run, { icon, symbol = false, kind } = {}) {
    if (!label?.trim() || (symbol && !icon)) {
      throw new TypeError('按钮需要可读名称，纯图标按钮必须指定图标');
    }
    const el = document.createElement('button');
    el.type = 'button';
    el.className = 'nd-btn';
    if (kind) el.dataset.kind = kind;
    if (icon) el.append(root.icons.create(icon));
    if (symbol) {
      el.dataset.ndSymbol = '';
      el.setAttribute('aria-label', label);
    } else {
      el.append(document.createTextNode(label));
    }
    if (run) {
      el.addEventListener('click', event => {
        if (el.getAttribute('aria-disabled') !== 'true') run(event);
      });
    }
    return el;
  }

  function place(anchor, panel, tip) {
    const host = anchor.closest('dialog[open]') || anchor.closest('.nd') || document.body;
    host.append(panel);
    if (panel.showPopover) {
      panel.setAttribute('popover', 'manual');
      panel.showPopover();
    }
    const b = anchor.getBoundingClientRect();
    const vv = window.visualViewport;
    const l = (vv?.offsetLeft || 0) + 10;
    const t = (vv?.offsetTop || 0) + 10;
    const right = l + (vv?.width || innerWidth) - 20;
    const bottom = t + (vv?.height || innerHeight) - 20;
    panel.style.maxWidth = (right - l) + 'px';
    panel.style.maxHeight = (bottom - t) + 'px';
    const r = panel.getBoundingClientRect();
    const x = tip ? (b.left + b.right - r.width) / 2 : b.right - r.width;
    const y = b.bottom + 6 + r.height <= bottom ? b.bottom + 6 : b.top - r.height - 6;
    panel.style.left = Math.max(l, Math.min(x, right - r.width)) + 'px';
    panel.style.top = Math.max(t, Math.min(y, bottom - r.height)) + 'px';
  }

  function track(panel, stop, owner) {
    listen(document, 'scroll', e => { if (!panel.contains(e.target)) stop(); }, owner, { capture: true, passive: true });
    listen(window, 'resize', stop, owner);
    if (window.visualViewport) listen(visualViewport, 'resize', stop, owner);
  }

  function tips(container) {
    const life = new AbortController();
    let current;
    function clear() {
      if (!current) return;
      clearTimeout(current.timer);
      current.live.abort();
      current.node.remove();
      current = null;
    }
    function offer(event) {
      const target = event.target.closest?.('[data-nd-symbol][aria-label]');
      if (!target || event.pointerType === 'touch' || target === current?.target ||
          (event.type === 'focusin' && !target.matches(':focus-visible'))) return;
      clear();
      const node = document.createElement('div');
      const live = new AbortController();
      current = { target, node, live };
      const duration = getComputedStyle(target).getPropertyValue('--nd-t-hint').trim();
      const ms = (parseFloat(duration) || 420) * (duration.endsWith('ms') ? 1 : duration ? 1000 : 1);
      current.timer = setTimeout(() => {
        if (!target.isConnected || !target.getClientRects().length || target.getAttribute('aria-expanded') === 'true') {
          return clear();
        }
        node.setAttribute('aria-hidden', 'true');
        node.className = 'nd-tip';
        node.textContent = target.getAttribute('aria-label');
        place(target, node, true);
      }, ms);
      track(node, clear, live);
      listen(document, 'keydown', e => { if (e.key === 'Escape') clear(); }, live);
      listen(document, 'pointerdown', clear, live, { capture: true });
    }
    for (const type of ['focusin', 'pointerover']) listen(container, type, offer, life);
    for (const type of ['focusout', 'pointerout']) {
      listen(container, type, e => {
        if (current?.target.contains(e.target) && !current.target.contains(e.relatedTarget)) clear();
      }, life);
    }
    listen(container, 'click', clear, life, { capture: true });
    return () => { clear(); life.abort(); };
  }

  function menu(anchor, choices, owner) {
    const box = document.createElement('div');
    box.className = 'nd-menu';
    box.dataset.ndOverlay = 'menu';
    box.setAttribute('role', 'menu');
    box.setAttribute('aria-label', anchor.getAttribute('aria-label'));
    const focusRestore = root.FocusRestore ? root.FocusRestore() : null;
    focusRestore?.capture(anchor);
    function close(restore = true) {
      owner.abort();
      box.remove();
      anchor.setAttribute('aria-expanded', 'false');
      if (restore) {
        if (focusRestore) focusRestore.restore();
        else if (anchor.isConnected) anchor.focus({ preventScroll: true });
      } else {
        focusRestore?.clear();
      }
    }
    const normal = choices.filter(item => item.kind !== 'danger');
    const dangerous = choices.filter(item => item.kind === 'danger');
    const appendItems = list => {
      for (const item of list) {
        const row = button(item.label, event => { close(); item.run(event); }, { icon: item.icon, kind: item.kind });
        row.setAttribute('role', 'menuitem');
        row.tabIndex = -1;
        row.disabled = Boolean(item.disabled);
        box.append(row);
      }
    };
    appendItems(normal);
    if (normal.length && dangerous.length) {
      const sep = document.createElement('div');
      sep.className = 'nd-menu-sep';
      sep.setAttribute('role', 'separator');
      box.append(sep);
    }
    appendItems(dangerous);

    anchor.setAttribute('aria-expanded', 'true');
    place(anchor, box);
    const rows = [...box.querySelectorAll('[role="menuitem"]')].filter(row => !row.disabled);
    const move = (i, preventScroll = false) => rows[(i + rows.length) % rows.length]?.focus({ preventScroll });
    if (rows.length) move(0, true); else { box.tabIndex = -1; box.focus({ preventScroll: true }); }

    listen(box, 'keydown', e => {
      const i = rows.indexOf(document.activeElement);
      if (e.key === 'Tab' || e.key === 'Escape') return close();
      if (e.key === 'ArrowDown') move(i + 1);
      else if (e.key === 'ArrowUp') move(i - 1);
      else if (e.key === 'Home') move(0);
      else if (e.key === 'End') move(-1);
      else return;
      e.preventDefault();
      e.stopPropagation();
    }, owner);
    listen(document, 'pointerdown', e => {
      if (!box.contains(e.target) && !anchor.contains(e.target)) close(false);
    }, owner, { capture: true });
    listen(document, 'focusin', e => {
      if (!box.contains(e.target) && !anchor.contains(e.target)) close(false);
    }, owner);
    track(box, () => close(false), owner);
    return close;
  }

  // [设计意图] 原则 06：菜单外同一排最多 3 个功能图标（含“更多”），危险动作自动收进带文字且隔离的菜单。
  function toolbar(label, actions) {
    const row = document.createElement('div');
    row.className = 'nd-tools';
    row.dataset.ndTools = '';
    row.setAttribute('role', 'group');
    row.setAttribute('aria-label', label);

    const safeDirect = actions.filter(a => a.icon && !a.inMenu && a.kind !== 'danger');
    const direct = safeDirect.slice(0, actions.length > 3 || safeDirect.length < actions.length ? 2 : 3);
    const rest = actions.filter(a => !direct.includes(a));

    for (const action of direct) {
      const el = button(action.label, action.run, { icon: action.icon, symbol: true });
      el.disabled = Boolean(action.disabled);
      row.append(el);
    }
    let dismiss;
    if (rest.length) {
      const more = button('更多操作', () => {
        if (more.getAttribute('aria-expanded') === 'true') return dismiss();
        dismiss = menu(more, rest, new AbortController());
      }, { icon: 'more', symbol: true });
      more.dataset.ndToggle = '';
      more.setAttribute('aria-haspopup', 'menu');
      more.setAttribute('aria-expanded', 'false');
      row.append(more);
    }
    row.dispose = () => dismiss?.(false);
    return row;
  }

  function options(label, entries, selected, onChoose) {
    const group = document.createElement('div');
    group.className = 'nd-options';
    group.setAttribute('role', 'group');
    group.setAttribute('aria-label', label);
    function mark(next) {
      for (const el of group.children) el.setAttribute('aria-pressed', String(el.value === next));
    }
    for (const [value, text] of entries) {
      const el = button(text, () => {
        if (el.getAttribute('aria-pressed') !== 'true' && onChoose(value) !== false) mark(value);
      });
      el.value = value;
      group.append(el);
    }
    mark(selected);
    return group;
  }

  Object.assign(root, { button, toolbar, tips, options });
})(window.NovenDesign = window.NovenDesign || {});
