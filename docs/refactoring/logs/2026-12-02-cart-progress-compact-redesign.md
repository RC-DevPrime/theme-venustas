# 2026-12-02 购物车 $300 进度卡紧凑改版

- 模块：跨模块（Header 购物车抽屉、主购物车页 /cart 共享组件）
- 状态：完成（静态验证；未浏览器实测）
- 环境／源码基线：本地 `D:\zyl\theme-venustas`，分支 `feature/menu`；未提交、未推送、未发布
- 执行依据：用户 2026-12-02 提供单状态设计截图，要求“购物车样式优化，逻辑没变，占位置会小很多，也是三个状态，和之前一样，我只是提供了一个状态的设计图”
- 实施范围：`snippets/xmas-cart-progress.liquid`、`snippets/heating-icons.liquid`、`assets/xmas-cart-progress.js`、`sections/popup-cart.liquid`、`sections/main-cart.liquid`、Header 档案、本日志、README；不改金额口径、SSR 数据来源、`cart:updated` 刷新、空抽屉滚动修复、`assets/popup-cart.css`、`header-group-new.json`、`config/*`

## 目标与源码证据

- 旧卡：白底 + `#fff1e9` 顶部块 + 两档 + 全宽 CTA，约 474px 高；三态文案各自一组，含 “N% of the way there” 等副标题。
- 新设计（单状态截图）：整卡浅桃底 `#fdf2ea`，约 170px 高；顶部一行左侧礼盒图标 + “Add $300.00 to unlock / $30 OFF”，右侧细进度条与 `$0`/`$300` 标签；中间 “Buy More, Save More” + “View Eligible Items >”；下方 `$20 OFF / Buy 1 item` 与 `$50 OFF / Buy 2 items` 两档，右卡红底并在右上角带金色圆形角标 + 白色 best-value 花边 SVG；抽屉标题为 “Your cart”。
- 数据契约未变：`cart.total_price + 标题为 "Extra $30 off $300+" 的折扣分摊` 与 $300 比较；`empty/partial/unlocked` 由 `cart.item_count` 与折后金额判断；首屏 Liquid 直出、`cart:updated`/`/cart.js` 更新、`data-state-content`/`data-remaining`/`data-fill`/`progressbar` 钩子保留。
- 设计仅提供 empty 状态；partial/unlocked 沿用既有语义改写为紧凑两行：partial 为 “You're $X.XX away from / $30 OFF”，unlocked 为 “You've unlocked / $30 OFF”。
- 用户已提供金色花边 SVG（16×23，白色描边）：已加入 `snippets/heating-icons.liquid` 的 `best-value` 分支，并在金底圆章内渲染；红卡同时用 Bootstrap `visually-hidden` 提供 “Best value” 文本。

## 实际变更

1. `snippets/xmas-cart-progress.liquid`
   - 重写紧凑卡 DOM/CSS：浅桃整卡、顶部礼盒 + 三态小文案 + 共用 `$30 OFF` 大标题、右侧 `clamp(112px,34%,156px)` 进度区、`$0`/`$300` 标签；中间 `Buy More, Save More` 与 “View Eligible Items” 小链接（复用 `chevron-right-16`）；两档紧凑卡，红卡保留 `$50 OFF / Buy 2 items`，右上角金色圆形角标（92px 圆裁切）+ 14×21 `best-value` 花边 SVG + `visually-hidden` “Best value”。
   - 移除旧版 `__promo`/`__subtitle`/`__button`/`__ribbon` 等样式与全宽 CTA；保留 `:is(#popup-cart, .main-cart)` 作用域、`.main-cart` 580px 上限、`[hidden]` 防御、reduced-motion 与 767px 适配。
   - 按钮默认文案改为 `View Eligible Items`，链接空值仍回退 `/collections/campaign`。
   - 删除不再使用的 `progress_percent_text`；三态小文案通过 `data-state-content` 输出，首屏按 `progress_state` 设置 `hidden`。
2. `snippets/heating-icons.liquid`：新增用户提供的 `best-value` 花边 SVG 分支（viewBox 16×23，白色描边，保留原路径）；移除紧凑卡里的 Font Awesome `fa-star` 依赖。
3. `assets/xmas-cart-progress.js`：删除已无对应节点的 `data-percent` 文本更新；其余计算、SSR 首帧、`cart:updated`、`pageshow`/`focus` 刷新不变。
4. `sections/popup-cart.liquid`：抽屉标题由 “Shopping Cart (n)” 改为 “Your cart”（桌面/移动两处）；`cart_progress_button_text` schema 默认改为 `View Eligible Items`。
5. `sections/main-cart.liquid`：`cart_progress_button_text` schema 默认同步改为 `View Eligible Items`；渲染与宽度规则不变。
6. 文档：新增本日志；更新 Header files 的 snippet 行号与 README 索引。

## 验证

实际执行（静态）：

- `node --check assets/xmas-cart-progress.js` 通过。
- snippet CSS 花括号 59/59；Liquid `if/endif` 9/9、`for/endfor` 3/3；`div/span/p/a/自定义元素/script` 开闭配对；`data-state-content` 3 个、`data-remaining`/`data-fill` 各 1 个、`data-percent` 0 个；`best-value` render 与 `visually-hidden` 各 1 处；红色档位 `::before` 92px 金色圆角标存在，`.xmas-cart-progress__best svg` 为 14×21；`:is(#popup-cart, .main-cart)` 40 处；`.main-cart` 580 上限存在。
- Popup Cart / Main Cart 的 `{% schema %}` 均 `JSON.parse` 通过；无重复 id、无自定义 url default；`cart_progress_button_text` 默认均为 `View Eligible Items`。
- 抽屉标题 `Your cart` 已替换，旧 `Shopping Cart` 0 处；snippet 的 `View Eligible Items` 回退存在。
- `git diff --check` 通过；`git status --short` 仅本次四个业务文件（文档随后加入）。
- 未启动浏览器，未验证真实三态切换、窄屏换行、金色花边章视觉、应用注入内容或线上主题。

## 文档与决策

- 无新增 ADR：视觉紧凑化与文案/默认按钮调整，不改金额口径、购物车数据契约或跨模块事件。
- 更新 Header `files.md` 的 `xmas-cart-progress` 依赖行号（`heating-icons` 三处与脚本）与 README 索引；不改 module-map。

## 风险、回退与遗留

- 金色角标由红色档位的 92px 圆（`::before`）裁切右上角，白色 SVG 固定 14×21；圆角标半径、图标 top/right 是按单状态截图估算，若真实卡片高度不同可能需要微调。原 SVG 为白色描边，如设计需要金色描边，需要再提供对应 SVG。
- 设计只提供 empty 状态；partial/unlocked 文案按既有语义压缩，可能需要根据后续设计微调。
- 抽屉标题改为 “Your cart” 并移除了商品数量 `(n)`；如仍需数量，需恢复标题中的计数。
- `cart_progress_button_text` 默认改为 `View Eligible Items`；已保存过 “Shop eligible items” 的 section 仍会显示保存值，需要在主题编辑器里改成新文案。
- 空购物车设计稿中的进度条示意有填充，但逻辑未变，empty 仍按 0% 输出。
- 紧凑卡依赖 Bootstrap `.visually-hidden`（layout 全局加载）；Font Awesome `all.min.css` 仍全局加载，但本组件已不再依赖它。
- 回退：将四个业务文件恢复到改版前版本（`git` 中上一提交），无数据迁移。不自动提交、推送或发布。
