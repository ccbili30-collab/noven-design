#!/usr/bin/env node
/**
 * 同步图标库脚本：扫描 icons/svg/*.svg，自动生成 icons/registry.js。
 * 以后开发任何新图标，只需把标准 24x24 的 .svg 文件放进 icons/svg/ 再运行本脚本，即可全局自由调用。
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const svgDir = path.join(root, 'icons', 'svg');
const metaPath = path.join(root, 'icons', 'meta.json');
const outPath = path.join(root, 'icons', 'registry.js');

const meta = fs.existsSync(metaPath) ? JSON.parse(fs.readFileSync(metaPath, 'utf8')) : {};
const files = fs.readdirSync(svgDir).filter(f => f.endsWith('.svg')).sort();

const items = [];
for (const file of files) {
  const name = path.basename(file, '.svg');
  const raw = fs.readFileSync(path.join(svgDir, file), 'utf8').trim();
  const vbMatch = raw.match(/viewBox="([^"]+)"/);
  const innerMatch = raw.match(/<svg[^>]*>([\s\S]*?)<\/svg>/i);
  if (!innerMatch) continue;
  const info = meta[name] || {};
  items.push({
    name,
    label: info.label || name,
    group: info.group || 'custom',
    viewBox: vbMatch ? vbMatch[1] : '0 0 24 24',
    body: innerMatch[1].replace(/\s+/g, ' ').trim(),
    note: info.note || ''
  });
}

const code = `/* Noven Design · 可扩展个人 SVG 图标库（由 scripts/sync-icons.mjs 自动生成，也可运行时 register 动态扩展） */
(function (root) {
  'use strict';

  const NS = 'http://www.w3.org/2000/svg';
  const catalog = new Map(${JSON.stringify(items.map(item => [item.name, item]), null, 2)});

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
`;

fs.writeFileSync(outPath, code, 'utf8');
console.log(`Synced ${items.length} SVG icons -> ${path.relative(root, outPath)}`);
