# Collection 实际文件清单

## 2026-12-08 筛选 / 排序重构（右侧面板 + 动态分类 Tab + 价格区间）

- 新增 [snippets/collection-toolbar.liquid](../../../../snippets/collection-toolbar.liquid)、[collection-filter-panel.liquid](../../../../snippets/collection-filter-panel.liquid)、[collection-filter-group.liquid](../../../../snippets/collection-filter-group.liquid)、[collection-filter-value.liquid](../../../../snippets/collection-filter-value.liquid)、[collection-filter-price.liquid](../../../../snippets/collection-filter-price.liquid)、[collection-filter-size.liquid](../../../../snippets/collection-filter-size.liquid)。
- 新增 [assets/collection-page.css](../../../../assets/collection-page.css)、[assets/collection-page.js](../../../../assets/collection-page.js)。
- [sections/main-collection.liquid](../../../../sections/main-collection.liquid)：改为工具栏 + `[data-collection-results]` + `[data-collection-filters]`，删除旧 `.main-collection-top`／`.filter-list-container`／`.filter-form.desktop`／`.sort-by.desktop` 结构；schema 新增 `show_category_tabs`。
- [assets/collection.js](../../../../assets/collection.js)：删除 `filterCollection` 等旧筛选逻辑，保留 slider／Load More。
- [layout/theme.liquid](../../../../layout/theme.liquid)：collection 模板加载新 CSS／JS。
- 未改 61 个 `templates/collection*.json`、`snippets/product-*`、`sections/main-search.liquid`、`assets/search.js`。

## 2026-12-01 主集合换新卡片核对 + 移除 custom-label／Proviews

- [sections/main-collection.liquid](../../../../sections/main-collection.liquid) L769：已是 `{% render 'product-item' %}`；本轮把 `image_sizes` 改为 `'(max-width: 1279px) 50vw, 33vw'`（900–1279px 的 `.products-row` 是 2 列）。
- [snippets/product-collection.liquid](../../../../snippets/product-collection.liquid)：删除 Proviews 徽章（`prorw_preview_badge_setup`）与 `custom-label` 块及其 `product_label` 赋值；该 snippet 换卡后已无引用。
- [snippets/search-product-item.liquid](../../../../snippets/search-product-item.liquid)：同上；原 Proviews 与收藏按钮共用 `if` 包裹，删除后收藏按钮保留为独立块。该 snippet 亦无引用。
- 未改 campaign 的 row／column 卡片与 PDP 的同类区块；详见 [任务日志](../../logs/collection/2026-12-01-main-collection-product-item-cleanup.md)。

## 2026-12-01 搜索页卡片统一到 product-item

- [sections/main-search.liquid](../../../../sections/main-search.liquid)：L780 首屏、L907 `SearchData` 的 `product_html` 捕获、[templates/search.ajax.liquid](../../../../templates/search.ajax.liquid) L13 筛选接口，三处 render 由 `search-product-item` 改为 `product-item`，并传 `image_sizes`。
- [snippets/product-item.liquid](../../../../snippets/product-item.liquid) L63–67：`.block-variant-options` 改为 `capture + strip + if`，无色板时不输出空包装层（该容器在 `res-product-item.css` 内有 30px 上下留白）。
- `snippets/search-product-item.liquid` 保留但已无引用；`assets/search.css` L157–193 的 `.search-product-item` 规则为死代码。筛选／排序／分页逻辑未改；详见 [任务日志](../../logs/2026-12-01-search-product-item-to-product-item.md)。

## 2026-11-30 product-item 商品卡改造

- 新增 [snippets/product-card-media.liquid](../../../../snippets/product-card-media.liquid)：主图、hover 图、`sale-badge`、`product-badge`、quick add；单变体走 `.atc-form`，多变体走 `.form-btn.popup-atc`。
- [snippets/product-item.liquid](../../../../snippets/product-item.liquid)：根类增加 `product-item--new`；顺序为副标题 → 标题 + Swym 收藏 → 价格 → 原 Okendo 星级 → 促销行 → 原 `product-variant-colors` 色板（最后）；删除底部 Add、custom-label、in-cart-badge。
- [assets/res-product-item.css](../../../../assets/res-product-item.css)：卡片布局与 quick add 样式；星级/色板使用原主题样式；新增 `.variant-colors-dropdown.is-portaled` 样式，使下拉开在卡片外仍可见；色板容器与浮窗底部留 20px 给 `New` 标签。
- `snippets/product-variant-colors.liquid` 保留原色板逻辑，仅有 `NEW`→`New` 文案变更；`assets/style.css`、`assets/product.css` 的 New 黑色标签样式属于已有改动，本次未动。
- [assets/main.js](../../../../assets/main.js)：`.product-item--new` 色板下拉打开时 portal 到 `<body>` 并用 fixed 定位；面板宽度/左边界取主色块行（含下拉箭头），色块尺寸与间距读取主行 computed style，保证上下对齐；quick add 点击停止冒泡，图片点击忽略按钮/表单，修复移动端点购物车跳详情页。
- 未改 `product-collection`、`search-product-item`、schema；详见 [任务日志](../../logs/collection/2026-11-30-product-item-card-redesign.md)。

