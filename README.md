# Noven Design

**从底层公理出发，长出任何界面体系。**

Noven Design（`v0.2.0`）是一套脱离具体产品的开源前端设计体系——沉淀七条跨行业底层原则、桌面工作台四容器槽位规范、主题无关的语义样式令牌、零框架依赖的交互与共享几何变形原语、可扩展个人 SVG 图标库，以及可自动阻断的四层静态反腐化闸门与浏览器几何体检器。

无论下一个项目是工业控制终端、工程编辑器、数据工作台还是创作软件，直接把这套底座放进去，即可在守住统一底线的前提下，自由换肤并生长出属于该产品的全新物理体系。

---

## 快速体验

- **在线活体展示站**：[https://ccbili30-collab.github.io/noven-design/](https://ccbili30-collab.github.io/noven-design/)（也可离线直接打开 [index.html](index.html)，零构建、零外部请求，内置 4 套跨行业皮肤切换、7 组正反例与新原语活体对比、44 枚可搜索复制的 SVG 图标库与实时几何/开合体检器）。
- **七条底层原则**：1 分钟扫完核心设计哲学 → [PRINCIPLES.md](PRINCIPLES.md)
- **桌面工作台容器槽位规范**：4 容器槽位、零悬浮孤岛与三层表达分流 → [SHELL-SLOTS.md](SHELL-SLOTS.md)
- **项目开发红线**：团队与 AI 协作通用规则模板 → [RULES.md](RULES.md)

---

## 目录结构

```text
noven-design/
├── index.html                  # 开源展示站（原则与原语的活体样板间）
├── PRINCIPLES.md               # 七条底层抽象原则（零具体业务词）
├── SHELL-SLOTS.md              # 桌面工作台 4 容器槽位规范与三层表达分流
├── RULES.md                    # 放进任意项目的开发红线（人与 AI 共用）
├── tokens/
│   └── tokens.css              # 主题无关语义令牌 + 4 套跨行业皮肤预设（亮/暗双模式）
├── primitives/
│   ├── controls.css            # 通用基础控件与 4 槽位骨架样式（100% 消费 --nd-* 变量）
│   ├── controls.js             # 按钮 / 3 图标上限工具条 / 避障浮层 / 提示 / 分段切换
│   ├── behavior.js             # 输入法保护 / 故障隔离写入 / 安全拖动 / ToggleAnchor / FocusRestore / UserFocusLock
│   └── morph.js                # 共享几何变形契约（list / swap / depth / flip，自动遵守减弱动态效果）
├── icons/
│   ├── svg/                    # 44 枚独立 24×24 线性 SVG 源文件（自由增删）
│   ├── meta.json               # 图标中文别名、分类与光学说明
│   └── registry.js             # 统一图标注册表（支持运行时 register 自由扩展）
├── scripts/
│   ├── sync-icons.mjs          # 扫描 icons/svg/*.svg 自动生成 registry.js
│   ├── check-anti-rot.mjs      # 4 层静态反腐化闸门（黑户色/私有曲线/退役符号/空转/悬浮孤岛/双框/伪变形/旧词）
│   └── inspect.js              # 浏览器几何与开合体检器（热区/命中/居中/锚点位移/二次点击可逆/悬浮孤岛）
└── tests/
    └── behavior.test.mjs       # 零依赖 Node 内置自动化测试
```

---

## 丢进新项目怎么用

### 1. 引入底座并覆写品牌皮肤
无需构建工具，原生 HTML / React / Vue / Electron / WebView 均可直接引入：

```html
<link rel="stylesheet" href="noven-design/tokens/tokens.css">
<link rel="stylesheet" href="noven-design/primitives/controls.css">
<script src="noven-design/icons/registry.js"></script>
<script src="noven-design/primitives/behavior.js"></script>
<script src="noven-design/primitives/morph.js"></script>
<script src="noven-design/primitives/controls.js"></script>
```

在容器加上 `.nd`（暗色加 `data-mode="dark"`），覆写少量语义色变量即可完成整站换肤：

```css
.nd[data-theme="my-app"] {
  --nd-accent: #0369a1;
  --nd-on-accent: #ffffff;
  --nd-radius: 4px;
}
```

### 2. 调用跨状态行为原语与共享几何变形

```js
// 开合锚点状态机：二次点击必收回、Esc/点外收回、同步 aria-expanded 并核验锚点 0px 位移
const drawer = NovenDesign.ToggleAnchor(anchorBtn, drawerEl);

// 浮层/搜索关闭后焦点归位（原触发器不可见时安全回退）
const focusRestore = NovenDesign.FocusRestore({ fallback: mainToolbarBtn });
focusRestore.capture();
// ... 关闭浮层时：
focusRestore.restore();

// 用户焦点锁：聚焦工作区自动加锁，后台旁路事件只能发轻通知，禁抢焦点
const focusLock = NovenDesign.UserFocusLock({ onNotify: showDockNotice });
focusLock.bindElement(editorEl, 'main-editor');
focusLock.guard(() => switchPanel(), { source: 'background-sync', message: '后台同步已完成' });

// 共享几何变形契约（FLIP + Web Animations API，自动遵守 prefers-reduced-motion）
NovenDesign.morph.list(listEl, () => reorderRows());     // 纵轴列表重排/增删
NovenDesign.morph.swap(trackEl, () => swapSlots());      // 横轴模式/槽位换位
NovenDesign.morph.depth(cardEl, () => expandToEditor()); // 纵深展开/收拢
NovenDesign.morph.flip(plaqueEl, () => updateStatus());  // 铭牌/状态卡原位翻牌
```

### 3. 自由扩展个人 SVG 图标库
把新画的 `24×24`（`1.7px` 线宽）SVG 放进 `icons/svg/<name>.svg`，执行：

```sh
npm run sync-icons
```

或直接在运行时动态注册：

```js
NovenDesign.icons.register('valve', 'M4 12h16', { label: '阀门' });
```

### 4. 在任意项目中跑静态反腐化闸门与浏览器体检

```sh
# 扫描黑户色值、私有曲线、@replaced-by 残留、空转定时器、未声明悬浮孤岛，并输出嵌套双框/伪变形提示
node noven-design/scripts/check-anti-rot.mjs --root ./src --allow src/styles/tokens.css

# 严格模式（将嵌套双框与伪变形提示升级为阻断）+ 产品仓旧品牌词防回流（自动跳过开源鸣谢文件）
node noven-design/scripts/check-anti-rot.mjs --root ./src --allow src/styles/tokens.css --strict --forbid-terms "OldBrand,LegacyName"

# 对已有老项目记录存量基线（存量只减不增，新文件零容忍）
node noven-design/scripts/check-anti-rot.mjs --root ./src --allow src/styles/tokens.css --baseline anti-rot.json --write-baseline
```

在浏览器测试页或控制台执行几何与开合体检：

```js
NovenDesign.inspect(document);                         // 只读几何、悬浮孤岛、无标签与 <=3 图标体检
NovenDesign.inspect(document, { probeToggles: true }); // 额外自动点击核验锚点位移(<=1px)与二次点击可逆性
NovenDesign.inspect.checkAnchorShift(anchorBtn);       // 单独核验某个开合锚点位移
NovenDesign.inspect.checkToggleReversible(anchorBtn);  // 单独核验二次点击可逆性
NovenDesign.inspect.checkFloatingIslands(document);    // 单独核验悬浮孤岛与无标签图标
```

---

## 本地校验与测试（零依赖，仅需 Node.js >= 20）

```sh
npm run check   # 严格模式静态反腐化闸门自检（含 0 告警要求）
npm test        # 交互原语、几何变形、图标注册表、体检器与反腐化正反例单测
```

---

## 开源协议

本项目基于 [MIT License](LICENSE) 开源，可自由用于任意个人与商业项目。
