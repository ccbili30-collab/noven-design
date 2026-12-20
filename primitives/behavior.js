/* Noven Design · 零依赖底层交互原语（输入法保护 / 分离式可靠写入器 / 刚体安全拖动 / 副本导出）
 * 任何前端框架或原生项目均可直接引入，不扫描全局、不偷跑后台任务。 */
(function (root) {
  'use strict';

  // [设计意图] 选字回车归输入法，下一次普通回车立即确认。使用真实组合事件与松键判断，不靠固定延时猜。
  function confirmInput(input, confirm) {
    const scope = new AbortController();
    const config = { capture: true, signal: scope.signal };
    let composing = false, held = false, ending = false, expiry;
    function releaseEnding() { clearTimeout(expiry); ending = false; }

    input.addEventListener('compositionstart', () => { composing = true; releaseEnding(); }, config);
    input.addEventListener('compositionend', () => {
      composing = false;
      releaseEnding();
      ending = true;
      expiry = setTimeout(releaseEnding, 0);
    }, config);
    input.addEventListener('keydown', event => {
      const closing = ending;
      releaseEnding();
      if (event.key !== 'Enter' && event.code !== 'Enter' && event.code !== 'NumpadEnter') return;
      event.stopPropagation();
      const waiting = held;
      held = true;
      if (composing || event.isComposing || event.keyCode === 229) return;
      if (closing) { event.preventDefault(); return; }
      if (event.shiftKey || event.altKey || event.metaKey || event.ctrlKey) return;
      if (event.defaultPrevented) return;
      event.preventDefault();
      if (!waiting && !event.repeat) confirm(event);
    }, config);
    input.addEventListener('keyup', event => {
      releaseEnding();
      if (event.key === 'Enter' || event.code === 'Enter' || event.code === 'NumpadEnter') held = false;
    }, config);
    input.addEventListener('blur', () => { composing = held = false; releaseEnding(); }, config);
    return () => { releaseEnding(); scope.abort(); };
  }

  // [设计意图] 故障隔离写入器：不同维度（如主数据 vs 布局）各自独占实例，按版本确认回执，失败不伪装成功。
  function writer({ initial, save, changed = () => {}, lockOnFailure = false }) {
    const copy = value => structuredClone(value);
    let draft = copy(initial), revision = 0, ack = 0, busy = false, failed = false, stopped = false;
    const state = () => ({
      revision, ack, busy, failed, dirty: revision !== ack,
      locked: stopped || (failed && lockOnFailure),
      phase: failed ? (busy ? 'retrying' : 'failed') : busy ? 'saving' : 'ready'
    });
    const notify = () => { if (!stopped) changed(state()); };
    async function write() {
      if (busy || stopped || revision === ack) return;
      const target = revision, snapshot = copy(draft);
      busy = true;
      notify();
      try {
        const receipt = await save(snapshot, target);
        if (receipt?.revision !== target) throw new Error('写入尚未获得对应版本确认');
        ack = target;
        failed = false;
      } catch {
        failed = true;
      } finally {
        busy = false;
      }
      if (!failed && revision !== ack) return write();
      notify();
    }
    return {
      state,
      read: () => copy(draft),
      set(value) {
        if (state().locked) return false;
        draft = copy(value);
        revision++;
        if (busy || failed) notify(); else void write();
        return true;
      },
      retry() {
        if (!failed || busy || stopped) return false;
        void write();
        return true;
      },
      close() { stopped = true; }
    };
  }

  // [设计意图] 越过阈值才算拖动，取消与失焦干净回位，抬手绝不误触发点击。
  function drag(el, { start, move, finish, cancel, threshold = 5 }) {
    const life = new AbortController();
    const on = (type, fn) => el.addEventListener(type, fn, { signal: life.signal });
    let active, suppress = false;
    function end(abort) {
      if (!active) return;
      const { id, moved, stop } = active;
      active = null;
      stop.abort();
      if (el.hasPointerCapture(id)) el.releasePointerCapture(id);
      suppress = moved || abort;
      if (abort) cancel?.();
      else if (moved) finish?.();
    }
    on('pointerdown', e => {
      if (active || !e.isPrimary || e.button !== 0) return;
      suppress = false;
      if (start?.(e) === false) return;
      const stop = new AbortController();
      active = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: false, stop };
      el.setPointerCapture(e.pointerId);
      window.addEventListener('blur', () => end(true), { signal: stop.signal });
      document.addEventListener('keydown', key => {
        if (key.key === 'Escape') { key.preventDefault(); end(true); }
      }, { capture: true, signal: stop.signal });
    });
    function update(e) {
      if (active?.id !== e.pointerId) return;
      const dx = e.clientX - active.x, dy = e.clientY - active.y;
      if (!active.moved && Math.hypot(dx, dy) < threshold) return;
      active.moved = true;
      move(dx, dy, e);
    }
    on('pointermove', update);
    on('pointerup', e => { if (active?.id === e.pointerId) { update(e); end(false); } });
    for (const type of ['pointercancel', 'lostpointercapture']) {
      on(type, e => { if (e.pointerId === active?.id) end(true); });
    }
    el.addEventListener('click', e => {
      if (suppress && e.detail) { e.preventDefault(); e.stopImmediatePropagation(); }
      suppress = false;
    }, { capture: true, signal: life.signal });
    return () => { end(true); life.abort(); };
  }

  function download(name, contents, mime = 'text/plain;charset=utf-8') {
    const link = document.createElement('a');
    const url = URL.createObjectURL(new Blob([contents], { type: mime }));
    link.href = url;
    link.download = name;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  Object.assign(root, { confirmInput, writer, drag, download });
})(window.NovenDesign = window.NovenDesign || {});