## 2026-11-28 促销 Box 移动端背景图

- sections/main-collection.liquid：promotion_image、promotion_sale 两个块各新增 `background_image_mobile`（image_picker，留空回退桌面图）；渲染 @L612–645／@L660–693 输出 `--desktop`／`--mobile` 两张 `.bg-image`。
- 同文件 `{% style %}`：`--mobile` 默认 `display:none`（@L69–71），`max-width:899px` 内切换为隐藏 `--desktop`、显示 `--mobile`（@L291–296）。
- promotion_video、`element_image` 未改；sections/main-search.liquid 中同类 promotion box 未同步；详见 [任务日志](../../logs/collection/2026-11-28-promotion-box-mobile-image.md)。

## 2026-11-28 促销行图标与文案同排

- snippets/product-nav-promotion.liquid L57–61：图标与文案包进 `.product-nav-new__panel-promotion-label`，折扣价仍是容器直接子元素（保留换行）。
- assets/style.css L1209：新增 `.product-nav-new__panel-promotion-label`（块级、min-width 0），label 内图标 `float:left` + `margin-right:4px`，换行后各行与图标左对齐；三处使用方容器规则未改。
- 影响集合卡片的 Free 文案：图标回到与文案同排且与第一行对齐；详见 [任务日志](../../logs/2026-11-28-promotion-row-icon-inline.md)。

## 2026-11-28 商品卡标题重写与行数限制

- snippets/product-collection.liquid @L160：原两个重复锚点（`body-lg` / `body` 分端）合并为 `<a class="product-collection-title">` + `<span class="product-collection-title__text">`，标题补 `escape`。
- assets/collection.css 末尾：`.main-collection .product-collection-title`（block、`padding:0 24px 8px 0`）与 `__text`（`-webkit-line-clamp:3`、14px/1.4em），`≥900px` 改为 2 行、16px/1.6em。
- 未改 product-item／row-product-item／column-product-item／search-product-item 等其它卡片的标题实现；详见 [任务日志](../../logs/collection/2026-11-28-product-collection-title-clamp.md)。

基线：2026-11-23，本地静态引用。已读取入口／关键交互代码，并对下列文件提取实际字面量 render/include、asset_url；不是按名称归类。仅列静态可追溯关系，动态 app render、分支是否运行、外部注入不在此闭包内。调用行号用于定位，变更后须核对当前源码。

## JSON 模板索引

每行列出 order 中未 disabled 的 section type，按原顺序去重显示；不同实例／settings／blocks 仍可能不同。所有定义 section（含停用项）均计入后面的清单。线上是否分配这些模板未确认。

