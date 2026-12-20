/* Noven Design · 浏览器只读几何与交互体检器
 * 仅测量当前视窗内可见控件的尺寸、五点命中、可读名称、图标光学中心与工具条上限。
 * 不修改 DOM、不采集正文或输入内容、不发任何网络请求。 */
(function (root) {
  'use strict';

  const round = n => Math.round(n * 10) / 10;

  function inspect(target = document, { min = 24, tolerance = 1.5, row = '[data-nd-tools]' } = {}) {
    const doc = target.ownerDocument || document;
    const view = doc.defaultView;

    const drawn = el => {
      const b = el.getBoundingClientRect();
      const style = view.getComputedStyle(el);
      return b.width > 0 && b.height > 0 && style.visibility === 'visible' &&
        (!el.checkVisibility || el.checkVisibility({ opacityProperty: true, visibilityProperty: true }));
    };

    // 识别顶部吸顶/固定导航栏，避免把已经滚入顶栏背后的旧元素误判为“边缘被遮挡”。
    const stickyHeaders = [...doc.querySelectorAll('header,[role="banner"]')].filter(h => {
      const st = view.getComputedStyle(h);
      const r = h.getBoundingClientRect();
      return (st.position === 'sticky' || st.position === 'fixed') && r.top <= 2 && r.bottom > 0 && r.height < view.innerHeight * 0.35;
    });
    const stickyBottom = el => {
      let top = 0;
      for (const h of stickyHeaders) {
        if (!h.contains(el)) top = Math.max(top, h.getBoundingClientRect().bottom);
      }
      return top;
    };

    const visible = el => {
      const b = el.getBoundingClientRect();
      return drawn(el) && b.left < view.innerWidth && b.top < view.innerHeight && b.right > 0 && b.bottom > stickyBottom(el);
    };

    function hasName(el) {
      const refs = el.getAttribute('aria-labelledby')?.split(/\s+/) || [];
      return Boolean(
        el.getAttribute('aria-label')?.trim() ||
        refs.some(id => doc.getElementById(id)?.textContent.trim()) ||
        el.getAttribute('title')?.trim() ||
        el.innerText?.trim() ||
        [...el.querySelectorAll('img[alt]')].some(img => img.alt.trim())
      );
    }

    const hits = [...target.querySelectorAll('button,a[href],[role="button"],[role="menuitem"],[role="tab"]')].filter(visible);
    const issues = [];
    const items = [];

    hits.forEach((el, i) => {
      const b = el.getBoundingClientRect();
      const index = i + 1;
      const report = (code, extra = {}) => issues.push({ index, code, ...extra });
      const cx = b.left + b.width / 2;
      const cy = b.top + b.height / 2;
      const item = { index, x: round(b.left), y: round(b.top), width: round(b.width), height: round(b.height) };
      items.push(item);

      if (!hasName(el)) report('name');
      if (b.width < min || b.height < min) report('size', { width: item.width, height: item.height });

      if (!el.matches(':disabled,[aria-disabled="true"]')) {
        const minY = stickyBottom(el);
        const samples = [
          [cx, cy],
          [b.left + 2, cy],
          [b.right - 2, cy],
          [cx, b.top + 2],
          [cx, b.bottom - 2]
        ];
        item.misses = [];
        samples.forEach(([x, y], spot) => {
          if (x < 0 || y < minY || x >= view.innerWidth || y >= view.innerHeight) return;
          if (!el.contains(doc.elementFromPoint(x, y))) item.misses.push(spot);
        });
        if (item.misses.includes(0)) report('center');
        else if (item.misses.length) report('edge', { misses: item.misses });
      }

      const svg = el.querySelector('svg');
      if (svg && !el.innerText?.trim() && drawn(svg)) {
        const m = svg.getScreenCTM();
        const a = svg.getBBox();
        if (m && a.width && a.height) {
          const point = new DOMPoint(a.x + a.width / 2, a.y + a.height / 2).matrixTransform(m);
          const dx = round(point.x - cx);
          const dy = round(point.y - cy);
          item.ink = { dx, dy };
          if (Math.max(Math.abs(dx), Math.abs(dy)) > tolerance) report('ink', { dx, dy });
        }
      }
    });

    let rows = 0;
    const bars = [...target.querySelectorAll(row)];
    if (target.matches?.(row)) bars.unshift(target);
    for (const bar of bars) {
      if (bars.some(outer => outer !== bar && outer.contains(bar))) continue;
      if (!visible(bar) || bar.closest('[role="menu"]')) continue;
      const lines = [];
      for (const el of hits) {
        if (!bar.contains(el) || el.closest('[role="menu"]')) continue;
        if (!el.matches('[data-nd-symbol]') && (el.innerText?.trim() || !el.querySelector('svg,img'))) continue;
        const b = el.getBoundingClientRect();
        let line = lines.find(l => Math.min(l.bottom, b.bottom) - Math.max(l.y, b.top) > Math.min(l.h, b.height) / 2);
        if (!line) {
          line = { y: b.top, bottom: b.bottom, h: b.height, count: 0 };
          lines.push(line);
        }
        line.count++;
      }
      for (const line of lines) {
        rows++;
        if (line.count > 3) issues.push({ row: rows, code: 'count', count: line.count });
      }
    }

    return {
      version: 1,
      viewport: [view.innerWidth, view.innerHeight],
      rows,
      total: hits.length,
      items,
      issues
    };
  }

  root.inspect = inspect;
  root.issueNames = Object.freeze({
    count: '同排功能图标超过三个',
    name: '未找到可读名称',
    size: '可点热区偏小',
    center: '中心点被遮挡',
    edge: '边缘点击落空',
    ink: '图标视觉中心偏移'
  });
})(window.NovenDesign = window.NovenDesign || {});
