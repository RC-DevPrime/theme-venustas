# 2026-12-01 空购物车抽屉进度卡被滚动条裁切修复

- 模块：Header 购物车抽屉
- 状态：完成（静态验证；未浏览器实测）
- 环境／源码基线：本地 `D:\zyl\theme-venustas`，分支 `feature/menu`；未提交、未推送、未发布
- 执行依据：用户 2026-12-01 提供空购物车抽屉截图，指出进度卡区域出现滚动条、要求修复；有商品时无此问题
- 实施范围：`sections/popup-cart.liquid`、`assets/popup-cart.js`、`assets/popup-cart.css`、本日志、README；不改主购物车页、组件结构、金额计算与按钮配置

## 目标与源码证据

- 抽屉结构：`.cart` 为 `display:flex; flex-direction:column; height:100%`；`.cart-content-scroll`（`popup-cart.liquid:43`，内含进度卡）与 `.empty-body`（`:515`）都是 flex item。
- 现状：`.cart-content-scroll` 使用 `overflow-y:auto`（`popup-cart.css:1058`），`.empty-body` 使用 `overflow:scroll`（`:957`）。空购物车时 `.empty-body` 内容较高，两个 flex item 一起收缩；进度卡高约 474px，`.cart-content-scroll` 被压到低于卡片高度，于是卡片在自身滚动区内被裁切并出现滚动条。截图红框即该滚动条。
- 非空状态：`.cart-content-scroll` 用来滚动商品列表，属正常行为，本次不改。
- 影响范围：空购物车抽屉；主购物车页 `/cart` 不受影响。

## 实际变更

1. `sections/popup-cart.liquid`：根节点在 `cart.item_count == 0` 时输出 `class="is-empty"`，使空状态样式在首屏即可生效。
2. `assets/popup-cart.js`：`refreshCart()` 在切换 `.empty-body` 的同时执行 `$popup.toggleClass('is-empty', !hasProducts)`，保证加购／删空后状态同步。
3. `assets/popup-cart.css`：新增空状态规则：
   - `#popup-cart.is-empty .cart-content-scroll { flex: 0 0 auto; overflow: visible; }`
   - `#popup-cart.is-empty .empty-body { flex: 1 1 auto; min-height: 0; overflow: auto; }`
   - 结果：进度卡完整展示、不再被滚动区裁切；仅 `.empty-body` 在需要时滚动。非空状态仍走原 `.cart-content-scroll` 滚动。

## 验证

实际执行（静态）：

- `node --check assets/popup-cart.js` 通过。
- `assets/popup-cart.css` 花括号 238/238；新规则位于 `.cart-content-scroll` 基础规则之后。
- 检索 `is-empty`：`popup-cart.liquid` 1 处、`popup-cart.js` 1 处、`popup-cart.css` 2 处；没有既有同名校验冲突。
- `git diff --check` 通过；`git status --short` 仅本次三个业务文件（文档随后加入）。
- 未启动浏览器，未验证真实空/非空切换、短视口、应用注入内容或线上主题。

## 文档与决策

- 本次是布局修复，不改 `cart:updated` 契约、金额计算、组件 DOM 结构或按钮配置，无新增 ADR。
- README 增加本日志索引；Header 档案无需新增文件或依赖条目。

## 风险、回退与遗留

- 空状态把 `.cart-content-scroll` 固定为内容高度，进度卡（约 474px）加 header 在极短视口下可能超过抽屉高度；此时卡片仍完整显示，`.empty-body` 会被压到 0，属于可接受的边界，未浏览器实测。
- 若 Seel 等应用把较高内容注入 `.cart-content-scroll`，空状态会随内容撑高而不是滚动；内容极高时可能溢出抽屉。当前截图中的应用区较短，未验证其它注入。
- 空状态的滚动条会转移到 `.empty-body` 右侧，而不是进度卡右侧；这是“卡片完整展示、空内容滚动”的预期。
- 回退：移除 `is-empty` 根类、`popup-cart.js` 的 toggle 与 `popup-cart.css` 的三条空状态规则；无数据迁移。不自动提交、推送或发布。