| 模板 | 本地启用 section 顺序 |
| --- | --- |
| [templates/collection.12v-heated-apparel.json](../../../../templates/collection.12v-heated-apparel.json) | `collection-featured-banner`, `main-collection`, `collection-list-v2`, `collection-products-recommendation` |
| [templates/collection.7-4v-heated-apparel.json](../../../../templates/collection.7-4v-heated-apparel.json) | `collection-featured-banner`, `main-collection`, `collection-list-v2`, `collection-products-recommendation` |
| [templates/collection.apex-riding-system.json](../../../../templates/collection.apex-riding-system.json) | `collection-featured-banner`, `main-collection`, `collection-list-v2`, `collection-products-recommendation` |
| [templates/collection.battery-collection.json](../../../../templates/collection.battery-collection.json) | `collection-featured-banner`, `main-collection`, `collection-list-v2`, `collection-vertical-slider`, `collection-products-recommendation` |
| [templates/collection.best-seller.json](../../../../templates/collection.best-seller.json) | `collection-featured-banner`, `main-collection`, `collection-list-v2`, `collection-products-recommendation` |
| [templates/collection.bundle-deal.json](../../../../templates/collection.bundle-deal.json) | `collection-featured-banner`, `main-collection`, `collection-list-v2`, `collection-products-recommendation` |
| [templates/collection.campaign-collection.json](../../../../templates/collection.campaign-collection.json) | `collection-featured-banner`, `main-collection`, `collection-list-v2`, `collection-products-recommendation` |
| [templates/collection.camping.json](../../../../templates/collection.camping.json) | `collection-featured-banner`, `main-collection`, `collection-list-v2`, `collection-products-recommendation` |
| [templates/collection.classic-heated-jacket.json](../../../../templates/collection.classic-heated-jacket.json) | `collection-featured-banner`, `main-collection`, `collection-list-v2`, `collection-vertical-slider`, `collection-products-recommendation` |
| [templates/collection.classic-heated-vest.json](../../../../templates/collection.classic-heated-vest.json) | `collection-featured-banner`, `main-collection`, `collection-list-v2`, `collection-vertical-slider`, `collection-products-recommendation` |
| [templates/collection.community.json](../../../../templates/collection.community.json) | `collection-featured-banner`, `main-collection`, `collection-list-v2`, `collection-products-recommendation` |
| [templates/collection.dotw-collection.json](../../../../templates/collection.dotw-collection.json) | `collection-featured-banner`, `main-collection`, `collection-list-v2`, `collection-products-recommendation` |
| [templates/collection.down-insulation.json](../../../../templates/collection.down-insulation.json) | `collection-featured-banner`, `main-collection`, `collection-list-v2`, `collection-products-recommendation` |
| [templates/collection.dual-control-collection.json](../../../../templates/collection.dual-control-collection.json) | `collection-featured-banner`, `main-collection`, `collection-list-v2`, `collection-products-recommendation` |
| [templates/collection.dual-control-heated-vest.json](../../../../templates/collection.dual-control-heated-vest.json) | `collection-featured-banner`, `main-collection`, `collection-list-v2`, `collection-products-recommendation` |
| [templates/collection.dualcontrol-heated-jacket.json](../../../../templates/collection.dualcontrol-heated-jacket.json) | `collection-featured-banner`, `main-collection`, `collection-list-v2`, `collection-vertical-slider`, `collection-products-recommendation` |
| [templates/collection.dualcontrol-heated-vest.json](../../../../templates/collection.dualcontrol-heated-vest.json) | `collection-featured-banner`, `main-collection`, `collection-list-v2`, `collection-vertical-slider`, `collection-products-recommendation` |
| [templates/collection.extended-heat-gear.json](../../../../templates/collection.extended-heat-gear.json) | `collection-featured-banner`, `main-collection`, `collection-list-v2`, `collection-products-recommendation` |
| [templates/collection.fellex-collection.json](../../../../templates/collection.fellex-collection.json) | `collection-featured-banner`, `main-collection`, `collection-list-v2`, `collection-products-recommendation` |
| [templates/collection.for-her-collection.json](../../../../templates/collection.for-her-collection.json) | `collection-featured-banner`, `main-collection`, `collection-list-v2`, `collection-products-recommendation` |
| [templates/collection.for-mom-collection.json](../../../../templates/collection.for-mom-collection.json) | `collection-featured-banner`, `main-collection`, `collection-list-v2`, `collection-products-recommendation` |
| [templates/collection.golf.json](../../../../templates/collection.golf.json) | `collection-featured-banner`, `main-collection`, `collection-list-v2`, `collection-products-recommendation` |
| [templates/collection.graphene-textile.json](../../../../templates/collection.graphene-textile.json) | `collection-featured-banner`, `main-collection`, `collection-list-v2`, `collection-products-recommendation` |
| [templates/collection.heated-accessories.json](../../../../templates/collection.heated-accessories.json) | `collection-featured-banner`, `main-collection`, `collection-list-v2`, `collection-products-recommendation` |
| [templates/collection.heated-fleece-vest.json](../../../../templates/collection.heated-fleece-vest.json) | `collection-featured-banner`, `main-collection`, `collection-list-v2`, `collection-vertical-slider`, `collection-products-recommendation` |
| [templates/collection.heated-gloves-collection.json](../../../../templates/collection.heated-gloves-collection.json) | `collection-featured-banner`, `main-collection`, `collection-list-v2`, `collection-vertical-slider`, `collection-products-recommendation` |
| [templates/collection.heated-hoodie-collection.json](../../../../templates/collection.heated-hoodie-collection.json) | `collection-featured-banner`, `main-collection`, `collection-list-v2`, `collection-vertical-slider`, `collection-products-recommendation` |
| [templates/collection.heated-jacket-collection.json](../../../../templates/collection.heated-jacket-collection.json) | `collection-featured-banner`, `main-collection`, `collection-list-v2`, `collection-vertical-slider`, `collection-products-recommendation` |
| [templates/collection.heated-scarf.json](../../../../templates/collection.heated-scarf.json) | `collection-featured-banner`, `main-collection`, `collection-list-v2`, `collection-products-recommendation` |
| [templates/collection.heated-socks.json](../../../../templates/collection.heated-socks.json) | `collection-featured-banner`, `main-collection`, `collection-list-v2`, `collection-products-recommendation` |
| [templates/collection.heated-vest-collection.json](../../../../templates/collection.heated-vest-collection.json) | `collection-featured-banner`, `main-collection`, `collection-list-v2`, `collection-vertical-slider`, `collection-products-recommendation` |
| [templates/collection.hiking-collection.json](../../../../templates/collection.hiking-collection.json) | `collection-featured-banner`, `main-collection`, `collection-list-v2`, `collection-products-recommendation` |
| [templates/collection.hunting.json](../../../../templates/collection.hunting.json) | `collection-featured-banner`, `main-collection`, `collection-list-v2`, `collection-products-recommendation` |
| [templates/collection.json](../../../../templates/collection.json) | `collection-featured-banner`, `main-collection`, `collection-list-v2`, `collection-products-recommendation` |
| [templates/collection.kids-collection.json](../../../../templates/collection.kids-collection.json) | `collection-featured-banner`, `main-collection`, `collection-list-v2`, `collection-vertical-slider`, `collection-products-recommendation` |
| [templates/collection.limited-deals.json](../../../../templates/collection.limited-deals.json) | `collection-featured-banner`, `main-collection`, `collection-list-v2`, `collection-products-recommendation` |
| [templates/collection.mega-clearance-2.json](../../../../templates/collection.mega-clearance-2.json) | `collection-featured-banner`, `collection-list`, `main-collection`, `collection-list-v2`, `collection-products-recommendation` |
| [templates/collection.mega-clearance-sale.json](../../../../templates/collection.mega-clearance-sale.json) | `collection-featured-banner`, `main-collection`, `collection-list-v2`, `collection-products-recommendation` |
| [templates/collection.member-club.json](../../../../templates/collection.member-club.json) | `collection-featured-banner`, `main-collection`, `collection-list-v2`, `collection-products-recommendation` |
| [templates/collection.men-s-collection.json](../../../../templates/collection.men-s-collection.json) | `collection-featured-banner`, `main-collection`, `collection-list-v2`, `collection-vertical-slider`, `collection-products-recommendation` |
| [templates/collection.new-arrival.json](../../../../templates/collection.new-arrival.json) | `collection-featured-banner`, `main-collection`, `collection-list-v2`, `collection-products-recommendation` |
| [templates/collection.new-customer.json](../../../../templates/collection.new-customer.json) | `collection-featured-banner`, `main-collection`, `collection-list-v2`, `collection-products-recommendation` |
| [templates/collection.outlet.json](../../../../templates/collection.outlet.json) | `collection-featured-banner`, `main-collection`, `collection-list-v2`, `collection-products-recommendation` |
| [templates/collection.partner-community.json](../../../../templates/collection.partner-community.json) | `collection-featured-banner`, `main-collection`, `collection-list-v2`, `collection-products-recommendation` |
| [templates/collection.recycled-heated-jacket.json](../../../../templates/collection.recycled-heated-jacket.json) | `collection-featured-banner`, `main-collection`, `collection-list-v2`, `collection-vertical-slider`, `collection-products-recommendation` |
| [templates/collection.recycled-heated-vest.json](../../../../templates/collection.recycled-heated-vest.json) | `collection-featured-banner`, `main-collection`, `collection-list-v2`, `collection-vertical-slider`, `collection-products-recommendation` |
| [templates/collection.riding-vehicle.json](../../../../templates/collection.riding-vehicle.json) | `collection-featured-banner`, `main-collection`, `collection-list-v2`, `collection-products-recommendation` |
| [templates/collection.search-box.json](../../../../templates/collection.search-box.json) | `collection-featured-banner`, `collection-list`, `main-collection`, `collection-list-v2`, `collection-products-recommendation` |
| [templates/collection.shop-recycled-heated-vest.json](../../../../templates/collection.shop-recycled-heated-vest.json) | `collection-featured-banner`, `collection-list`, `main-collection`, `collection-list-v2`, `collection-vertical-slider`, `collection-products-recommendation` |
| [templates/collection.ski.json](../../../../templates/collection.ski.json) | `collection-featured-banner`, `main-collection`, `collection-list-v2`, `collection-products-recommendation` |
| [templates/collection.snowboarding.json](../../../../templates/collection.snowboarding.json) | `collection-featured-banner`, `main-collection`, `collection-list-v2`, `collection-products-recommendation` |
| [templates/collection.stay-indoors.json](../../../../templates/collection.stay-indoors.json) | `collection-featured-banner`, `main-collection`, `collection-list-v2`, `collection-products-recommendation` |
| [templates/collection.the-creators-edit.json](../../../../templates/collection.the-creators-edit.json) | `collection-featured-banner`, `main-collection`, `collection-list-v2`, `collection-products-recommendation` |
| [templates/collection.tiki-s-pick-collection.json](../../../../templates/collection.tiki-s-pick-collection.json) | `collection-featured-banner`, `main-collection`, `collection-list-v2`, `collection-products-recommendation` |
| [templates/collection.unisex.json](../../../../templates/collection.unisex.json) | `collection-featured-banner`, `main-collection`, `collection-list-v2`, `collection-products-recommendation` |
| [templates/collection.volcano.json](../../../../templates/collection.volcano.json) | `collection-featured-banner`, `main-collection`, `collection-list-v2`, `collection-products-recommendation` |
| [templates/collection.waterproof-heated-jacket-2.json](../../../../templates/collection.waterproof-heated-jacket-2.json) | `collection-featured-banner`, `main-collection`, `collection-list-v2`, `collection-vertical-slider`, `collection-products-recommendation` |
| [templates/collection.waterproof-heated-jacket.json](../../../../templates/collection.waterproof-heated-jacket.json) | `collection-featured-banner`, `main-collection`, `collection-list-v2`, `collection-vertical-slider`, `collection-products-recommendation` |
| [templates/collection.women-s-collection.json](../../../../templates/collection.women-s-collection.json) | `collection-featured-banner`, `main-collection`, `collection-list-v2`, `collection-vertical-slider`, `collection-products-recommendation` |
| [templates/collection.womens-long-jacket.json](../../../../templates/collection.womens-long-jacket.json) | `collection-featured-banner`, `main-collection`, `collection-list-v2`, `collection-products-recommendation` |
| [templates/collection.work-outdoors.json](../../../../templates/collection.work-outdoors.json) | `collection-featured-banner`, `main-collection`, `collection-list-v2`, `collection-products-recommendation` |

