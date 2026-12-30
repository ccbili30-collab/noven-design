import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import vm from 'node:vm';
import { scanProject, evaluateReport } from '../scripts/check-anti-rot.mjs';

const ROOT = path.resolve(import.meta.dirname, '..');

function loadGlobalScript(relPath, sandbox) {
  const code = fs.readFileSync(path.join(ROOT, relPath), 'utf8');
  vm.runInNewContext(code, sandbox, { filename: relPath });
  return sandbox.window.NovenDesign;
}

function createMockElement(tag = 'div', { id = '', rect = { left: 10, top: 20, width: 32, height: 32 }, style = {} } = {}) {
  const listeners = new Map();
  const attrs = new Map();
  const el = {
    nodeType: 1,
    tagName: tag.toUpperCase(),
    id,
    hidden: false,
    disabled: false,
    isConnected: true,
    dataset: {},
    style: { ...style },
    children: [],
    parentElement: null,
    innerText: '',
    textContent: '',
    focusedCount: 0,
    animations: [],
    _rect: { ...rect },
    getBoundingClientRect() {
      const r = this._rect;
      return { left: r.left, top: r.top, width: r.width, height: r.height, right: r.left + r.width, bottom: r.top + r.height };
    },
    getClientRects() {
      return this.hidden || this.style.display === 'none' ? [] : [this.getBoundingClientRect()];
    },
    getAttribute(name) {
      if (name === 'id') return this.id || null;
      return attrs.has(name) ? attrs.get(name) : null;
    },
    setAttribute(name, val) {
      attrs.set(name, String(val));
      if (name === 'id') this.id = String(val);
      if (name.startsWith('data-')) {
        const camel = name.slice(5).replace(/-([a-z])/g, (_, c) => c.toUpperCase());
        this.dataset[camel] = String(val);
      }
    },
    hasAttribute(name) {
      return attrs.has(name);
    },
    removeAttribute(name) {
      attrs.delete(name);
    },
    addEventListener(type, fn, opts = {}) {
      if (opts?.signal?.aborted) return;
      if (!listeners.has(type)) listeners.set(type, new Set());
      const set = listeners.get(type);
      set.add(fn);
      opts?.signal?.addEventListener?.('abort', () => set.delete(fn), { once: true });
    },
    dispatch(type, ev = {}) {
      for (const fn of [...(listeners.get(type) || [])]) fn(ev);
    },
    click() {
      this.dispatch('click', { target: this });
    },
    focus() {
      this.focusedCount++;
      if (this.ownerDocument) this.ownerDocument.activeElement = this;
    },
    contains(other) {
      let cur = other;
      while (cur) {
        if (cur === this) return true;
        cur = cur.parentElement;
      }
      return false;
    },
    append(...nodes) {
      for (const n of nodes) {
        n.parentElement = this;
        n.ownerDocument = this.ownerDocument;
        this.children.push(n);
      }
    },
    matches(selector) {
      return selector.split(',').some(raw => {
        const s = raw.trim();
        if (!s) return false;
        if (s === 'button') return this.tagName === 'BUTTON';
        if (s === '[data-nd-toggle]') return this.hasAttribute('data-nd-toggle') || 'ndToggle' in this.dataset;
        if (s === '[aria-expanded]') return this.hasAttribute('aria-expanded');
        if (s === '[data-nd-tools]') return this.hasAttribute('data-nd-tools') || 'ndTools' in this.dataset;
        if (s === '[role="toolbar"]') return this.getAttribute('role') === 'toolbar';
        if (s === '[data-nd-group]') return this.hasAttribute('data-nd-group');
        if (s === '[data-nd-symbol]') return this.hasAttribute('data-nd-symbol');
        if (s === '[data-nd-slot]') return this.hasAttribute('data-nd-slot') || 'ndSlot' in this.dataset;
        if (s === '[data-nd-slot="surface"]') return this.getAttribute('data-nd-slot') === 'surface' || this.dataset.ndSlot === 'surface';
        if (s === '[data-nd-overlay]') return this.hasAttribute('data-nd-overlay') || 'ndOverlay' in this.dataset;
        if (s === '[data-nd-object-action]') return this.hasAttribute('data-nd-object-action') || 'ndObjectAction' in this.dataset;
        if (s === '[data-nd-allow-float]') return this.hasAttribute('data-nd-allow-float');
        if (s === '[data-nd-inspect-ignore]') return this.hasAttribute('data-nd-inspect-ignore');
        if (s === ':disabled') return Boolean(this.disabled);
        if (s === '[aria-disabled="true"]') return this.getAttribute('aria-disabled') === 'true';
        if (s === '[hidden]') return Boolean(this.hidden);
        if (s === '[role="menu"]') return this.getAttribute('role') === 'menu';
        if (s === '[role="dialog"]') return this.getAttribute('role') === 'dialog';
        if (s === 'header') return this.tagName === 'HEADER';
        if (s === 'dialog') return this.tagName === 'DIALOG';
        return false;
      });
    },
    closest(selector) {
      let cur = this;
      while (cur) {
        if (cur.matches?.(selector)) return cur;
        cur = cur.parentElement;
      }
      return null;
    },
    querySelectorAll(selector) {
      const out = [];
      const walk = node => {
        for (const child of node.children || []) {
          if (child.matches?.(selector)) out.push(child);
          walk(child);
        }
      };
      walk(this);
      return out;
    },
    querySelector(selector) {
      return this.querySelectorAll(selector)[0] || null;
    },
    animate(keyframes, options) {
      const rec = { keyframes, options, finished: Promise.resolve() };
      this.animations.push(rec);
      return rec;
    }
  };
  return el;
}

