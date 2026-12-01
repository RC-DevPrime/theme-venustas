# 2026-12-01 product-item 桌面断点对齐 900px

- 模块：collection（跨模块影响：所有 render `product-item` 的 section）
- 状态：完成（静态检查，未做浏览器验证）
- 环境／源码基线：本地 `theme-venustas`，工作区未提交
- 批准依据：用户消息「product-item改成899」（2026-12-01 11:14 消息之后）
- 批准范围：仅调整 `product-item` 的桌面端媒体查询断点；不改结构、不改其它卡片

## 目标与源码证据

用户前一轮确认收藏按钮在桌面端为标题右侧，疑问点是断点不一致：

- `snippets/product-item.liquid`：`.wishlist-button` 位于 `.product-card__head` 内（L21–38）。
- `assets/res-product-item.css`：基础规则 `.product-item--new .wishlist-button { position: absolute; top:10px; right:10px }`（L294–300），桌面靠 `@media (min-width: 768px)` 内 `position: static; flex: 0 0 auto; margin-left: auto`（原 L450–454）切回标题右侧。
- `sections/main-collection.liquid`：移动端为 `max-width: 899px`（L177），平板／桌面从 `min-width: 900px`（L132）开始。
- 模块档案既有约定：移动端 ≤899px、桌面 ≥900px（`modules/collection/README.md` L7 记录）。

因此 768–899px 区间会出现「卡片已是移动 2 列，但标题／价格字号与收藏按钮仍按桌面」的混搭。

## 实际变更

- `assets/res-product-item.css`：`@media only screen and (min-width: 768px)`（L439）改为 `min-width: 900px`。

该块内的全部 `.product-item--new` 桌面规则随之落到 900px：标题行 `gap:16px`、标题 18px、收藏按钮回标题右侧、特性行／促销行 14px、价格 18/14px、New 标签桌面右上、quick add 由移动圆形改为桌面 hover 胶囊。

偏差说明：用户口径为 899，实际写入 900。原因：主集合移动端是 `max-width: 899px`，若用 `min-width: 899px`，视口正好 899px 时两端同时命中；900px 与主集合及模块档案既有 899／900 约定一致。

未改：同文件 L108 的 TABLETS 块（面向旧 `.product-item` 卡片的图片圆角与色块尺寸）、L611 的 `.variant-colors-dropdown.is-portaled` 色块尺寸块——后者还作用于 `.variant-option-block`，动它会影响商品页。

## 验证

- 阅读代码静态核对：媒体查询只改一处，块内选择器均以 `.product-item--new` 或该卡专属子元素为前缀，未涉及其他卡片。
- 未启动浏览器、未截图、未做视觉或交互测试；900px 整点的实际渲染未验证。
- 未做 CSS 语法工具校验，文件结构为单一媒体查询值替换。

## 文档与决策

- 未新增 ADR：属于既有 899／900 断点约定的对齐，无方案取舍。
- 索引更新：`docs/refactoring/README.md`、`modules/collection/README.md`。

## 风险、回退与遗留

- 影响面：所有 render `product-item` 的 section（collection-products-recommendation、cart-products-recommendation、404-recommendation、campaign-*、product-recommendation、product-comparison、for-her-bestsellers-slider 等）。这些位置多为多列滑块，768–899px 区间现在会先落到移动版卡片（14px 标题、常显圆形 quick add），需要按设计确认该区间表现。
- 回退：把 L439 的 `900px` 改回 `768px` 即可。
- 遗留：L611 的 is-portaled 色块桌面尺寸仍为 768px 断点，与卡片其余部分在 768–899px 区间不一致；未改，等确认是否要一并对齐。