JSON 模板数：61。独立 Liquid 输出：
- [templates/collection.quiz-targets-json.liquid](../../../../templates/collection.quiz-targets-json.liquid)

## Sections／Snippets／专用模板与调用点

下表的箭头目标为直接静态调用；`@L` 是调用方行号。模板统计为“定义实例数 / order 中启用实例数”，同模板多实例分别计数。未显示的资源仍可能由 layout 全局加载。

| 文件 | 模板统计 | 直接静态依赖（调用方位置） |
| --- | --- | --- |
| [sections/collection-faqs.liquid](../../../../sections/collection-faqs.liquid) | 43/0 | 无字面量 snippet／asset_url 调用（不代表无数据或 JS 依赖） |
| [sections/collection-featured-banner.liquid](../../../../sections/collection-featured-banner.liquid) | 61/61 | 无字面量 snippet／asset_url 调用（不代表无数据或 JS 依赖） |
| [sections/collection-list-v2.liquid](../../../../sections/collection-list-v2.liquid) | 61/61 | 无字面量 snippet／asset_url 调用（不代表无数据或 JS 依赖） |
| [sections/collection-list.liquid](../../../../sections/collection-list.liquid) | 61/3 | 无字面量 snippet／asset_url 调用（不代表无数据或 JS 依赖） |
| [sections/collection-products-recommendation.liquid](../../../../sections/collection-products-recommendation.liquid) | 61/61 | [product-item.liquid](../../../../snippets/product-item.liquid) @L106 |
| [sections/collection-vertical-slider.liquid](../../../../sections/collection-vertical-slider.liquid) | 61/18 | 无字面量 snippet／asset_url 调用（不代表无数据或 JS 依赖） |
| [sections/main-collection.liquid](../../../../sections/main-collection.liquid) | 61/61 | [product-collection.liquid](../../../../snippets/product-collection.liquid) @L724 |
| [snippets/okendo-reviews-product-rating-summary.liquid](../../../../snippets/okendo-reviews-product-rating-summary.liquid) | — | 无字面量 snippet／asset_url 调用（不代表无数据或 JS 依赖） |
| [snippets/product-badge.liquid](../../../../snippets/product-badge.liquid) | — | 无字面量 snippet／asset_url 调用（不代表无数据或 JS 依赖） |
| [snippets/product-collection.liquid](../../../../snippets/product-collection.liquid) | — | [product-badge.liquid](../../../../snippets/product-badge.liquid) @L28；[product-variant-colors.liquid](../../../../snippets/product-variant-colors.liquid) @L124；[okendo-reviews-product-rating-summary.liquid](../../../../snippets/okendo-reviews-product-rating-summary.liquid) @L166；[product-card-promotion.liquid](../../../../snippets/product-card-promotion.liquid) @L258 |
| [snippets/product-item.liquid](../../../../snippets/product-item.liquid) | — | [product-badge.liquid](../../../../snippets/product-badge.liquid) @L31；[product-variant-colors.liquid](../../../../snippets/product-variant-colors.liquid) @L135；[okendo-reviews-product-rating-summary.liquid](../../../../snippets/okendo-reviews-product-rating-summary.liquid) @L186；[product-card-promotion.liquid](../../../../snippets/product-card-promotion.liquid) @L273 |
| [snippets/product-card-promotion.liquid](../../../../snippets/product-card-promotion.liquid) | — | [product-nav-promotion.liquid](../../../../snippets/product-nav-promotion.liquid) @L13 |
| [snippets/product-variant-colors.liquid](../../../../snippets/product-variant-colors.liquid) | — | 无字面量 snippet／asset_url 调用（不代表无数据或 JS 依赖） |
| [templates/collection.quiz-targets-json.liquid](../../../../templates/collection.quiz-targets-json.liquid) | — | 无字面量 snippet／asset_url 调用（不代表无数据或 JS 依赖） |