function createMockDocument({ reducedMotion = false } = {}) {
  const listeners = new Map();
  const body = createMockElement('body', { rect: { left: 0, top: 0, width: 1280, height: 800 } });
  const view = {
    innerWidth: 1280,
    innerHeight: 800,
    matchMedia: q => ({ matches: reducedMotion && q.includes('prefers-reduced-motion') }),
    getComputedStyle: el => ({
      position: el?.style?.position || 'static',
      display: el?.hidden ? 'none' : (el?.style?.display || 'block'),
      visibility: el?.style?.visibility || 'visible',
      getPropertyValue(prop) {
        if (prop === '--nd-t-panel') return reducedMotion ? '0s' : '220ms';
        if (prop === '--nd-t-switch') return reducedMotion ? '0s' : '180ms';
        if (prop === '--nd-t-snap') return reducedMotion ? '0s' : '160ms';
        if (prop === '--nd-ease-out') return 'ease-out';
        return '';
      }
    })
  };
  const doc = {
    nodeType: 9,
    body,
    documentElement: body,
    activeElement: body,
    defaultView: view,
    addEventListener(type, fn, opts = {}) {
      if (opts?.signal?.aborted) return;
      if (!listeners.has(type)) listeners.set(type, new Set());
      const set = listeners.get(type);
      set.add(fn);
      opts?.signal?.addEventListener?.('abort', () => set.delete(fn), { once: true });
    },
    dispatch(type, ev = {}) {
      for (const fn of [...(listeners.get(type) || [])]) fn(ev);
    },
    getElementById(id) {
      const find = node => {
        if (node.id === id) return node;
        for (const c of node.children || []) {
          const hit = find(c);
          if (hit) return hit;
        }
        return null;
      };
      return find(body);
    },
    querySelectorAll: sel => body.querySelectorAll(sel),
    querySelector: sel => body.querySelector(sel),
    elementFromPoint(x, y) {
      const hits = body.querySelectorAll('button');
      for (const h of hits) {
        const b = h.getBoundingClientRect();
        if (x >= b.left && x <= b.right && y >= b.top && y <= b.bottom) return h;
      }
      return body;
    }
  };
  body.ownerDocument = doc;
  view.document = doc;
  return { doc, view, body };
}

