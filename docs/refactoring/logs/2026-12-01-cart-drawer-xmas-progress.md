# 2026-12-01 购物车抽屉 $300 进度条三态改造

- 模块：跨模块（Header 购物车抽屉、购物车数据）
- 状态：完成（静态验证；未浏览器实测）
- 环境／源码基线：本地 `D:\zyl\theme-venustas`，分支 `feature/menu`；未提交、未推送、未发布
- 执行依据：用户 2026-12-01 描述三态需求并确认“购物车抽屉（Header 弹层）”“Preview 行不保留”；完整方案经批准后实施
- 实施范围：`sections/popup-cart.liquid`、`snippets/xmas-cart-progress.liquid`、`assets/xmas-cart-progress.js`、本日志、Header 档案与 README；不改主购物车页、`snippets/free-shipping-progress.liquid`、`assets/popup-cart.css/js`、`sections/header-group-new.json`、`config/*`

## 目标与源码证据

- 设计：Figma 当前选中帧 `7166:4724`「购物车进度条样式」，三列分别对应空购物车、未满 $300、满 $300；外层卡 580 宽，顶部 `#fff1e9` 进度卡 + `Buy More, Save More` 两档 + CTA；底部 `Preview $120` 行为设计预览，按用户确认不输出。
- 现有抽屉：`sections/popup-cart.liquid:34-43` 原渲染 `free-shipping-progress`；抽屉 `.cart-header` 固定，`:43` 起 `.cart-content-scroll` 可滚动，`:515` 起为 `.empty-body`，`.cart-checkout` 固定在下。新模块放在滚动区顶部，避免 474px 高的卡片挤占固定 header。
- 刷新契约：`assets/popup-cart.js:703-790` 的 `refreshCart()` 刷新片段后派发 `cart:updated`（detail 为完整 cart JSON）；`:754-779` 切换空/非空，不整体重渲染滚动区，适合自定义元素自行更新。
- 金额口径：沿用 `assets/xmas-cart-savings.js:34-51` 的做法，`subtotal = cart.total_price + 标题为 "Extra $30 off $300+" 的折扣分摊`，即①Buy More Save More、②Weekly Deals 折后、③$30 奖励加回后再与 $300 比较。
- 图标：复用 `snippets/heating-icons.liquid` 的 `gift` 分支；白圆底、边框与光晕用 CSS。

## 实际变更

1. `assets/xmas-cart-progress.js`（新增）：注册 `<xmas-cart-progress>` 自定义元素；首屏读取 `#popup-cart [data-cart-snapshot]`，监听 `cart:updated`，并在 `pageshow`（persisted）/`focus` 时用 `/cart.js` 刷新；版本号防止旧请求覆盖新状态；`disconnectedCallback` abort 监听。计算 `empty/partial/unlocked`、remaining、percent；渲染三态文案、进度宽度、`data-remaining`、`data-percent`、`aria-valuenow` 与 `aria-valuetext`。
2. `snippets/xmas-cart-progress.liquid`（新增）：三态结构、进度条（轨道 `#f3ddd2`、渐变填充、32px 礼盒徽标、固定 `$0`/`$300`/`$30 OFF` 标签）、`Buy More, Save More` 两档、CTA；样式以 `#popup-cart .xmas-cart-progress` 限定，含 `[hidden]` 防御、`prefers-reduced-motion` 与 767px 移动适配；按钮文案空回退 `Shop eligible items`，链接空回退 `/collections/campaign`。
3. `sections/popup-cart.liquid`：移除 `.cart-header` 内 `free-shipping-progress`；在 `.cart-content-scroll` 顶部渲染新 snippet；schema 新增 `cart_progress_button_text`（text，默认 `Shop eligible items`）与 `cart_progress_button_link`（url，留空回退 `/collections/campaign`），加 header 分组。
4. 文档：更新 `docs/refactoring/modules/header/files.md` 的 popup-cart 依赖行、新增 snippet／asset 条目；更新 `docs/refactoring/modules/header/architecture.md` 的 popup-cart 说明；README 增加本日志索引。

## 验证

实际执行（静态）：

- `node --check assets/xmas-cart-progress.js` 通过。
- 提取 `sections/popup-cart.liquid` 的 `{% schema %}` 做 `JSON.parse` 通过；9 个 setting id 无重复；`url` 设置无自定义 default。
- snippet CSS 花括号 51/51；`{% style %}`/`{% endstyle %}` 1/1，`{% if %}`/`{% endif %}` 2/2，`{% render %}` 1；含 `[hidden]`、`prefers-reduced-motion`、gift 图标、脚本引用、3 个状态块及 1 个 progressbar。
- 检索 `free-shipping-progress`：`popup-cart.liquid` 0 处，`main-cart.liquid` 1 处（主购物车页保留）；`popup-cart.liquid` 新 snippet 1 处。
- `git diff --check` 通过；`git status --short` 仅本任务文件（初始状态为 `M sections/popup-cart.liquid`、`?? assets/xmas-cart-progress.js`、`?? snippets/xmas-cart-progress.liquid`，文档改动随后加入）。
- 未启动浏览器，未验证真实抽屉滚动、移动端表现、折扣实际返回或线上主题。

## 文档与决策

- 无新增 ADR：`cart:updated` 数据契约、购物车计算口径与资源加载方式未变，只替换抽屉展示组件。
- 未改 `project/module-map.md`：popup-cart.js 的 `cart:updated` 契约未变；Header files/architecture 已同步。

## 风险、回退与遗留

- 折扣标题写死为 `extra $30 off $300+`（忽略大小写/首尾空格）。后台若改折扣名，$300 以上可能回落为 partial；需要同步修改 `assets/xmas-cart-progress.js` 的 `discountTitle`。
- `$300`、`$30 OFF`、`$20 OFF`、`$50 OFF` 与其它文案按需求写死；动态金额按购物车币种格式化，固定文案仍按美元展示，CAD 等币种会出现符号差异。
- 无 JS 或脚本加载失败时默认显示空态（0%），按钮仍可用；抽屉在打开前通常已完成升级。
- 卡片放在滚动区顶部而非固定 header；短视口下卡片会占据较多高度，商品列表需向下滚动。
- 设计稿 partial 的 40% 文字与约 64.6% 填充不一致；实现以实际比例为准（$120 → 40% 文字与 40% 填充）。
- 回退：恢复 `sections/popup-cart.liquid` 中被移除的 `free-shipping-progress` render，移除新 snippet／asset／schema 字段与文档改动；不涉及数据迁移。不自动提交、推送或发布。

2026-12-01 后续：用户要求 /cart 页面同步该模块。主购物车页已接入同一 snippet，组件改为 Liquid 首屏直出（SSR），JS 不再读取页面 snapshot，CSS 作用域扩展到 `.main-cart`；本日志第 44 条“无 JS 默认空态”已由 SSR 取代。见 [购物车页面同步日志](2026-12-01-cart-page-xmas-progress-sync.md)。
