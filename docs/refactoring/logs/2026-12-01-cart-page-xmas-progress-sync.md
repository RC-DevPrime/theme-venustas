# 2026-12-01 购物车页面 /cart 同步 $300 三态模块

- 模块：跨模块（主购物车页 /cart、Header 购物车抽屉共享组件）
- 状态：完成（静态验证；未浏览器实测）
- 环境／源码基线：本地 `D:\zyl\theme-venustas`，分支 `feature/menu`；未提交、未推送、未发布
- 执行依据：用户 2026-12-01 在抽屉版本完成后要求“购物车页面需要同步这个 /cart页面”；沿用已批准的抽屉三态需求（$300、①/②折后金额、③$30 加回、仅按钮可配、Preview 行不输出）
- 实施范围：`sections/main-cart.liquid`、`snippets/xmas-cart-progress.liquid`、`assets/xmas-cart-progress.js`、本日志、README 与抽屉日志补充；不改主购物车页其它布局、`snippets/free-shipping-progress.liquid`、全局设置、`templates/cart.json`
- 未执行：浏览器、移动端实测、Shopify 线上折扣返回验证

## 目标与源码证据

- 抽屉模块：`sections/popup-cart.liquid:44` 渲染 `xmas-cart-progress`；三态由组件首屏与 `cart:updated` 驱动。
- /cart 现状：`sections/main-cart.liquid` 原在非空分支（旧 L40-49）渲染 `free-shipping-progress`；空购物车分支没有进度条。新模块放在左侧 `col-lg-8` 标题行下方，空分支放在标题行与 “Your cart is empty” 之间，视觉上替代原进度条区域。
- /cart 宽度：左侧列在桌面约 870px；保留设计稿的 580px 卡片宽度（`.main-cart .xmas-cart-progress { max-width: 580px; }`），左侧对齐；抽屉仍为 580px 全宽。
- 刷新契约：`assets/popup-cart.js:762-779` 更新 `.main-cart-data`／派发 `cart:updated`；空/非空切换时 `.main-cart-data` 整体替换。主购物车页的 `[data-cart-snapshot]` 在 `.main-cart-data` 外，替换后仍是旧快照，因此组件不再读取页面快照，改为 Liquid 首屏直出 + `cart:updated`／`/cart.js` 更新。
- 金额口径：与抽屉一致，`subtotal = cart.total_price + 标题为 "Extra $30 off $300+" 的折扣分摊`；`empty` 由 `cart.item_count` 判断；`subtotal >= 30000` 为 unlocked；百分比 `min(100, subtotal/30000*100)`；partial 文案百分比取 `min(99, floor(percent))`。

## 实际变更

1. `sections/main-cart.liquid`
   - 非空分支：`free-shipping-progress` 替换为 `xmas-cart-progress`，传入 `section.settings.cart_progress_button_text/link`。
   - 空购物车分支：标题行后、“Your cart is empty” 前渲染同一 snippet，空购物车显示第一态。
   - Schema：新增 `Cart progress button` header、`cart_progress_button_text`（默认 `Shop eligible items`）、`cart_progress_button_link`（url，不写自定义 default，info 注明留空跳 `/collections/campaign`）。
2. `snippets/xmas-cart-progress.liquid`
   - 新增 Liquid 首屏计算：折扣标题匹配、`progress_subtotal`、`progress_state`、`progress_remaining`、`progress_percent`、`progress_percent_text`；SSR 输出 `data-state`、三个状态块的 `hidden`、remaining 金额、百分比、填充宽度与 progressbar 的 `aria-valuenow/valuetext`。
   - 样式作用域由 `#popup-cart` 扩展为 `:is(#popup-cart, .main-cart)`；新增 `.main-cart .xmas-cart-progress { max-width: 580px; }`。
3. `assets/xmas-cart-progress.js`
   - 删除首屏 `data-cart-snapshot` 读取；保留 `cart:updated`、`pageshow`（persisted）、`focus` 监听与 `/cart.js` 刷新。这样 /cart 首帧使用 Liquid 正确状态，`.main-cart-data` 替换后不会被外层旧快照覆盖。
   - 计算与渲染逻辑不变，仍与 Liquid 的口径一致。
4. 文档：新增本日志；更新 README 索引；在抽屉日志末尾补充本次同步与组件 SSR 变化。

## 验证

实际执行（静态）：

- `node --check assets/xmas-cart-progress.js` 通过。
- `sections/popup-cart.liquid`、`sections/main-cart.liquid` 的 `{% schema %}` 分别 `JSON.parse` 通过；Popup Cart 9 个 setting id、Main Cart 4 个 setting id，均无重复；`url` 设置无自定义 default。
- snippet 液体标签配对：`if/endif` 10/10、`for/endfor` 3/3、`render` 1；CSS 花括号 64/64；`div/span/p/a/自定义元素/script` 开闭均配对；`[hidden]`、reduced-motion、三状态块、progressbar 存在；`:is(#popup-cart, .main-cart)` 出现 44 次；SSR `data-state` 与填充宽度输出存在。
- `free-shipping-progress` 在两个购物车 section 中均为 0 处；`xmas-cart-progress` render：popup-cart 1 处、main-cart 2 处（非空 + 空分支）。
- `git diff --check` 通过；`git status --short` 仅本任务文件。
- 未启动浏览器，未验证真实 /cart 空/非空切换、折后金额、折扣分摊、移动端和线上主题。

## 文档与决策

- 无新增 ADR：`cart:updated` 契约未变；新增 Liquid 首屏直出是为了避免 /cart 首帧空态闪动，并规避 `.main-cart-data` 替换后旧快照覆盖。
- 未更新 project/module-map：主购物车页不是现有三模块之一，跨模块契约未变。
- `snippets/free-shipping-progress.liquid` 与 `config/settings_schema.json` 的运费进度设置现在已无购物车引用，但未删除；留给后续清理任务，避免本次扩大范围。

## 风险、回退与遗留

- Liquid 与 JS 各自实现同一套金额计算（为无 JS 与首帧正确），后续改阈值、折扣标题或口径必须两处同步；折扣标题仍写死为 `extra $30 off $300+`。
- Main Cart 与 Popup Cart 的按钮文案/链接是两套 section 设置，默认值与空值回退一致；要完全一致需两个 section 都设置。
- /cart 卡片固定最大 580px 并左对齐；如希望铺满左侧列或居中，需要另行确认。
- 空购物车页面现在先显示促销卡片，再显示 “Your cart is empty”；卡片按钮跳 `/collections/campaign`。
- 未验证多币种：固定文案按美元，动态金额按购物车币种格式化。
- 回退：主购物车恢复 `free-shipping-progress` 两处 render，移除 Main Cart 的两个按钮设置；移除 snippet 的 SSR 逻辑并恢复 JS 快照读取（如仍需要抽屉）；无数据迁移。不自动提交、推送或发布。