test('故障隔离写入器：按版本确认回执、失败锁定时拒绝静默回放、重试后恢复', async () => {
  const sandbox = { window: {}, structuredClone, setTimeout, clearTimeout };
  const ND = loadGlobalScript('primitives/behavior.js', sandbox);

  let shouldFail = true;
  const saved = [];
  const states = [];
  const w = ND.writer({
    initial: { width: 260 },
    lockOnFailure: true,
    async save(val, rev) {
      if (shouldFail) {
        shouldFail = false;
        throw new Error('disk full');
      }
      saved.push({ val, rev });
      return { revision: rev };
    },
    changed: s => states.push(s)
  });

  assert.equal(w.set({ width: 320 }), true);
  await new Promise(r => setTimeout(r, 20));
  assert.equal(w.state().failed, true);
  assert.equal(w.state().locked, true);
  assert.equal(w.state().ack, 0);

  // 锁定期间的新写入必须被拒绝且不覆盖待存快照
  assert.equal(w.set({ width: 400 }), false);
  assert.deepEqual(w.read(), { width: 320 });

  // 重试成功后恢复
  assert.equal(w.retry(), true);
  await new Promise(r => setTimeout(r, 20));
  assert.equal(w.state().failed, false);
  assert.equal(w.state().locked, false);
  assert.equal(w.state().ack, 1);
  assert.deepEqual(saved, [{ val: { width: 320 }, rev: 1 }]);
});

test('输入法选字保护：composition 期间 Enter 不误提交，结束后普通 Enter 正常提交', () => {
  const listeners = new Map();
  const input = {
    addEventListener(type, fn) {
      if (!listeners.has(type)) listeners.set(type, []);
      listeners.get(type).push(fn);
    },
    dispatch(type, ev = {}) {
      for (const fn of listeners.get(type) || []) fn(ev);
    }
  };
  const sandbox = {
    window: {},
    AbortController,
    setTimeout: fn => { fn(); return 1; },
    clearTimeout: () => {}
  };
  const ND = loadGlobalScript('primitives/behavior.js', sandbox);

  let confirms = 0;
  const detach = ND.confirmInput(input, () => { confirms++; });

  const makeKey = extra => ({
    key: 'Enter', code: 'Enter', isComposing: false, repeat: false,
    defaultPrevented: false, stopPropagation() {}, preventDefault() { this.defaultPrevented = true; },
    ...extra
  });

  input.dispatch('compositionstart');
  input.dispatch('keydown', makeKey({ isComposing: true }));
  input.dispatch('compositionend');
  input.dispatch('keyup', makeKey());
  assert.equal(confirms, 0);

  input.dispatch('keydown', makeKey());
  assert.equal(confirms, 1);

  input.dispatch('keydown', makeKey({ repeat: true }));
  assert.equal(confirms, 1);

  detach();
});

test('ToggleAnchor：二次点击必收回、Esc 与点击外部收回、aria-expanded 同步与锚点位移检验', () => {
  const { doc, view, body } = createMockDocument();
  const sandbox = { window: view, document: doc, AbortController, setTimeout, clearTimeout };
  const ND = loadGlobalScript('primitives/behavior.js', sandbox);

  const btn = createMockElement('button', { rect: { left: 16, top: 16, width: 32, height: 32 } });
  const panel = createMockElement('div', { id: 'side-drawer' });
  const outside = createMockElement('div');
  body.append(btn, panel, outside);

  const shifts = [];
  const ctl = ND.ToggleAnchor(btn, panel, {
    onAnchorShift: s => shifts.push(s)
  });

  assert.equal(btn.getAttribute('aria-expanded'), 'false');
  assert.equal(btn.getAttribute('aria-controls'), 'side-drawer');
  assert.equal(panel.hidden, true);

  // 1. 第一次点击展开，第二次点击必收回
  btn.click();
  assert.equal(ctl.isOpen(), true);
  assert.equal(btn.getAttribute('aria-expanded'), 'true');
  assert.equal(panel.hidden, false);
  assert.equal(ctl.lastShift().drifted, false);

  btn.click();
  assert.equal(ctl.isOpen(), false);
  assert.equal(btn.getAttribute('aria-expanded'), 'false');
  assert.equal(panel.hidden, true);
  assert.ok(btn.focusedCount >= 1);

  // 2. Esc 收回并归还焦点
  btn.click();
  assert.equal(ctl.isOpen(), true);
  const beforeEscFocus = btn.focusedCount;
  doc.dispatch('keydown', { key: 'Escape', preventDefault() {} });
  assert.equal(ctl.isOpen(), false);
  assert.equal(btn.focusedCount, beforeEscFocus + 1);

  // 3. 点击外部空白处收回
  btn.click();
  assert.equal(ctl.isOpen(), true);
  doc.dispatch('pointerdown', { target: outside });
  assert.equal(ctl.isOpen(), false);

  // 4. 锚点若发生 >1px 位移，立即记录漂移标记并触发回调
  const driftingBtn = createMockElement('button', { rect: { left: 16, top: 16, width: 32, height: 32 } });
  const driftingPanel = createMockElement('div');
  body.append(driftingBtn, driftingPanel);
  const driftCtl = ND.ToggleAnchor(driftingBtn, driftingPanel, {
    onChange(open) {
      driftingBtn._rect.left = open ? 136 : 16;
    },
    onAnchorShift: s => shifts.push(s)
  });
  driftingBtn.click();
  assert.equal(driftCtl.lastShift().drifted, true);
  assert.equal(driftCtl.lastShift().dx, 120);
  assert.equal(driftingBtn.dataset.ndAnchorDrift, '120,0');
  assert.equal(shifts.length, 1);

  ctl.destroy();
  driftCtl.destroy();
});

