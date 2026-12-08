# Collection 技术档案

2026-12-08：[筛选 / 排序重构](../../logs/2026-12-08.md)：分类 Tab 来自 Product type 筛选值，桌面 Filter 改为商品网格右侧可折叠面板，价格改为 5 个固定区间（单选写入 `filter.v.price.gte/lte`）；颜色与尺码样式保持原样，`main-search` 未改。新增 `collection-*` snippets 与 `collection-page.css/js`，`collection.js` 仅保留 slider／Load More。详见 [架构](architecture.md) 与 [ADR-0006](../../decisions/0006-collection-filter-architecture.md)。

2026-12-01：[product-item Quick add 打开弹窗不再闪现 loading](../../logs/collection/2026-12-01-product-card-quick-add-popup-loading.md)：多变体 quick add 只打开商品弹窗，`main.js` 对 `.product-item` 跳过 `setBtnLoading`；单变体真实加购与 YML 弹窗保留 loading。

2026-12-01：[主集合换新卡片核对 + 移除 custom-label／Proviews](../../logs/collection/2026-12-01-main-collection-product-item-cleanup.md)：主集合 L769 已渲染 `product-item`，`image_sizes` 改为 `'(max-width: 1279px) 50vw, 33vw'`；旧卡内的 custom-label 与 Proviews 徽章已删除，campaign row／column 卡片未动。

2026-12-01：[搜索页卡片统一到 product-item](../../logs/2026-12-01-search-product-item-to-product-item.md)：搜索页首屏、Load More、筛选 `view=ajax` 三处改用 `product-item`；`product-item` 的空色板包装层不再输出。

2026-12-01：[product-item 桌面断点对齐 900px](../../logs/collection/2026-12-01-product-item-desktop-breakpoint-900.md)：`res-product-item.css` 中 `.product-item--new` 的桌面块由 768px 改为 900px，与主集合 899／900 断点一致；收藏按钮在 ≥900px 回标题右侧。

2026-11-30：[product-item 商品卡改造](../../logs/collection/2026-11-30-product-item-card-redesign.md)：主图抽成 `product-card-media`，hover 第二张图、桌面 hover quick add、移动圆形 quick add、缺货 #808080；移除底部 Add，收藏移动端回到主图右上；星级与色板回退原实现，顺序为价格下星级、促销行下色板；`product-collection` 未改。

2026-11-28：[促销 Box 移动端背景图](../../logs/collection/2026-11-28-promotion-box-mobile-image.md)：promotion_image／promotion_sale 各增加 `background_image_mobile`，≤899px 切换、留空回退桌面图。

2026-11-28：[商品卡标题重写与行数限制](../../logs/collection/2026-11-28-product-collection-title-clamp.md)：product-collection 标题合为一个锚点 + 内层 span，移动端 ≤899px 三行、桌面 ≥900px 两行省略；其它卡片标题未改。

状态：2026-12-08 筛选/排序重构已实施；只做本地静态检查，未在预览环境验证。

职责：集合 Banner／导航、过滤排序、分页／加载更多、商品卡片、推广区、FAQ 和推荐区。61 个 JSON 变体保存不同配置；定义不等于启用。

阅读：[架构](architecture.md) → [实际清单](files.md) → [已知事项](known-issues.md)，并检索 `../../logs/collection/`、跨模块日志和 ADR。

待确认：线上 Search & Discovery 的筛选启用状态、Style／Warmth 元字段定义与取值、Section Rendering API 在预览环境的响应、价格单位与无 JS 场景、浏览器交互与性能；均未验证。
