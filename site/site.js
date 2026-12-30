/* Noven Design 开源展示页交互逻辑（全部直接消费 NovenDesign 自身原语，践行大一统） */
(function (ND) {
  'use strict';

  const $ = (sel, root = document) => root.querySelector(sel);
  const el = (tag, cls, text) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined) node.textContent = text;
    return node;
  };

  ND.tips(document.body);

  /* ------------------------------------------------------------
   * 0. 顶栏：跨行业皮肤切换 + 亮暗模式切换
   * ------------------------------------------------------------ */
  const body = document.body;
  const themes = [
    ['neutral', '中性'],
    ['industrial', '工业'],
    ['mint', '晴日'],
    ['paper', '纸墨']
  ];
  $('#theme-switcher').append(
    ND.options('切换行业皮肤', themes, 'neutral', value => {
      body.dataset.theme = value;
    })
  );

  const modeBtn = ND.button('切换到暗色模式', () => {
    const dark = body.dataset.mode === 'dark';
    body.dataset.mode = dark ? 'light' : 'dark';
    modeBtn.replaceChildren(ND.icons.create(dark ? 'moon' : 'sun'));
    modeBtn.setAttribute('aria-label', dark ? '切换到暗色模式' : '切换到亮色模式');
  }, { icon: 'moon', symbol: true, kind: 'outline' });
  $('#mode-toggle').append(modeBtn);

  /* ------------------------------------------------------------
   * 1. 七条底层原则（精炼、可扫读、按需展开）
   * ------------------------------------------------------------ */
  const AXIOMS = [
    {
      num: '01', span: 6, tag: '打磨观', title: '雨天大堂的大理石砖',
      thesis: '晴天的大理石和地毯都好看；穿湿鞋走进雨天的大堂，才听见鞋底打滑的声音。',
      essence: '静态截图只证明第一眼好看，不证明每天用不烦。真正决定品质的是最高频、最恶劣的真实路径：长标题、慢响应、窄视窗、连续操作十次、手滑点偏与半途反悔。在用户抱怨前，自己先穿湿鞋走完最不顺的路。',
      floor: '绝不以单张理想态截图定稿；每次交付必须走通极端态、连续操作与失败回退。',
      demo: '#demo-fault'
    },
    {
      num: '02', span: 6, tag: '架构铁律', title: '大一统，向上革命',
      thesis: '同一件事全站只认一套中央实现；但统一不是向下迁就，而是把更好的局部解提拔进中央、淘汰旧路。',
      essence: '大一统（零黑户）要求色值、动效曲线、控件与命令收口到中央真源，杜绝局部私写野接口；向上革命（用优替劣）要求局部磨出更优方案时直接升格进中央取代旧实现，全站共享进化，绝不新旧双轨并存。',
      floor: '中央底座持续进化，业务层零私写；被替代的旧实现限时清退或由自动闸门拦截。',
      demo: '#adopt'
    },
    {
      num: '03', span: 4, tag: '数据边界', title: '本体、视图与状态分离',
      thesis: '同一份本体数据可以投影出无限种物理隐喻——但动视图不能毁本体，撤入口不能删原件。',
      essence: '先划清本体（稳定身份与数据）、入口（引用）、视图摆放（位置与物理体系）、运行态（草稿与进度）四层边界。无论软件长成画布、时间轴、节点图还是表格，物理体系都能自由生长且不失控。',
      floor: '复制建新本体；引用共用本体但独立排版；删除视图入口绝不误删本体。',
      demo: '#adopt', demoLabel: '看分层架构'
    },
    {
      num: '04', span: 4, tag: '交互物理', title: '刚体锚点与直觉物理',
      thesis: '手底下的点击落点必须稳如锚定；动效只交代空间方向与因果去向，绝不为表演而晃动。',
      essence: '把负责命中的外框固定在原地，只让内部视觉表达反馈，绝不在悬停时放大整颗按钮挤歪邻居。拖动零延迟跟手，越过阈值才算拖动；上下走纵轴、平级走横轴、进出走深浅；空闲时彻底停摆。',
      floor: '命中热区与视觉形变解耦；流程不依赖动画结束回调；尊重系统减弱动态效果。',
      demo: '#demo-rigid'
    },
    {
      num: '05', span: 4, tag: '真实与容错', title: '所见即真实，故障必隔离',
      thesis: '界面显示的状态必须等于真实世界的结果；一处写入失败，绝不拖垮整条工作流。',
      essence: '点击、受理、落盘、重开可读是四件不同的事，做到哪步就只报哪步；无数据时诚实留空，零假占位与假开关。主数据与布局等辅助状态分通道写入，辅助失败时就地提示重试与导出，不拦主工作。',
      floor: '按版本号确认写入、拒绝旧回执覆盖；任何失败都保住输入与导出退路。',
      demo: '#demo-fault'
    },
    {
      num: '06', span: 6, tag: '视觉秩序', title: '注意力稀缺，克制即秩序',
      thesis: '人类带宽极其有限。能用结果和层级说清的事不堆文字，能收进菜单的低频动作不抢主视线。',
      essence: '色彩是权重分配而非装饰——大面积留给安静底面，强调色只给此刻最关键的下一步，去色后层级依然成立。菜单外同一排常驻图标不超过 3 个（“更多”计入），危险动作保留最短文字并远离主操作。',
      floor: '去色后层次清晰；纯图标必带可读名称与足够热区；同屏零重复按钮。',
      demo: '#demo-toolbar'
    },
    {
      num: '07', span: 6, tag: '人的控制权', title: '控制权留给人，输入零打断',
      thesis: '正在输入的字、留下的空白、未发的草稿与当前焦点，都是人的劳动成果，系统无权打断。',
      essence: '输入法选字的回车归选字，绝不误触发提交、改名或关闭。切换视图、窗口缩放或后台任务完成时绝不抢夺键盘焦点；自动建议先给差异预览，允许局部采纳与一键撤回。',
      floor: '所有输入统一接入输入法组合保护；后台更新禁抢焦点；一步可撤不弹确认窗。',
      demo: '#demo-ime'
    }
  ];

  const axiomsGrid = $('#axioms-grid');
  let allExpanded = false;
  const detailNodes = [];

  AXIOMS.forEach(item => {
    const card = el('article', 'nd-axiom');
    card.dataset.span = String(item.span);

    const top = el('div', 'nd-axiom-top');
    top.append(el('span', 'nd-axiom-num', item.num), el('span', 'nd-axiom-tag', item.tag));

    const h3 = el('h3', '', item.title);
    const thesis = el('p', 'nd-axiom-thesis', item.thesis);

    const detail = el('div', 'nd-axiom-detail');
    detail.hidden = true;
    detail.append(el('p', '', item.essence));
    const floor = el('p', 'nd-axiom-floor');
    floor.innerHTML = '<strong>底线：</strong>' + item.floor;
    detail.append(floor);
    detailNodes.push({ detail });

    const foot = el('div', 'nd-axiom-foot');
    const toggleBtn = ND.button('展开本质', () => {
      const open = detail.hidden;
      detail.hidden = !open;
      toggleBtn.textContent = open ? '收起' : '展开本质';
      toggleBtn.setAttribute('aria-expanded', String(open));
    }, { kind: 'outline' });
    toggleBtn.style.minHeight = '28px';
    toggleBtn.style.padding = '3px 10px';
    toggleBtn.style.fontSize = 'var(--nd-text-xs)';
    toggleBtn.setAttribute('aria-expanded', 'false');
    detailNodes[detailNodes.length - 1].btn = toggleBtn;

    foot.append(toggleBtn);
    if (item.demo) {
      const jump = el('a', 'nd-link-inline', item.demoLabel || '看活体对比');
      jump.href = item.demo;
      jump.append(ND.icons.create('next', { size: 13 }));
      foot.append(jump);
    }

    card.append(top, h3, thesis, detail, foot);
    axiomsGrid.append(card);
  });

  const expandAllBtn = ND.button('展开全部细则', () => {
    allExpanded = !allExpanded;
    detailNodes.forEach(({ detail, btn }) => {
      detail.hidden = !allExpanded;
      btn.textContent = allExpanded ? '收起' : '展开本质';
      btn.setAttribute('aria-expanded', String(allExpanded));
    });
    expandAllBtn.textContent = allExpanded ? '全部收起' : '展开全部细则';
  }, { kind: 'outline' });
  $('#principles-actions').append(expandAllBtn);

  /* ------------------------------------------------------------
   * 2. 四个一眼懂的活体正反例对比
   * ------------------------------------------------------------ */
  const demosMount = $('#demos-mount');

  function createDemoCard(id, num, title, hint, headExtra) {
    const card = el('section', 'nd-demo-card');
    card.id = id;
    const head = el('div', 'nd-demo-head');
    const titleWrap = el('div', 'nd-demo-title');
    titleWrap.append(el('span', 'nd-axiom-num', num), el('h3', '', title), el('span', 'nd-demo-hint', hint));
    head.append(titleWrap);
    if (headExtra) head.append(headExtra);
    const compare = el('div', 'nd-compare');
    card.append(head, compare);
    demosMount.append(card);
    return compare;
  }

  function createPane(parent, good, badgeText, noteText) {
    const pane = el('div', 'nd-pane');
    const badge = el('span', 'nd-pane-badge', (good ? '✓ ' : '✗ ') + badgeText);
    badge.dataset.tone = good ? 'good' : 'bad';
    const stage = el('div', 'nd-stage');
    const note = el('p', 'nd-pane-note', noteText);
    pane.append(badge, stage, note);
    parent.append(pane);
    return stage;
  }

  // --- 实验 1：刚体锚点 ---
  let xrayOn = false;
  const xrayBtn = ND.button('透视点击热区', () => {
    xrayOn = !xrayOn;
    rigidCompare.classList.toggle('nd-xray', xrayOn);
    xrayBtn.setAttribute('aria-pressed', String(xrayOn));
  }, { icon: 'geometry', kind: 'outline' });
  xrayBtn.setAttribute('aria-pressed', 'false');

  const rigidCompare = createDemoCard(
    'demo-rigid', '原则 04', '刚体锚点：手底下的目标绝不逃跑',
    '把鼠标移到按钮下沿，连续点三次试试', xrayBtn
  );

  // 反例：按钮自己位移+撑宽
  const badRigidStage = createPane(
    rigidCompare, false, '反例 · 悬停放大与挤位',
    '悬停时整颗按钮上浮并变宽，下边缘会反复离开指针导致抖动，右侧相邻按钮也被硬挤跑。'
  );
  let badClicks = 0;
  const badRow = el('div', 'nd-anchor-row');
  const badBtn1 = el('button', 'bad-jitter-btn', '启动校准');
  badBtn1.type = 'button';
  const badBtn2 = el('button', 'bad-jitter-btn', '导出日志');
  badBtn2.type = 'button';
  const badStat = el('div', 'nd-stat-pill');
  badStat.innerHTML = '<span>悬停观察右侧按钮位置变化</span><span>点击次数: 0</span>';
  const countBad = () => {
    badClicks++;
    badStat.lastElementChild.textContent = '点击次数: ' + badClicks;
  };
  badBtn1.addEventListener('click', countBad);
  badBtn2.addEventListener('click', countBad);
  badRow.append(badBtn1, badBtn2);
  badRigidStage.append(badRow, badStat);

  // 正例：刚体外框 + 内部视觉层
  const goodRigidStage = createPane(
    rigidCompare, true, 'Noven Design · 外框钉死，内层反馈',
    '点击热区外框纹丝不动，邻居零位移。只由内部色面与指示点给出克制反馈，连点十次不用重新瞄准。'
  );
  let goodClicks = 0;
  const goodRow = el('div', 'nd-anchor-row');
  const makeRigid = label => {
    const b = el('button', 'nd-rigid-btn');
    b.type = 'button';
    const face = el('span', 'nd-rigid-face');
    face.append(el('span', 'nd-rigid-indicator'), document.createTextNode(label));
    b.append(face);
    b.addEventListener('click', () => {
      goodClicks++;
      goodStat.lastElementChild.textContent = '点击次数: ' + goodClicks;
    });
    return b;
  };
  const goodStat = el('div', 'nd-stat-pill');
  goodStat.innerHTML = '<span>开启“透视点击热区”可见虚线锚框</span><span>点击次数: 0</span>';
  goodRow.append(makeRigid('启动校准'), makeRigid('导出日志'));
  goodRigidStage.append(goodRow, goodStat);

  // --- 实验 2：输入法选字回车保护 ---
  const imeSimBtn = ND.button('模拟中文选字按回车', () => simulateIme(), { icon: 'keyboard', kind: 'outline' });
  const imeCompare = createDemoCard(
    'demo-ime', '原则 07', '输入法保护：选字的回车归选字',
    '点击“模拟中文选字按回车”，或直接用中文输入法打字选词', imeSimBtn
  );

  // 反例：裸听 keydown Enter
  const badImeStage = createPane(
    imeCompare, false, '反例 · 直接监听 Enter 提交',
    '未检查 isComposing 与收尾态，中文选字刚按回车就直接把半截拼音或未完成内容提交了。'
  );
  const badImeInput = el('input', 'nd-input');
  badImeInput.value = '主控节点';
  badImeInput.setAttribute('aria-label', '反例节点名输入框');
  let badSubmits = 0;
  const badImeLog = el('div', 'nd-log-strip', '等待输入…');
  badImeInput.addEventListener('keydown', e => {
    if (e.key === 'Enter') {
      badSubmits++;
      badImeLog.dataset.state = 'err';
      badImeLog.textContent = `误提交第 ${badSubmits} 次：“${badImeInput.value}”`;
    }
  });
  badImeStage.append(badImeInput, badImeLog);

  // 正例：NovenDesign.confirmInput
  const goodImeStage = createPane(
    imeCompare, true, 'Noven Design · confirmInput 原语',
    '选字期间回车只上屏候选字，绝不误发；松手后再按一次普通回车才真正确认。'
  );
  const goodImeInput = el('input', 'nd-input');
  goodImeInput.value = '主控节点';
  goodImeInput.setAttribute('aria-label', '正例节点名输入框');
  let goodSubmits = 0;
  const goodImeLog = el('div', 'nd-log-strip', '等待输入…');
  ND.confirmInput(goodImeInput, () => {
    goodSubmits++;
    goodImeLog.dataset.state = 'ok';
    goodImeLog.textContent = `正常确认第 ${goodSubmits} 次：“${goodImeInput.value}”`;
  });
  goodImeStage.append(goodImeInput, goodImeLog);

  function simulateIme() {
    [badImeInput, goodImeInput].forEach((inp, idx) => {
      inp.value = 'zhu kong';
      inp.dispatchEvent(new CompositionEvent('compositionstart', { bubbles: true }));
      inp.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', code: 'Enter', isComposing: true, bubbles: true, cancelable: true }));
      inp.value = '主控阀门-02';
      inp.dispatchEvent(new CompositionEvent('compositionend', { bubbles: true }));
      inp.dispatchEvent(new KeyboardEvent('keyup', { key: 'Enter', code: 'Enter', bubbles: true }));
      if (idx === 1) {
        goodImeLog.dataset.state = 'ok';
        goodImeLog.textContent = '已上屏“主控阀门-02”，零误提交（再按回车才确认）';
      }
    });
    goodImeInput.focus();
  }

  // --- 实验 3：故障隔离与真实回执 ---
  const faultTrigger = ND.button('模拟布局写入失败', () => triggerLayoutFault(), { icon: 'alert', kind: 'outline' });
  const faultCompare = createDemoCard(
    'demo-fault', '原则 05', '故障隔离：布局存不上，主数据照常写',
    '点击“模拟布局写入失败”，再试着修改“核心参数”', faultTrigger
  );

  // 反例：整页锁死+英文报错
  const badFaultStage = createPane(
    faultCompare, false, '反例 · 单点故障锁死整页',
    '非核心的视图布局保存失败，直接弹出阻断层并吐出原始报错码，打断用户修改核心参数。'
  );
  const badMiniApp = el('div', 'nd-mini-app');
  const badSide = el('div', 'nd-mini-side');
  badSide.append(el('div', 'nd-mini-label', '视图布局'), el('span', 'nd-pane-note', '侧栏宽度: 260px'));
  const badMain = el('div', 'nd-mini-main');
  const badParam = el('input', 'nd-input');
  badParam.value = '告警阈值: 85.0 °C';
  badParam.setAttribute('aria-label', '反例核心参数');
  badMain.append(el('div', 'nd-mini-label', '核心参数'), badParam);
  const badMask = el('div', 'nd-block-mask');
  badMask.hidden = true;
  const badDialog = el('div', 'nd-block-dialog');
  badDialog.innerHTML = '<strong style="font-size:13px">保存失败</strong><code>Error 500: ECONNRESET layout_pref_write_failed</code>';
  const badCloseMask = ND.button('刷新并放弃修改', () => {
    badMask.hidden = true;
    badParam.value = '告警阈值: 85.0 °C';
  }, { kind: 'outline' });
  badDialog.append(badCloseMask);
  badMask.append(badDialog);
  badMiniApp.append(badSide, badMain);
  badFaultStage.append(badMiniApp, badMask);

  // 正例：双通道 writer 原语
  const goodFaultStage = createPane(
    faultCompare, true, 'Noven Design · 双通道 writer 故障隔离',
    '视图布局失败后仅就地提示、支持重试或导出副本；核心参数走独立写入通道，照常编辑与确认落盘。'
  );
  let failNextLayout = false;
  const layoutWriter = ND.writer({
    initial: 260,
    lockOnFailure: true,
    async save(_val, rev) {
      await new Promise(r => setTimeout(r, 320));
      if (failNextLayout) {
        failNextLayout = false;
        throw new Error('布局存储暂不可用');
      }
      return { revision: rev };
    },
    changed: renderFaultGood
  });
  const paramWriter = ND.writer({
    initial: '告警阈值: 85.0 °C',
    async save(_val, rev) {
      await new Promise(r => setTimeout(r, 180));
      return { revision: rev };
    },
    changed: renderFaultGood
  });

  const goodAlert = el('div', 'nd-alert');
  goodAlert.hidden = true;
  const goodAlertText = el('span', '', '布局未保存');
  goodAlertText.style.flex = '1 1 110px';
  const retryBtn = ND.button('重试', () => layoutWriter.retry(), { icon: 'reset', kind: 'outline' });
  const exportBtn = ND.button('导出布局', () => ND.download('layout-backup.json', JSON.stringify({ sideWidth: layoutWriter.read() }, null, 2), 'application/json'), { icon: 'download' });
  goodAlert.append(goodAlertText, retryBtn, exportBtn);

  const goodMiniApp = el('div', 'nd-mini-app');
  const goodSide = el('div', 'nd-mini-side');
  const sideVal = el('span', 'nd-pane-note', '宽度: 260px');
  const toggleWidthBtn = ND.button('切换列宽', () => {
    layoutWriter.set(layoutWriter.read() === 260 ? 320 : 260);
  }, { kind: 'outline' });
  toggleWidthBtn.style.fontSize = 'var(--nd-text-xs)';
  toggleWidthBtn.style.minHeight = '28px';
  goodSide.append(el('div', 'nd-mini-label', '视图布局'), sideVal, toggleWidthBtn);

  const goodMain = el('div', 'nd-mini-main');
  const paramHead = el('div', 'nd-mini-label');
  const paramBadge = el('span', '', '已同步 v0');
  paramHead.append(el('span', '', '核心参数（独立保存）'), paramBadge);
  const goodParam = el('input', 'nd-input');
  goodParam.value = paramWriter.read();
  goodParam.setAttribute('aria-label', '正例核心参数');
  goodParam.addEventListener('input', () => paramWriter.set(goodParam.value));
  goodMain.append(paramHead, goodParam);

  goodMiniApp.append(goodSide, goodMain);
  goodFaultStage.append(goodAlert, goodMiniApp);

  function renderFaultGood() {
    const l = layoutWriter.state();
    const p = paramWriter.state();
    sideVal.textContent = `宽度: ${layoutWriter.read()}px`;
    if (l.busy) sideVal.textContent += ' (保存中)';
    else if (l.failed) sideVal.textContent += ' (未保存)';
    goodAlert.hidden = !l.failed;
    goodAlertText.textContent = l.busy ? '正在重试布局保存…' : '布局未保存（不影响核心参数）';
    retryBtn.disabled = l.busy;
    toggleWidthBtn.disabled = l.locked || l.busy;
    paramBadge.textContent = p.busy ? '保存中…' : `已落盘 v${p.ack}`;
    paramBadge.style.color = p.busy ? 'var(--nd-muted)' : 'var(--nd-ok)';
  }
  renderFaultGood();

  function triggerLayoutFault() {
    badMask.hidden = false;
    failNextLayout = true;
    layoutWriter.set(layoutWriter.read() === 260 ? 320 : 260);
  }

  // --- 实验 4：工具条 3 图标上限 ---
  const toolbarCompare = createDemoCard(
    'demo-toolbar', '原则 06', '符号克制：菜单外每排最多 3 个图标',
    '右侧直接调用 NovenDesign.toolbar 原语，点开“···”看危险项隔离'
  );

  const badTbStage = createPane(
    toolbarCompare, false, '反例 · 6 个图标硬塞一排',
    '低频与危险操作全部裸露挤在一起，标题被压成省略号，用户极易在相邻图标间误点删除。'
  );
  const badRowItem = el('div', 'nd-item-row');
  badRowItem.append(el('span', 'nd-item-name', '2026-Q4 温控主回路配置文件.yaml'));
  const badCrowded = el('div', 'bad-crowded-tools');
  const badFeed = el('div', 'nd-log-strip', '试着辨认上面 6 个图标各自代表什么');
  [
    ['edit', '重命名'], ['pin', '固定'], ['copy', '复制'],
    ['download', '下载'], ['link', '引用'], ['trash', '删除（危险）', true]
  ].forEach(([ic, lbl, danger]) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('aria-label', lbl);
    if (danger) b.dataset.danger = '';
    b.append(ND.icons.create(ic, { size: 15 }));
    b.addEventListener('click', () => {
      badFeed.dataset.state = danger ? 'err' : '';
      badFeed.textContent = danger ? '误触危险操作：直接执行了删除！' : `触发了：${lbl}`;
    });
    badCrowded.append(b);
  });
  badRowItem.append(badCrowded);
  badTbStage.append(badRowItem, badFeed);

  const goodTbStage = createPane(
    toolbarCompare, true, 'Noven Design · toolbar 自动收口',
    '高频 2 项直达 + “···”计入上限（共 3 枚）；低频项与危险删除自动收进带分隔线和明确文字的菜单。'
  );
  const goodRowItem = el('div', 'nd-item-row');
  goodRowItem.append(el('span', 'nd-item-name', '2026-Q4 温控主回路配置文件.yaml'));
  const goodFeed = el('div', 'nd-log-strip', '常驻仅保留 3 个图标，点击“···”查看完整菜单');
  const tb = ND.toolbar('文件操作', [
    { icon: 'edit', label: '重命名', run: () => { goodFeed.dataset.state = 'ok'; goodFeed.textContent = '高频直达：重命名'; } },
    { icon: 'pin', label: '固定在顶部', run: () => { goodFeed.dataset.state = 'ok'; goodFeed.textContent = '高频直达：已固定'; } },
    { icon: 'copy', label: '复制独立副本', run: () => { goodFeed.dataset.state = 'ok'; goodFeed.textContent = '菜单执行：复制独立副本'; } },
    { icon: 'download', label: '导出配置', run: () => { goodFeed.dataset.state = 'ok'; goodFeed.textContent = '菜单执行：导出配置'; } },
    { icon: 'trash', label: '移至废纸篓', kind: 'danger', run: () => { goodFeed.dataset.state = 'err'; goodFeed.textContent = '受保护菜单执行：移至废纸篓（可还原）'; } }
  ]);
  goodRowItem.append(tb);
  goodTbStage.append(goodRowItem, goodFeed);

  // --- 实验 5：开合锚点不位移与二次点击必收回 (ToggleAnchor + FocusRestore) ---
  const anchorInspectBtn = ND.button('运行锚点体检', () => runAnchorCheck(), { icon: 'inspect', kind: 'outline' });
  const anchorCompare = createDemoCard(
    'demo-toggle-anchor', 'v0.2 槽位', '开合锚点：坐标恒定 0px，二次点击必收回',
    '先点左/右侧菜单按钮展开，再原地连点第二次或按 Esc 试试', anchorInspectBtn
  );

  // 反例：按钮随抽屉跑偏，且不响应 Esc
  const badAnchorStage = createPane(
    anchorCompare, false, '反例 · 展开后按钮飘走（Δx > 100px）',
    '展开后触发按钮被推到抽屉右端，用户原地二次点击会点空；按 Esc 或点击外部也无法收回。'
  );
  badAnchorStage.dataset.ndInspectIgnore = '';
  const badShiftShell = el('div', 'bad-shift-shell');
  const badShiftBar = el('div', 'bad-shift-bar');
  const badShiftTitle = el('span', 'nd-pane-note', '导航抽屉');
  badShiftTitle.hidden = true;
  const badShiftLog = el('div', 'nd-log-strip', '点击按钮测量主轴偏移…');
  const badShiftBtn = ND.button('展开反例侧栏', () => {
    const before = badShiftBtn.getBoundingClientRect();
    const nextOpen = badShiftBar.dataset.open !== 'true';
    badShiftBar.dataset.open = String(nextOpen);
    badShiftTitle.hidden = !nextOpen;
    badShiftBtn.setAttribute('aria-expanded', String(nextOpen));
    requestAnimationFrame(() => {
      const after = badShiftBtn.getBoundingClientRect();
      const dx = Math.round((after.left - before.left) * 10) / 10;
      badShiftLog.dataset.state = Math.abs(dx) > 1 ? 'err' : '';
      badShiftLog.textContent = nextOpen
        ? `按钮已漂移 Δx = ${dx >= 0 ? '+' : ''}${dx}px（原地二次点击落空）`
        : '已手动收起（仍依赖重新瞄准）';
    });
  }, { icon: 'panel', symbol: true, kind: 'outline' });
  badShiftBtn.setAttribute('aria-expanded', 'false');
  badShiftBar.append(badShiftTitle, badShiftBtn);
  const badShiftBody = el('div', 'nd-shell-mini-body');
  badShiftBody.append(el('span', '', '核心工作面（抽屉顶跑了锚点）'), badShiftLog);
  badShiftShell.append(badShiftBar, badShiftBody);
  badAnchorStage.append(badShiftShell);

  // 正例：固定主轴骨架 + ToggleAnchor + FocusRestore
  const goodAnchorStage = createPane(
    anchorCompare, true, 'Noven Design · ToggleAnchor + Fixed Rail',
    '锚点按钮钉死在固定主轴（Δx = 0px, Δy = 0px），二次点击原地必收回，支持 Esc / 点外收回并自动归还焦点。'
  );
  const goodShell = el('div', 'nd-shell-mini');
  const goodRail = el('div', 'nd-shell-mini-rail');
  goodRail.dataset.ndSlot = 'rail';
  const goodDrawer = el('div', 'nd-shell-mini-drawer');
  goodDrawer.id = 'demo-good-drawer';
  goodDrawer.hidden = true;
  goodDrawer.append(
    el('strong', '', '工作区大纲'),
    el('span', 'nd-pane-note', '· 主回路参数'),
    el('span', 'nd-pane-note', '· 校准轨迹')
  );
  const goodShiftLog = el('div', 'nd-log-strip', '主轴偏移：Δx = 0px, Δy = 0px');
  const goodAnchorBtn = ND.button('展开侧栏大纲', null, { icon: 'panel', symbol: true, kind: 'outline' });
  const goodAnchorCtl = ND.ToggleAnchor(goodAnchorBtn, goodDrawer, {
    onChange(open, info) {
      queueMicrotask(() => {
        const s = goodAnchorCtl.lastShift();
        goodShiftLog.dataset.state = s.drifted ? 'err' : 'ok';
        goodShiftLog.textContent = `${open ? '已展开' : '已收回（' + info.reason + '）'} · 锚点位移 Δx=${s.dx}px, Δy=${s.dy}px`;
      });
    }
  });
  goodRail.append(goodAnchorBtn);
  const goodShellRight = el('div', '');
  goodShellRight.style.display = 'flex';
  goodShellRight.style.minWidth = '0';
  const goodShellBody = el('div', 'nd-shell-mini-body');
  goodShellBody.style.flex = '1';
  goodShellBody.append(el('span', '', '核心工作面 · 零悬浮孤岛'), goodShiftLog);
  goodShellRight.append(goodDrawer, goodShellBody);
  goodShell.append(goodRail, goodShellRight);
  goodAnchorStage.append(goodShell);

  function runAnchorCheck() {
    if (!ND.inspect?.checkAnchorShift) return;
    const shiftRes = ND.inspect.checkAnchorShift(goodAnchorBtn);
    const revRes = ND.inspect.checkToggleReversible(goodAnchorBtn, { panel: goodDrawer });
    goodShiftLog.dataset.state = shiftRes.ok && revRes.ok ? 'ok' : 'err';
    goodShiftLog.textContent = shiftRes.ok && revRes.ok
      ? `体检通过：位移 ${shiftRes.maxDelta}px ≤ 1px · 二次点击完全可逆`
      : `体检报红：位移 ${shiftRes.maxDelta}px · 可逆=${revRes.ok}`;
  }

  // --- 实验 6：共享几何变形契约 (morph.js: list / swap / depth / flip) ---
  const morphCompare = createDemoCard(
    'demo-morph', 'v0.2 变形', '共享几何变形：list / swap / depth / flip',
    '所有转场共享真实边界并自动遵守系统“减弱动态效果”'
  );

  // 左半：list + swap
  const morphAxisStage = createPane(
    morphCompare, true, 'Noven Design · list（纵轴）与 swap（横轴）',
    '纵轴用于列表重排/增删，横轴用于同级槽位换位；通过 FLIP 测量真实起止矩形，不做无因果弹跳。'
  );
  const axisBar = el('div', 'nd-morph-toolbar');
  const morphList = el('div', 'nd-morph-list');
  ['A · 压力传感器节点', 'B · 主温控回路', 'C · 校准基准表'].forEach(label => {
    const row = el('div', 'nd-morph-row');
    row.append(el('span', '', label), el('span', 'nd-pane-note', '纵轴项'));
    morphList.append(row);
  });
  let listSeq = 1;
  const reverseListBtn = ND.button('纵轴重排', () => {
    ND.morph.list(morphList, () => {
      const nodes = [...morphList.children].reverse();
      morphList.replaceChildren(...nodes);
    });
  }, { icon: 'motion', kind: 'outline' });
  const addListBtn = ND.button('插入新项', () => {
    ND.morph.list(morphList, () => {
      if (morphList.children.length >= 4) morphList.lastElementChild.remove();
      const row = el('div', 'nd-morph-row');
      row.append(el('span', '', `N${listSeq++} · 原位新增记录`), el('span', 'nd-pane-note', '新入场'));
      morphList.prepend(row);
    });
  }, { icon: 'plus', kind: 'outline' });

  const swapTrack = el('div', 'nd-morph-swap-track');
  const slotA = el('div', 'nd-morph-slot-card');
  slotA.dataset.ndMorphKey = 'slot-a';
  slotA.append(el('span', '', '槽位 α · 参数视图'), el('span', 'nd-pane-note', '左'));
  const slotB = el('div', 'nd-morph-slot-card');
  slotB.dataset.ndMorphKey = 'slot-b';
  slotB.append(el('span', '', '槽位 β · 波形视图'), el('span', 'nd-pane-note', '右'));
  swapTrack.append(slotA, slotB);

  const swapBtn = ND.button('横轴换位', () => {
    ND.morph.swap(swapTrack, () => {
      const [first, second] = [...swapTrack.children];
      swapTrack.append(first);
      second.lastElementChild.textContent = '左';
      first.lastElementChild.textContent = '右';
    });
  }, { icon: 'move', kind: 'outline' });

  axisBar.append(reverseListBtn, addListBtn, swapBtn);
  morphAxisStage.append(axisBar, morphList, swapTrack);

  // 右半：depth + flip
  const morphDepthStage = createPane(
    morphCompare, true, 'Noven Design · depth（纵深展开）与 flip（铭牌翻牌）',
    '对象展开成编辑态时共享前后真实几何矩形，绝不用“旧元素隐藏 + 新元素独立缩放淡入”冒充连续变形。'
  );
  const depthHead = el('div', 'nd-morph-toolbar');
  const plaque = el('span', 'nd-plaque', '状态 · 就绪');
  let plaqueActive = false;
  const flipBtn = ND.button('铭牌翻牌', () => {
    plaqueActive = !plaqueActive;
    ND.morph.flip(plaque, () => {
      plaque.textContent = plaqueActive ? '状态 · 校核中' : '状态 · 就绪';
    });
  }, { icon: 'reset', kind: 'outline' });

  const depthCard = el('div', 'nd-depth-card');
  const depthCardHead = el('div', 'nd-mini-label');
  depthCardHead.append(el('span', '', '原位对象卡片（depth 连续变形）'));
  const depthSummary = el('span', 'nd-pane-note', '紧凑摘要：点击“纵深展开”体验共享几何连续过渡。');
  const depthEditor = el('textarea', 'nd-input');
  depthEditor.hidden = true;
  depthEditor.value = '已从原位卡片纵深展开为编辑器：共享同一几何起点与终点，关闭时原路收拢。';
  depthEditor.setAttribute('aria-label', '原位纵深展开编辑器');

  let depthOpen = false;
  const depthBtn = ND.button('纵深展开', () => {
    depthOpen = !depthOpen;
    ND.morph.depth(depthCard, () => {
      depthCard.dataset.expanded = String(depthOpen);
      depthEditor.hidden = !depthOpen;
      depthSummary.hidden = depthOpen;
      depthBtn.replaceChildren(ND.icons.create('expand'), document.createTextNode(depthOpen ? '原路收拢' : '纵深展开'));
      depthBtn.setAttribute('aria-expanded', String(depthOpen));
    });
  }, { icon: 'expand', kind: 'outline' });
  depthBtn.setAttribute('aria-expanded', 'false');
  depthCard.append(depthCardHead, depthSummary, depthEditor);
  depthHead.append(depthBtn, flipBtn, plaque);
  morphDepthStage.append(depthHead, depthCard);

  // --- 实验 7：用户焦点锁 (UserFocusLock) 与三层表达分流 ---
  const bgTriggerBtn = ND.button('模拟后台任务完成', () => triggerBackgroundEvent(), { icon: 'sparkle', kind: 'outline' });
  const lockCompare = createDemoCard(
    'demo-focus-lock', 'v0.2 焦点锁', '用户焦点锁：后台事件禁抢焦点，只发轻通知',
    '先点击右侧输入框开始编辑，再点击右上“模拟后台任务完成”对比差异', bgTriggerBtn
  );

  // 反例：后台完成直接抢走焦点
  const badLockStage = createPane(
    lockCompare, false, '反例 · 后台直接抢焦点切走视窗',
    '用户正在打字时，后台事件直接调用 focus() 把光标拉到通知按钮，键盘继续输入立刻误触发。'
  );
  const badLockInput = el('input', 'nd-input');
  badLockInput.value = '正在编写关键校准说明…';
  badLockInput.setAttribute('aria-label', '反例正在编辑的输入框');
  const badHijackBtn = ND.button('后台结果（会抢焦点）', () => {
    badLockLog.textContent = '误点到了被抢走焦点的后台按钮';
  }, { kind: 'outline' });
  badHijackBtn.style.alignSelf = 'flex-start';
  const badLockLog = el('div', 'nd-log-strip', '等待后台事件…');
  badLockStage.append(badLockInput, badHijackBtn, badLockLog);

  // 正例：UserFocusLock 守护工作区焦点，旁路转轻预警条
  const goodLockStage = createPane(
    lockCompare, true, 'Noven Design · UserFocusLock + Bottom Dock 轻预警',
    '用户聚焦输入区自动加锁；后台请求被 guard() 拦截并分流为底部轻量提醒，光标与输入零打断。'
  );
  const lockStatusRow = el('div', 'nd-mini-label');
  const lockBadge = el('span', 'nd-lock-badge', '未加锁 · 空闲');
  lockStatusRow.append(el('span', '', '受保护工作区'), lockBadge);

  const goodLockInput = el('input', 'nd-input');
  goodLockInput.value = '正在编写关键校准说明…';
  goodLockInput.setAttribute('aria-label', '正例受焦点锁保护的输入框');

  const dockNotice = el('div', 'nd-notice-strip');
  dockNotice.dataset.ndSlot = 'dock';
  const dockText = el('span', '', 'Bottom Dock 状态条：就绪（无打断）');
  dockNotice.append(dockText);

  let blockedCount = 0;
  const focusLock = ND.UserFocusLock({
    onLockChange(st) {
      lockBadge.dataset.locked = String(st.locked);
      lockBadge.textContent = st.locked ? `已加锁 · ${st.current.owner}` : '未加锁 · 空闲';
    },
    onNotify(notice) {
      blockedCount++;
      dockText.textContent = `轻预警 #${blockedCount}：${notice.message}`;
    }
  });
  focusLock.bindElement(goodLockInput, '参数编辑区');
  goodLockStage.append(lockStatusRow, goodLockInput, dockNotice);

  function triggerBackgroundEvent() {
    // 左侧反例：若用户未先点右侧，也展示直接抢焦点的破坏行为
    const wasInGood = document.activeElement === goodLockInput;
    badLockLog.dataset.state = 'err';
    badLockLog.textContent = '后台完成！已强行抢走焦点到“后台结果”按钮';
    if (!wasInGood) badHijackBtn.focus({ preventScroll: true });

    // 右侧正例：若用户聚焦在右侧或点“模拟”前激活过焦点锁，则保护之（为便于点击右上按钮体验，模拟用户处于编辑态）
    let tempHandle = null;
    if (!focusLock.isLocked()) {
      goodLockInput.focus({ preventScroll: true });
      tempHandle = focusLock.acquire('参数编辑区', { reason: 'editing' });
    }
    focusLock.guard(
      () => { dockText.textContent = '空闲态：后台直接打开了结果面板'; },
      { source: '后台同步任务', message: '同步已完成（已由 UserFocusLock 转为底部轻提醒，未打断编辑）' }
    );
    if (tempHandle) {
      setTimeout(() => {
        if (document.activeElement !== goodLockInput) tempHandle.release();
      }, 0);
    }
  }

  /* ------------------------------------------------------------
   * 3. 个人可扩展 SVG 图标库（检索 / 光学标尺 / 复制 / 现场试加新图标）
   * ------------------------------------------------------------ */
  const GROUPS = [
    ['all', '全部'],
    ['nav', '导航'],
    ['action', '操作'],
    ['object', '对象'],
    ['ui', '界面'],
    ['system', '工程'],
    ['custom', '自定义']
  ];

  let activeGroup = 'all';
  let previewSize = 20;
  let showOpticalGrid = true;
  let selectedIcon = 'play';
  let searchQuery = '';

  const addDrawer = $('#add-icon-drawer');
  const openAddBtn = ND.button('试加一枚新图标', null, { icon: 'plus', kind: 'outline' });
  const addDrawerToggle = ND.ToggleAnchor(openAddBtn, addDrawer, {
    onChange(open) {
      if (open) $('#new-icon-name').focus({ preventScroll: true });
    }
  });

  const gridToggleBtn = ND.button('光学标尺', () => {
    showOpticalGrid = !showOpticalGrid;
    gridToggleBtn.setAttribute('aria-pressed', String(showOpticalGrid));
    renderInspector();
  }, { icon: 'geometry', kind: 'outline' });
  gridToggleBtn.setAttribute('aria-pressed', 'true');

  $('#icon-head-actions').append(gridToggleBtn, openAddBtn);
  $('#icon-head-actions').style.display = 'flex';
  $('#icon-head-actions').style.gap = '8px';

  const submitNewIconBtn = ND.button('注册并预览', () => {
    const name = $('#new-icon-name').value.trim();
    const label = $('#new-icon-label').value.trim();
    const pathStr = $('#new-icon-path').value.trim();
    if (!name || !pathStr) return;
    const entry = ND.icons.register(name, pathStr, { label: label || name, group: 'custom', note: '本次会话现场注册的自定义图标' });
    selectedIcon = entry.name;
    activeGroup = 'all';
    $('#new-icon-name').value = '';
    $('#new-icon-label').value = '';
    addDrawerToggle.close({ restore: true });
    renderIcons();
    renderInspector();
  }, { icon: 'check', kind: 'primary' });
  $('#new-icon-submit').append(submitNewIconBtn);

  $('#icon-group-filter').append(
    ND.options('图标分类', GROUPS, 'all', value => {
      activeGroup = value;
      renderIcons();
    })
  );
  $('#icon-size-filter').append(
    ND.options('预览尺寸', [['16', '16px'], ['20', '20px'], ['24', '24px']], '20', value => {
      previewSize = Number(value);
      renderIcons();
    })
  );
  $('#icon-search').addEventListener('input', e => {
    searchQuery = e.target.value.trim().toLowerCase();
    renderIcons();
  });

  async function copyText(text, btn, doneLabel) {
    const prev = btn.textContent;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed'; // @nd-allow: 剪贴板回退临时隐藏节点
      ta.style.opacity = '0';
      document.body.append(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    }
    btn.textContent = doneLabel;
    setTimeout(() => { btn.textContent = prev; }, 1400);
  }

  function renderInspector() {
    const host = $('#icon-inspector');
    const all = ND.icons.list();
    const item = all.find(i => i.name === selectedIcon) || all[0];
    if (!item) return;
    host.replaceChildren();

    const left = el('div', 'nd-insp-left');
    const box = el('div', 'nd-insp-box');
    box.dataset.grid = showOpticalGrid ? 'on' : 'off';
    box.append(ND.icons.create(item.name));

    const info = el('div', 'nd-insp-info');
    const h3 = el('h3', '', item.label);
    h3.append(el('code', '', item.name));
    const desc = el('p', '', item.note || `源文件：icons/svg/${item.name}.svg · 24×24 标准画框 · 1.7px 统一线宽`);
    info.append(h3, desc);
    left.append(box, info);

    const actions = el('div', 'nd-insp-actions');
    const copySvgBtn = ND.button('复制 SVG', () => {
      copyText(ND.icons.toMarkup(item.name), copySvgBtn, '已复制 SVG');
    }, { icon: 'copy', kind: 'primary' });
    const copyCallBtn = ND.button('复制调用代码', () => {
      copyText(`NovenDesign.icons.create('${item.name}')`, copyCallBtn, '已复制代码');
    }, { icon: 'code', kind: 'outline' });
    actions.append(copySvgBtn, copyCallBtn);

    host.append(left, actions);
  }

  function renderIcons() {
    const grid = $('#icon-grid');
    const all = ND.icons.list();
    $('#icon-count').textContent = all.length + ' 枚';
    const filtered = all.filter(item => {
      if (activeGroup !== 'all' && item.group !== activeGroup) return false;
      if (!searchQuery) return true;
      return item.name.toLowerCase().includes(searchQuery) || item.label.toLowerCase().includes(searchQuery);
    });
    grid.replaceChildren();
    if (!filtered.length) {
      grid.append(el('p', 'nd-pane-note', '没有匹配的图标，可以点右上“试加一枚新图标”现场创建。'));
      return;
    }
    filtered.forEach(item => {
      const tile = el('button', 'nd-icon-tile');
      tile.type = 'button';
      tile.setAttribute('role', 'listitem');
      tile.setAttribute('aria-pressed', String(item.name === selectedIcon));
      tile.append(
        ND.icons.create(item.name, { size: previewSize }),
        el('span', 'nd-tile-name', item.name),
        el('span', 'nd-tile-zh', item.label)
      );
      tile.addEventListener('click', () => {
        selectedIcon = item.name;
        renderIcons();
        renderInspector();
      });
      grid.append(tile);
    });
  }

  renderIcons();
  renderInspector();

  /* ------------------------------------------------------------
   * 4. 接入代码一键复制 + 本页实时只读体检
   * ------------------------------------------------------------ */
  const copySnippet = ND.button('复制代码', () => {
    copyText($('#adopt-code').textContent, copySnippet, '已复制');
  }, { icon: 'copy', kind: 'outline' });
  copySnippet.style.minHeight = '28px';
  copySnippet.style.padding = '3px 10px';
  copySnippet.style.fontSize = 'var(--nd-text-xs)';
  $('#copy-snippet-btn').append(copySnippet);

  const inspectOut = $('#inspect-result');
  const inspectBtn = ND.button('运行本页几何与开合体检', () => {
    if (!ND.inspect) return;
    const res = ND.inspect(document, { probeToggles: true });
    inspectOut.hidden = false;
    inspectOut.dataset.state = res.issues.length ? 'err' : 'ok';
    const summary = res.issues.length
      ? res.issues.map(i => ND.issueNames[i.code] || i.code).join('、')
      : '全部通过（热区、五点命中、可读名称、锚点位移 ≤1px、二次点击可逆、悬浮孤岛与图标上限均正常）';
    inspectOut.textContent = `视窗 ${res.viewport[0]}×${res.viewport[1]} · 扫描 ${res.total} 个可见控件 / ${res.rows} 组工具条 / ${res.toggles.length} 枚开合按钮 · 发现 ${res.issues.length} 项问题：${summary}`;
  }, { icon: 'inspect', kind: 'outline' });
  $('#inspect-actions').append(inspectBtn);

})(window.NovenDesign);