## 资源与共享脚本

以下资源已核对实际加载标签或选择器／函数契约；vendor 库没有逐行审计。

- [assets/bootstrap-custom.css](../../../../assets/bootstrap-custom.css)
- [assets/bootstrap.bundle.min.js](../../../../assets/bootstrap.bundle.min.js)
- [assets/bootstrap.min.css](../../../../assets/bootstrap.min.css)
- [assets/collection.css](../../../../assets/collection.css)
- [assets/collection.js](../../../../assets/collection.js)
- [assets/global.js](../../../../assets/global.js)
- [assets/jquery.min.js](../../../../assets/jquery.min.js)
- [assets/main.js](../../../../assets/main.js)
- [assets/popup-cart.css](../../../../assets/popup-cart.css)
- [assets/popup-cart.js](../../../../assets/popup-cart.js)
- [assets/res-base.css](../../../../assets/res-base.css)
- [assets/res-font.css](../../../../assets/res-font.css)
- [assets/res-popup-cart.css](../../../../assets/res-popup-cart.css)
- [assets/res-product-item.css](../../../../assets/res-product-item.css)
- [assets/style.css](../../../../assets/style.css)
- [assets/swiper-bundle.min.css](../../../../assets/swiper-bundle.min.css)
- [assets/swiper-bundle.min.js](../../../../assets/swiper-bundle.min.js)
- [layout/theme.liquid](../../../../layout/theme.liquid)

外部数据／接口与消费者详见 architecture.md 和项目 module-map；此清单不把全局加载资源重复展开为 snippet 边。

## 配置依赖

- [config/settings_schema.json](../../../../config/settings_schema.json)：全局设置定义。
- [config/settings_data.json](../../../../config/settings_data.json)：本地配置与应用 embeds，不代表线上状态。
