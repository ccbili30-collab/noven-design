import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import vm from 'node:vm';
import { scanProject } from '../scripts/check-anti-rot.mjs';

const ROOT = path.resolve(import.meta.dirname, '..');

function loadGlobalScript(relPath, sandbox) {
  const code = fs.readFileSync(path.join(ROOT, relPath), 'utf8');
  vm.runInNewContext(code, sandbox, { filename: relPath });
  return sandbox.window.NovenDesign;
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

  // 选字中按回车 -> 必须拦截
  input.dispatch('compositionstart');
  input.dispatch('keydown', makeKey({ isComposing: true }));
  input.dispatch('compositionend');
  input.dispatch('keyup', makeKey());
  assert.equal(confirms, 0);

  // 普通回车 -> 正常触发 1 次
  input.dispatch('keydown', makeKey());
  assert.equal(confirms, 1);

  // 长按重复回车 -> 不得重复触发
  input.dispatch('keydown', makeKey({ repeat: true }));
  assert.equal(confirms, 1);

  detach();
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

test('静态反腐化闸门：自身零违规，且能真实抓出黑户色值、私有曲线、退役符号与空转定时器', () => {
  // 1. 自身项目零违规
  const selfReport = scanProject({ root: ROOT, allow: ['tokens/tokens.css'], skip: ['scripts'] });
  assert.deepEqual(selfReport.colors, {});
  assert.deepEqual(selfReport.curves, {});
  assert.deepEqual(selfReport.intervals, {});
  assert.deepEqual(selfReport.retiredUsages, []);

  // 2. 构造反例证明闸门能真实拦截（防假绿灯）
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'nd-gate-'));
  try {
    fs.writeFileSync(path.join(tmp, 'bad.css'), '.x { color: #ff0000; transition: all .2s cubic-bezier(.1,.2,.3,.4); }\n');
    fs.writeFileSync(path.join(tmp, 'old.js'), '// @replaced-by: newBtn\nexport function oldBtn() {}\n');
    fs.writeFileSync(path.join(tmp, 'page.js'), 'import { oldBtn } from "./old.js";\noldBtn();\nsetInterval(() => {}, 1000);\n');

    const bad = scanProject({ root: tmp });
    assert.equal(bad.colors['bad.css'], 1);
    assert.equal(bad.curves['bad.css'], 1);
    assert.equal(bad.intervals['page.js'], 1);
    assert.equal(bad.retiredUsages.length, 1);
    assert.equal(bad.retiredUsages[0].symbol, 'oldBtn');
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});
