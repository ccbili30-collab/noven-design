/* Noven Design · 可扩展个人 SVG 图标库（由 scripts/sync-icons.mjs 自动生成，也可运行时 register 动态扩展） */
(function (root) {
  'use strict';

  const NS = 'http://www.w3.org/2000/svg';
  const catalog = new Map([
  [
    "alert",
    {
      "name": "alert",
      "label": "警告",
      "group": "ui",
      "viewBox": "0 0 24 24",
      "body": "<path d=\"M12 3 2 20h20ZM12 9v4m0 3v.1\"/>",
      "note": ""
    }
  ],
  [
    "back",
    {
      "name": "back",
      "label": "返回",
      "group": "nav",
      "viewBox": "0 0 24 24",
      "body": "<path d=\"M20 12H4m7-7-7 7 7 7\"/>",
      "note": ""
    }
  ],
  [
    "book",
    {
      "name": "book",
      "label": "手册",
      "group": "object",
      "viewBox": "0 0 24 24",
      "body": "<path d=\"M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14\"/>",
      "note": ""
    }
  ],
  [
    "chat",
    {
      "name": "chat",
      "label": "消息",
      "group": "object",
      "viewBox": "0 0 24 24",
      "body": "<path d=\"M5 4h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-9l-5 3v-3a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2ZM7.5 9h9m-9 4h5\"/>",
      "note": ""
    }
  ],
  [
    "check",
    {
      "name": "check",
      "label": "确认",
      "group": "action",
      "viewBox": "0 0 24 24",
      "body": "<path d=\"m4 12 5 5L20 6\"/>",
      "note": ""
    }
  ],
  [
    "close",
    {
      "name": "close",
      "label": "关闭",
      "group": "action",
      "viewBox": "0 0 24 24",
      "body": "<path d=\"M5 5l14 14M5 19 19 5\"/>",
      "note": ""
    }
  ],
  [
    "code",
    {
      "name": "code",
      "label": "代码",
      "group": "system",
      "viewBox": "0 0 24 24",
      "body": "<path d=\"M7 7l-5 5 5 5M17 7l5 5-5 5M14 4l-4 16\"/>",
      "note": ""
    }
  ],
  [
    "copy",
    {
      "name": "copy",
      "label": "复制",
      "group": "action",
      "viewBox": "0 0 24 24",
      "body": "<path d=\"M9 9h11v12H9zM5 15H4V3h11v2\"/>",
      "note": ""
    }
  ],
  [
    "desk",
    {
      "name": "desk",
      "label": "工作台",
      "group": "object",
      "viewBox": "0 0 24 24",
      "body": "<path d=\"M3 5h18v10H3z M8 15l-2 5m10-5 2 5M7 19h10\"/>",
      "note": ""
    }
  ],
  [
    "down",
    {
      "name": "down",
      "label": "向下",
      "group": "nav",
      "viewBox": "0 0 24 24",
      "body": "<path d=\"M12 4v16m-7-7 7 7 7-7\"/>",
      "note": ""
    }
  ],
  [
    "download",
    {
      "name": "download",
      "label": "下载",
      "group": "action",
      "viewBox": "0 0 24 24",
      "body": "<path d=\"M12 3v12M7 10l5 5 5-5M4 16v4h16v-4\"/>",
      "note": ""
    }
  ],
  [
    "edit",
    {
      "name": "edit",
      "label": "编辑",
      "group": "action",
      "viewBox": "0 0 24 24",
      "body": "<path d=\"m14 6 4 4M4 20l1-5L16 4q1.5-1.5 3 0l1 1q1.5 1.5 0 3L9 19Z\"/>",
      "note": ""
    }
  ],
  [
    "expand",
    {
      "name": "expand",
      "label": "展开全屏",
      "group": "nav",
      "viewBox": "0 0 24 24",
      "body": "<path d=\"M8 4H4v4m12-4h4v4m0 8v4h-4M4 16v4h4\"/>",
      "note": ""
    }
  ],
  [
    "eye",
    {
      "name": "eye",
      "label": "查看",
      "group": "ui",
      "viewBox": "0 0 24 24",
      "body": "<path d=\"M2 12Q12 -2 22 12 12 26 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0\"/>",
      "note": ""
    }
  ],
  [
    "folder",
    {
      "name": "folder",
      "label": "文件夹",
      "group": "object",
      "viewBox": "0 0 24 24",
      "body": "<path d=\"M3 6q0-1 1-1h5l3 3h8q1 0 1 1v9q0 1-1 1H4q-1 0-1-1z\"/>",
      "note": ""
    }
  ],
  [
    "geometry",
    {
      "name": "geometry",
      "label": "对齐标尺",
      "group": "system",
      "viewBox": "0 0 24 24",
      "body": "<path d=\"M8 3v18M3 8h18M12 12h8v8h-8zM3 16h1m12-13v1\"/>",
      "note": ""
    }
  ],
  [
    "inspect",
    {
      "name": "inspect",
      "label": "检查扫描",
      "group": "system",
      "viewBox": "0 0 24 24",
      "body": "<path d=\"M6 4H4v5m0 6v5h5m6 0h5v-5m0-6V4h-5M8 12l3 3 5-6\"/>",
      "note": ""
    }
  ],
  [
    "keyboard",
    {
      "name": "keyboard",
      "label": "键盘",
      "group": "system",
      "viewBox": "0 0 24 24",
      "body": "<path d=\"M3 5h18v14H3z M6.5 9h.1m3.5 0h.1m3.5 0h.1m3.5 0h.1M6.5 12h.1m3.5 0h.1m3.5 0h.1m3.5 0h.1M8 15h8\"/>",
      "note": ""
    }
  ],
  [
    "left",
    {
      "name": "left",
      "label": "左箭头",
      "group": "nav",
      "viewBox": "0 0 24 24",
      "body": "<path d=\"m15 5-7 7 7 7\"/>",
      "note": ""
    }
  ],
  [
    "link",
    {
      "name": "link",
      "label": "引用链接",
      "group": "object",
      "viewBox": "0 0 24 24",
      "body": "<path d=\"M10 7l2-2a5 5 0 0 1 7 7l-2 2m-3 3-2 2a5 5 0 0 1-7-7l2-2m2 6 6-6\"/>",
      "note": ""
    }
  ],
  [
    "menu",
    {
      "name": "menu",
      "label": "菜单",
      "group": "nav",
      "viewBox": "0 0 24 24",
      "body": "<path d=\"M3 6h18M3 12h18M3 18h18\"/>",
      "note": ""
    }
  ],
  [
    "moon",
    {
      "name": "moon",
      "label": "夜间",
      "group": "ui",
      "viewBox": "0 0 24 24",
      "body": "<path d=\"M20.5 14A9 9 0 1 1 10 3.5 7 7 0 0 0 20.5 14Z\"/>",
      "note": ""
    }
  ],
  [
    "more",
    {
      "name": "more",
      "label": "更多",
      "group": "action",
      "viewBox": "0 0 24 24",
      "body": "<path d=\"M5 12a.6.6 0 1 1-1.2 0 .6.6 0 1 1 1.2 0M12.6 12a.6.6 0 1 1-1.2 0 .6.6 0 1 1 1.2 0M20.2 12a.6.6 0 1 1-1.2 0 .6.6 0 1 1 1.2 0\"/>",
      "note": ""
    }
  ],
  [
    "motion",
    {
      "name": "motion",
      "label": "动效曲线",
      "group": "system",
      "viewBox": "0 0 24 24",
      "body": "<path d=\"M3 15q4-15 9-5l1 3q4 11 8-6m-5 2 5-3 1 6\"/>",
      "note": ""
    }
  ],
  [
    "move",
    {
      "name": "move",
      "label": "移动",
      "group": "action",
      "viewBox": "0 0 24 24",
      "body": "<path d=\"M3 12h18M12 3v18M6 9l-3 3 3 3m12-6 3 3-3 3M9 6l3-3 3 3m-6 12 3 3 3-3\"/>",
      "note": ""
    }
  ],
  [
    "next",
    {
      "name": "next",
      "label": "前进",
      "group": "nav",
      "viewBox": "0 0 24 24",
      "body": "<path d=\"M4 12h16m-7-7 7 7-7 7\"/>",
      "note": ""
    }
  ],
  [
    "page",
    {
      "name": "page",
      "label": "文档",
      "group": "object",
      "viewBox": "0 0 24 24",
      "body": "<path d=\"M6 3h8l5 5v13H6zM14 3v6h5M9 13h6m-6 4h4\"/>",
      "note": ""
    }
  ],
  [
    "pages",
    {
      "name": "pages",
      "label": "多文档",
      "group": "object",
      "viewBox": "0 0 24 24",
      "body": "<path d=\"M8 3h9l4 4v11H8zM17 3v5h4M4 7v14h12\"/>",
      "note": ""
    }
  ],
  [
    "palette",
    {
      "name": "palette",
      "label": "主题配色",
      "group": "ui",
      "viewBox": "0 0 24 24",
      "body": "<path d=\"M12 3a9 9 0 0 0 0 18c5 0 .2-5 4-6 4 0 5-1 5-4a9 9 0 0 0-9-8ZM7 11h.2m3-4h.2m4 0h.2m2.4 4h.2\"/>",
      "note": ""
    }
  ],
  [
    "panel",
    {
      "name": "panel",
      "label": "侧栏",
      "group": "nav",
      "viewBox": "0 0 24 24",
      "body": "<path d=\"M3 4h18v16H3ZM9 4v16\"/>",
      "note": ""
    }
  ],
  [
    "phone",
    {
      "name": "phone",
      "label": "移动设备",
      "group": "system",
      "viewBox": "0 0 24 24",
      "body": "<path d=\"M6 5q0-2 2-2h8q2 0 2 2v14q0 2-2 2H8q-2 0-2-2zM11 18h2\"/>",
      "note": ""
    }
  ],
  [
    "pin",
    {
      "name": "pin",
      "label": "固定",
      "group": "action",
      "viewBox": "0 0 24 24",
      "body": "<path d=\"M8 4h8M9 4v5l-3 4v2h12v-2l-3-4V4M12 15v6\"/>",
      "note": ""
    }
  ],
  [
    "play",
    {
      "name": "play",
      "label": "播放",
      "group": "action",
      "viewBox": "0 0 24 24",
      "body": "<path d=\"M6 4l14 8-14 8Z\"/>",
      "note": "三角形视觉重心偏左，路径已向右微调 1 单位以实现光学居中"
    }
  ],
  [
    "plus",
    {
      "name": "plus",
      "label": "新建",
      "group": "action",
      "viewBox": "0 0 24 24",
      "body": "<path d=\"M12 4v16M4 12h16\"/>",
      "note": ""
    }
  ],
  [
    "reset",
    {
      "name": "reset",
      "label": "重置",
      "group": "action",
      "viewBox": "0 0 24 24",
      "body": "<path d=\"M4 9a8.5 8.5 0 1 1 0 6M4 4v5h5\"/>",
      "note": ""
    }
  ],
  [
    "right",
    {
      "name": "right",
      "label": "右箭头",
      "group": "nav",
      "viewBox": "0 0 24 24",
      "body": "<path d=\"m9 5 7 7-7 7\"/>",
      "note": ""
    }
  ],
  [
    "save",
    {
      "name": "save",
      "label": "保存",
      "group": "action",
      "viewBox": "0 0 24 24",
      "body": "<path d=\"M4 4h12l4 4v12H4zM9 4v6h6V4M9 20v-6h6v6\"/>",
      "note": ""
    }
  ],
  [
    "search",
    {
      "name": "search",
      "label": "搜索",
      "group": "nav",
      "viewBox": "0 0 24 24",
      "body": "<path d=\"M17 10.5a6.5 6.5 0 1 1-13 0 6.5 6.5 0 1 1 13 0ZM15.5 15.5l5 5\"/>",
      "note": ""
    }
  ],
  [
    "sparkle",
    {
      "name": "sparkle",
      "label": "智能",
      "group": "ui",
      "viewBox": "0 0 24 24",
      "body": "<path d=\"M11 3q1 8 8 8-7 1-8 9-1-8-9-9 8 0 9-8ZM19 2v5m-2.5-2.5h5M19 17v5m-2.5-2.5h5\"/>",
      "note": ""
    }
  ],
  [
    "sun",
    {
      "name": "sun",
      "label": "日间",
      "group": "ui",
      "viewBox": "0 0 24 24",
      "body": "<path d=\"M16.5 12a4.5 4.5 0 1 1-9 0 4.5 4.5 0 1 1 9 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5\"/>",
      "note": ""
    }
  ],
  [
    "system",
    {
      "name": "system",
      "label": "架构模块",
      "group": "system",
      "viewBox": "0 0 24 24",
      "body": "<path d=\"M3 4h7v7H3z M14 13h7v7h-7z M4 15v4h5M20 9V5h-5\"/>",
      "note": ""
    }
  ],
  [
    "trash",
    {
      "name": "trash",
      "label": "删除",
      "group": "action",
      "viewBox": "0 0 24 24",
      "body": "<path d=\"M4 6h16M6 6l1 15h10l1-15M9 6V3h6v3m-5 4v7m4-7v7\"/>",
      "note": ""
    }
  ],
  [
    "undo",
    {
      "name": "undo",
      "label": "撤销",
      "group": "action",
      "viewBox": "0 0 24 24",
      "body": "<path d=\"M4 10h11a5 5 0 0 1 0 10H9M9 5l-5 5 5 5\"/>",
      "note": ""
    }
  ],
  [
    "up",
    {
      "name": "up",
      "label": "向上",
      "group": "nav",
      "viewBox": "0 0 24 24",
      "body": "<path d=\"M12 20V4m-7 7 7-7 7 7\"/>",
      "note": ""
    }
  ]
]);

  function create(name, { size, strokeWidth = 1.7 } = {}) {
    const item = catalog.get(name);
    if (!item) throw new RangeError('图标未登记: ' + name);
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('class', 'nd-icon');
    svg.setAttribute('viewBox', item.viewBox || '0 0 24 24');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', String(strokeWidth));
    svg.setAttribute('stroke-linejoin', 'round');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('data-nd-icon', name);
    if (size) {
      svg.style.width = size + 'px';
      svg.style.height = size + 'px';
    }
    svg.innerHTML = item.body;
    return svg;
  }

  function toMarkup(name, strokeWidth = 1.7) {
    const item = catalog.get(name);
    if (!item) throw new RangeError('图标未登记: ' + name);
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + (item.viewBox || '0 0 24 24') +
      '" fill="none" stroke="currentColor" stroke-width="' + strokeWidth +
      '" stroke-linecap="round" stroke-linejoin="round">' + item.body + '</svg>';
  }

  function register(name, bodyOrPath, { label, group = 'custom', viewBox = '0 0 24 24', note = '' } = {}) {
    const cleanName = String(name || '').trim().toLowerCase().replace(/[^a-z0-9_-]/g, '-');
    if (!cleanName) throw new TypeError('图标名称不能为空');
    const trimmed = String(bodyOrPath || '').trim();
    const body = trimmed.startsWith('<') ? trimmed : '<path d="' + trimmed.replace(/"/g, '&quot;') + '"/>';
    const entry = { name: cleanName, label: label || cleanName, group, viewBox, body, note };
    catalog.set(cleanName, entry);
    return entry;
  }

  function list(group) {
    const all = [...catalog.values()];
    return group ? all.filter(item => item.group === group) : all;
  }

  root.icons = { create, toMarkup, register, list, has: name => catalog.has(name) };
})(window.NovenDesign = window.NovenDesign || {});