test('FocusRestore：关闭后焦点归还触发器，触发器不可见时安全回退', () => {
  const { doc, view, body } = createMockDocument();
  const sandbox = { window: view, document: doc, AbortController };
  const ND = loadGlobalScript('primitives/behavior.js', sandbox);

  const trigger = createMockElement('button');
  const fallback = createMockElement('button');
  body.append(trigger, fallback);

  const fr = ND.FocusRestore({ fallback, doc });
  fr.capture(trigger);
  const okRes = fr.restore();
  assert.equal(okRes.restored, true);
  assert.equal(okRes.target, trigger);
  assert.equal(okRes.usedFallback, false);
  assert.equal(trigger.focusedCount, 1);

  // 原触发器被隐藏后，必须安全回退到 fallback 而不抛错
  fr.capture(trigger);
  trigger.hidden = true;
  const fbRes = fr.restore();
  assert.equal(fbRes.restored, true);
  assert.equal(fbRes.target, fallback);
  assert.equal(fbRes.usedFallback, true);
  assert.equal(fallback.focusedCount, 1);

  // 原触发器与 fallback 均不可用时，安全返回 restored: false
  fallback.isConnected = false;
  fr.capture(trigger);
  const emptyRes = fr.restore();
  assert.equal(emptyRes.restored, false);
  assert.equal(emptyRes.target, null);
});

test('UserFocusLock：用户聚焦加锁拦截后台抢焦点并转轻通知，释放后恢复', () => {
  const { doc, view, body } = createMockDocument();
  const sandbox = { window: view, document: doc, AbortController };
  const ND = loadGlobalScript('primitives/behavior.js', sandbox);

  const notices = [];
  const lock = ND.UserFocusLock({ onNotify: n => notices.push(n) });

  const editor = createMockElement('div');
  body.append(editor);
  const unbind = lock.bindElement(editor, 'workspace-editor');

  // 用户进入编辑区 -> 自动加锁
  editor.dispatch('focusin');
  assert.equal(lock.isLocked(), true);
  assert.equal(lock.current().owner, 'workspace-editor');

  // 后台试图抢焦点 -> 拦截并转为轻通知
  let hijacked = false;
  const blocked = lock.guard(() => { hijacked = true; }, { source: 'sync-worker', message: '后台同步已完成' });
  assert.equal(blocked.allowed, false);
  assert.equal(hijacked, false);
  assert.equal(notices.length, 1);
  assert.equal(lock.pendingNotifications().length, 1);

  // 同 owner 操作允许通过
  let selfRan = false;
  const ownRes = lock.guard(() => { selfRan = true; return 42; }, { owner: 'workspace-editor' });
  assert.equal(ownRes.allowed, true);
  assert.equal(selfRan, true);
  assert.equal(ownRes.result, 42);

  // 用户离开编辑区 -> 自动释放，后台事件放行
  editor.dispatch('focusout', { relatedTarget: body });
  assert.equal(lock.isLocked(), false);
  const freeRes = lock.guard(() => { hijacked = true; }, { source: 'sync-worker' });
  assert.equal(freeRes.allowed, true);
  assert.equal(hijacked, true);

  unbind();
  lock.destroy();
});

