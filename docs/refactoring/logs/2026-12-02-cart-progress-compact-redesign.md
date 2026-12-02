# 2026-12-02 购物车 $300 进度卡紧凑改版

- 模块：跨模块（Header 购物车抽屉、主购物车页 /cart 共享组件）
- 状态：完成（静态验证；未浏览器实测）
- 环境／源码基线：本地 `D:\zyl\theme-venustas`，分支 `feature/menu`；未提交、未推送、未发布
- 执行依据：用户 2026-12-02 连续提供多版单状态设计截图，要求“购物车样式优化，逻辑没变，占位置会小很多，也是三个状态”；最终按 394×325 截图再调：顶部单行文案 + 全宽进度、下方独立 Buy More 区、两枚 pill、说明文案与标题计数
- 实施范围：`snippets/xmas-cart-progress.liquid`、`sections/popup-cart.liquid`、Header files/README、本日志；不改金额口径、SSR/`cart:updated`、`assets/xmas-cart-progress.js`、`popup-cart.css`、`heating-icons.liquid` 的 `best-value` 分支（用户提供，当前不再引用）

## 目标与源码证据

- 最终设计（394×325）：抽屉标题 “Your cart (1)”；浅桃进度卡只包含一行 “礼盒图标 + Add $300.00 to unlock $30 OFF”、全宽进度条与 `$0`/`$300` 标签；进度卡外（白底）为 “Buy More, Save More” + 右下 “View Eligible Items >”、两枚 pill `Buy 1 · $20 OFF` / `Buy 2 · $50 OFF`（第二枚红边浅桃底强调），下方说明 “Offer applies to select items only.”；不再使用红底 $50 卡与金色角标。
- 数据契约未变：`cart.total_price + 标题为 "Extra $30 off $300+" 的折扣分摊` 与 $300 比较；`empty/partial/unlocked` 由 `cart.item_count` 与折后金额判断；首屏 Liquid 直出、`cart:updated`/`/cart.js` 更新、`data-state-content`/`data-remaining`/`data-fill`/`progressbar` 钩子保留。
- 三态：empty 为 “Add $300.00 to unlock $30 OFF”，partial 为 “You're $X.XX away from $30 OFF”，unlocked 为 “You've unlocked $30 OFF”；金额与 $30 OFF 用同一行内的红色 accent。
- 历史迭代：先前版本曾使用 92px 金色角标 + 14×21 `best-value` SVG；用户最新截图改为两枚 pill，金色角标与 `visually-hidden` “Best value” 已从当前 snippet 移除；`heating-icons` 的 `best-value` 分支保留但当前无引用。

## 实际变更

1. `snippets/xmas-cart-progress.liquid`
   - 进度卡只保留顶部：`__card` 内为 `__head`（礼盒 + 三态单行文案）与全宽 `__meter`（进度条 + `$0`/`$300` 标签）；删除 `__headline` 大字 `$30 OFF`。
   - 进度卡外新增 `__offers`：`Buy More, Save More` + “View Eligible Items” 链接；两枚 pill `Buy 1 · $20 OFF`、`Buy 2 · $50 OFF`（第二枚 `__tier--best` 红边浅桃底）；新增说明 `Offer applies to select items only.`。
   - 删除红底 `$50` 卡、92px 金色 `::before`、`best-value` SVG 引用与 `visually-hidden`；保留 `:is(#popup-cart, .main-cart)` 作用域、`.main-cart` 580px 上限、`[hidden]`、reduced-motion 与 767px 适配；按钮默认 `View Eligible Items` 与链接回退不变。
2. `sections/popup-cart.liquid`：抽屉标题恢复商品数量，输出 `Your cart ({{ cart.item_count }})`（空购物车仍为 `Your cart`）。
3. `assets/xmas-cart-progress.js`：未改；仍只更新 `data-state-content`、`data-remaining`、`data-fill` 与 progressbar。
4. 文档：更新本日志、Header files 的 snippet 行号、README 索引；不改 schema、main-cart 渲染与 module-map。

## 验证

实际执行（静态）：

- snippet CSS 花括号 57/57；Liquid `if/endif` 9/9、`for/endfor` 3/3；`div/span/p/a/自定义元素/script` 开闭配对；`data-state-content` 3 个、`data-remaining`/`data-fill` 各 1 个、progressbar 1 个。
- 两枚 pill、说明文案各 1 处；`best-value`/`visually-hidden`/`fa-solid` 在 snippet 中 0 处；`:is(#popup-cart, .main-cart)` 38 处；gift/chevron/script 各 1 处。
- `sections/popup-cart.liquid` 标题输出 `Your cart{% if cart.item_count > 0 %} ({{ cart.item_count }}){% endif %}`；Popup Cart / Main Cart schema `JSON.parse` 通过，按钮默认 `View Eligible Items`。
- `git diff --check` 通过；`git status --short` 仅 `sections/popup-cart.liquid` 与 `snippets/xmas-cart-progress.liquid`。
- 未启动浏览器，未验证真实三态、窄屏 pill 换行、说明文案换行或线上主题。

## 文档与决策

- 无新增 ADR：样式与标题计数调整，金额口径、购物车数据契约与 `cart:updated` 未变。
- 更新 Header `files.md` 的 `xmas-cart-progress` 依赖行号（gift/chevron/script）与 README；不改 module-map。

## 风险、回退与遗留

- 说明文案 “Offer applies to select items only.” 与 pill 文案按设计写死；如后续需要后台可编辑，需要新增设置。
- 标题恢复 `(n)` 只在 `cart.item_count > 0` 时显示；空购物车仍为 “Your cart”。
- 用户提供的 `best-value` 金色花边 SVG 仍保留在 `heating-icons.liquid`，当前设计不再引用；若恢复角标可直接复用。
- 紧凑卡与 pill 的间距、字号按 394×325 截图估算；真实抽屉宽度（桌面 580 / 移动约 350）可能略有差异，未浏览器验证。
- 空/partial 进度条填充仍按实际金额输出，设计稿示意填充不代表 empty 状态数值。
- 回退：恢复上一版 `xmas-cart-progress.liquid` 与无计数标题，或从 `git` 上一提交取回；无数据迁移。不自动提交、推送或发布。