test('morph.js：支持 list / swap / depth / flip 几何转场并自动遵守 prefers-reduced-motion', async () => {
  const { doc, view, body } = createMockDocument({ reducedMotion: false });
  const sandbox = { window: view, document: doc };
  const ND = loadGlobalScript('primitives/morph.js', sandbox);

  // 1. list 纵轴重排 + 新增
  const listHost = createMockElement('div');
  const row1 = createMockElement('div', { rect: { left: 0, top: 0, width: 200, height: 32 } });
  const row2 = createMockElement('div', { rect: { left: 0, top: 40, width: 200, height: 32 } });
  listHost.append(row1, row2);
  body.append(listHost);

  const listRes = ND.morph.list(listHost, () => {
    row1._rect.top = 40;
    row2._rect.top = 0;
    const row3 = createMockElement('div', { rect: { left: 0, top: 80, width: 200, height: 32 } });
    listHost.append(row3);
  });
  assert.equal(listRes.moved, 2);
  assert.equal(listRes.added, 1);
  assert.equal(row1.animations.length, 1);
  assert.ok(row1.animations[0].keyframes[0].transform.includes('translate3d(0px, -40px, 0)'));

  // 2. swap 横轴换位
  const swapHost = createMockElement('div');
  const sA = createMockElement('div', { rect: { left: 0, top: 0, width: 120, height: 48 } });
  const sB = createMockElement('div', { rect: { left: 130, top: 0, width: 120, height: 48 } });
  sA.setAttribute('data-nd-morph-key', 'a');
  sB.setAttribute('data-nd-morph-key', 'b');
  swapHost.append(sA, sB);
  body.append(swapHost);

  const swapRes = ND.morph.swap(swapHost, () => {
    sA._rect.left = 130;
    sB._rect.left = 0;
  });
  assert.equal(swapRes.swapped, 2);
  assert.equal(sA.animations.length, 1);

  // 3. depth 纵深展开
  const card = createMockElement('div', { rect: { left: 20, top: 20, width: 160, height: 60 } });
  body.append(card);
  const depthRes = ND.morph.depth(card, () => {
    card._rect = { left: 20, top: 20, width: 320, height: 180 };
  });
  assert.equal(depthRes.animations.length, 1);
  assert.ok(card.animations[0].keyframes[0].transform.includes('scale(0.5,'));

  // 4. flip 铭牌翻牌
  const plaque = createMockElement('span', { rect: { left: 0, top: 0, width: 80, height: 24 } });
  body.append(plaque);
  let flippedText = 'before';
  const flipRes = ND.morph.flip(plaque, () => { flippedText = 'after'; });
  await flipRes.finished;
  assert.equal(flippedText, 'after');
  assert.equal(plaque.animations.length, 2);

  // 5. prefers-reduced-motion: reduce 时跳过动画但仍立即执行 DOM 变更
  const reduced = createMockDocument({ reducedMotion: true });
  const ND2 = loadGlobalScript('primitives/morph.js', { window: reduced.view, document: reduced.doc });
  const p2 = createMockElement('span', { rect: { left: 0, top: 0, width: 80, height: 24 } });
  reduced.body.append(p2);
  let changed = false;
  const rFlip = ND2.morph.flip(p2, () => { changed = true; });
  assert.equal(changed, true);
  assert.equal(rFlip.reduced, true);
  assert.equal(p2.animations.length, 0);
});

test('inspect.js：自动红灯检验开合锚点位移、二次点击可逆性、悬浮孤岛与超 3 图标', () => {
  const { doc, view, body } = createMockDocument();
  const sandbox = { window: view, document: doc, AbortController };
  const ND = loadGlobalScript('primitives/behavior.js', sandbox);
  loadGlobalScript('scripts/inspect.js', sandbox);

  // 1. 稳定开合锚点 -> 通过
  const stableBtn = createMockElement('button', { rect: { left: 12, top: 12, width: 32, height: 32 } });
  stableBtn.setAttribute('aria-label', '稳定侧栏');
  const stablePanel = createMockElement('div', { id: 'p-stable' });
  body.append(stableBtn, stablePanel);
  ND.ToggleAnchor(stableBtn, stablePanel);

  const okShift = ND.inspect.checkAnchorShift(stableBtn);
  assert.equal(okShift.ok, true);
  assert.equal(okShift.maxDelta, 0);

  const okRev = ND.inspect.checkToggleReversible(stableBtn, { panel: stablePanel });
  assert.equal(okRev.ok, true);

  // 2. 漂移且不可逆按钮 -> 报红
  const badBtn = createMockElement('button', { rect: { left: 12, top: 60, width: 32, height: 32 } });
  badBtn.setAttribute('aria-label', '漂移按钮');
  badBtn.setAttribute('data-nd-toggle', '');
  badBtn.setAttribute('aria-expanded', 'false');
  badBtn.addEventListener('click', () => {
    // 展开后向右漂移 48px，且二次点击不收回
    badBtn._rect.left = 60;
    badBtn.setAttribute('aria-expanded', 'true');
  });
  body.append(badBtn);

  const badShift = ND.inspect.checkAnchorShift(badBtn);
  assert.equal(badShift.ok, false);
  assert.ok(badShift.maxDelta > 1);

  badBtn._rect.left = 12;
  badBtn.setAttribute('aria-expanded', 'false');
  const badRev = ND.inspect.checkToggleReversible(badBtn);
  assert.equal(badRev.ok, false);

  // 3. 悬浮孤岛、无标签图标与超 3 图标工具条 -> 报红；声明了 data-nd-slot/data-nd-overlay 的放行
  const surface = createMockElement('div', { rect: { left: 0, top: 0, width: 800, height: 600 } });
  surface.setAttribute('data-nd-slot', 'surface');
  const floatingIslandBtn = createMockElement('button', {
    rect: { left: 500, top: 500, width: 32, height: 32 },
    style: { position: 'fixed' }
  });
  // 无 aria-label 且在画布面悬浮孤岛
  surface.append(floatingIslandBtn);

  const crowdedBar = createMockElement('div', { rect: { left: 0, top: 100, width: 300, height: 36 } });
  crowdedBar.setAttribute('role', 'toolbar');
  for (let i = 0; i < 4; i++) {
    const ic = createMockElement('button', { rect: { left: i * 36, top: 100, width: 32, height: 32 } });
    ic.setAttribute('aria-label', `动作 ${i + 1}`);
    ic.setAttribute('data-nd-symbol', '');
    crowdedBar.append(ic);
  }
  body.append(surface, crowdedBar);

  const floatReport = ND.inspect.checkFloatingIslands(body);
  assert.equal(floatReport.ok, false);
  const codes = new Set(floatReport.issues.map(i => i.code));
  assert.equal(codes.has('floating'), true);
  assert.equal(codes.has('name'), true);
  assert.equal(codes.has('count'), true);

  // 4. 综合 inspect({ probeToggles: true }) 同时检出 anchor-shift / toggle-irreversible / floating
  badBtn._rect.left = 12;
  badBtn.setAttribute('aria-expanded', 'false');
  const full = ND.inspect(body, { probeToggles: true });
  const fullCodes = new Set(full.issues.map(i => i.code));
  assert.equal(fullCodes.has('anchor-shift'), true);
  assert.equal(fullCodes.has('toggle-irreversible'), true);
  assert.equal(fullCodes.has('floating'), true);
});

test('图标注册表：44 枚初始图标完好且支持动态 register 扩展与 SVG 导出', () => {
  const sandbox = { window: {} };
  const ND = loadGlobalScript('icons/registry.js', sandbox);

  assert.equal(ND.icons.list().length, 44);
  assert.equal(ND.icons.has('play'), true);
  assert.ok(ND.icons.toMarkup('play').includes('viewBox="0 0 24 24"'));

  ND.icons.register('valve', 'M4 12h16', { label: '阀门', group: 'custom' });
  assert.equal(ND.icons.list().length, 45);
  assert.ok(ND.icons.toMarkup('valve').includes('M4 12h16'));
});

test('静态反腐化闸门：自身零错误零告警，且能抓出悬浮孤岛、嵌套双框、伪变形、旧品牌词与原有违规', () => {
  // 1. 自身项目零违规、零告警
  const selfReport = scanProject({ root: ROOT, allow: ['tokens/tokens.css'], skip: ['scripts'] });
  const selfEval = evaluateReport(selfReport, {}, { strict: true });
  assert.deepEqual(selfEval.failures, []);
  assert.deepEqual(selfEval.warnings, []);

  // 2. 构造反例证明各项闸门都能真实拦截（防假绿灯）
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'nd-gate-'));
  try {
    fs.writeFileSync(path.join(tmp, 'bad.css'), [
      '.x { color: #ff0000; transition: all .2s cubic-bezier(.1,.2,.3,.4); }',
      '.floating-pill { position: fixed; right: 20px; bottom: 20px; }',
      '.allowed-pill { /* @nd-allow: 合法豁免 */ position: fixed; right: 10px; }',
      '.nd-menu, [data-nd-overlay="command"] { position: fixed; inset: 0; }',
      '.card { border: 1px solid var(--nd-border); border-radius: 8px; }',
      '.card .inner { border: 1px solid var(--nd-border); border-radius: 6px; }',
      '@keyframes fakeExpand { from { opacity: 0; transform: scale(0.92); } to { opacity: 1; transform: scale(1); } }'
    ].join('\n'));
    fs.writeFileSync(path.join(tmp, 'old.js'), '// @replaced-by: newBtn\nexport function oldBtn() {}\n');
    fs.writeFileSync(path.join(tmp, 'page.js'), [
      'import { oldBtn } from "./old.js";',
      'oldBtn();',
      'setInterval(() => {}, 1000);',
      'const legacy = "OldBrandName";'
    ].join('\n'));
    // 开源鸣谢文件中的词不应被误报
    fs.writeFileSync(path.join(tmp, 'THIRD_PARTY_NOTICES.md'), 'Derived from OldBrandName under MIT.\n');

    const bad = scanProject({ root: tmp });
    assert.equal(bad.colors['bad.css'], 1);
    assert.equal(bad.curves['bad.css'], 1);
    assert.equal(bad.floatingIslands['bad.css'], 1); // 仅抓 .floating-pill，放行 @nd-allow 与合法浮层
    assert.equal(bad.nestedBorders['bad.css'], 1);
    assert.equal(bad.fakeMorphs['bad.css'], 1);
    assert.equal(bad.intervals['page.js'], 1);
    assert.equal(bad.retiredUsages.length, 1);
    assert.equal(bad.retiredUsages[0].symbol, 'oldBtn');
    assert.equal(bad.forbiddenTerms.length, 0); // 默认不启用 --forbid-terms

    // 启用 --forbid-terms 时，拦截 page.js 但跳过 THIRD_PARTY_NOTICES.md
    const withTerms = scanProject({ root: tmp, forbidTerms: ['OldBrandName'] });
    assert.equal(withTerms.forbiddenTerms.length, 1);
    assert.equal(withTerms.forbiddenTerms[0].file, 'page.js');
    assert.equal(withTerms.forbiddenTerms[0].term, 'OldBrandName');

    // 非 strict 模式：嵌套双框与伪变形出 warnings；strict 模式升格为 failures
    const nonStrict = evaluateReport(bad, {}, { strict: false });
    assert.equal(nonStrict.warnings.length, 2);
    const strictEval = evaluateReport(bad, {}, { strict: true });
    assert.equal(strictEval.warnings.length, 0);
    assert.equal(strictEval.failures.length, nonStrict.failures.length + 2);

    // 3. CLI 回归测试：--json / --forbid-terms / --strict / 本仓通过
    const okJson = execFileSync(process.execPath, [
      path.join(ROOT, 'scripts/check-anti-rot.mjs'),
      '--root', ROOT,
      '--allow', 'tokens/tokens.css',
      '--skip', 'scripts',
      '--strict',
      '--json'
    ], { encoding: 'utf8' });
    const parsedOk = JSON.parse(okJson);
    assert.equal(parsedOk.ok, true);
    assert.deepEqual(parsedOk.failures, []);
    assert.deepEqual(parsedOk.warnings, []);

    let cliFailed = false;
    try {
      execFileSync(process.execPath, [
        path.join(ROOT, 'scripts/check-anti-rot.mjs'),
        '--root', tmp,
        '--forbid-terms', 'OldBrandName',
        '--strict',
        '--json'
      ], { encoding: 'utf8' });
    } catch (err) {
      cliFailed = true;
      const out = JSON.parse(err.stdout);
      assert.equal(out.ok, false);
      assert.ok(out.failures.some(f => f.includes('禁用词回流')));
      assert.ok(out.failures.some(f => f.includes('悬浮孤岛')));
    }
    assert.equal(cliFailed, true);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});
