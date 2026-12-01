# 2026-12-01 搜索页卡片统一到 product-item

- 模块：跨模块（搜索页 main-search + 共享卡片 product-item）
- 状态：完成（静态检查，未做浏览器验证）
- 环境／源码基线：本地 `theme-venustas`，工作区未提交
- 批准依据：用户「保证都能使用新卡片，load more 也能使用新卡片，整个布局没问题」
- 批准范围：搜索页三处卡片引用、`product-item` 色板包装层、必要样式；不改筛选／排序／分页逻辑

## 目标与源码证据

搜索页原用 `snippets/search-product-item.liquid`，与集合页／推荐位的 `product-item` 是两套卡片。卡片在搜索页有 **三条独立产出路径**，都必须改：

| 路径 | 代码位置 | 作用 |
| --- | --- | --- |
| 首屏服务端渲染 | `sections/main-search.liquid` L780 | 前 8 个卡片（`initial_product_count`） |
| 滚动 / Load More | `sections/main-search.liquid` L907 的 `{% capture product_html %}` 写入 `window.SearchData.products[].html`，L1171 `wrapper.innerHTML = item.html` | 追加卡片 |
| 筛选 / 排序后重渲染 | JS L1442 `fetch(url + '&view=ajax')` → `templates/search.ajax.liquid` L13 的 `"html"` 字段 | 筛选后整批重渲染 |

原 `search-product-item` 与 `product-item` 的差异（替换后行为变化）：底部整行 Add 改为图片上 quick add；`custom-label`（`custom_tag`）移除；Proviews 星级徽章 `prorw_preview_badge_setup` 不再输出（仅保留 Okendo）；缺货文字按钮改为禁用灰按钮；收藏按钮移动端改到主图右上。

不依赖卡片结构的部分已核对：`applySwatchFallbacks` 在两条动态路径都显式调用（L1175、L1474）；quick add 与 `popup-atc` 走 `document` 级委托（`assets/main.js` L206、L553），`atc-form` 提交走 `assets/popup-cart.js` L124 委托，动态插入的卡片可用；筛选／计数／分页只用 `SearchData` 数组与 `product_count`，不读卡片 DOM。

## 实际变更

- `sections/main-search.liquid` L780：`search-product-item` → `product-item`，并传 `image_sizes`。
- `sections/main-search.liquid` L907：同上（Load More 数据源）。
- `templates/search.ajax.liquid` L13：同上（筛选后 `view=ajax` 数据源）。
- `snippets/product-item.liquid` L63–67：`.block-variant-options` 改用与同文件 `card_features`／`card_promotion` 一致的 `capture + strip + if` 写法，无色板（单变体或无 Color 选项）时不再输出空包装层。原因：`res-product-item.css` 给该容器 `margin-top:10px; padding-bottom:20px !important`，空 div 会在卡片底部留约 30px 空白，在搜索页 3 列密集布局里比推荐位更明显。
- `image_sizes` 取值：`(max-width: 575px) 100vw, (max-width: 1279px) 45vw, 25vw`，对应搜索栅格 —— <576 单列、576–899 两／三列、900–1279 两列（`#search-results-container` 的 grid 覆盖）、≥1280 三列（`col-lg-4`）。

未改：`search-product-item.liquid` 文件保留（当前无引用）、`assets/search.css` 中已失效的 `.search-product-item` 规则、筛选／排序／分页／tab 逻辑、`main-collection.liquid`（仍用 `product-collection`）。

## 验证

- 静态核对三处引用全部改为 `product-item`，全仓搜索 `search-product-item` 只剩文档与 `search.css` 死规则。
- 静态核对布局约束：卡片外层仍是 `.search-item`（`col-lg-4 col-md-4 col-sm-6`，`#search-results-container` 在 900–1279px 为两列 grid），媒体区仍是 `.product-image`（`style.css` 的 `aspect-ratio: 10/13`），与旧卡一致；`.product-item{height:100%}` 为原有全局规则，等高行为不变。
- 未启动浏览器、未截图、未做交互或视觉验证；移动端 quick add、Swym 收藏在动态插入卡片上的实际表现未实测。

## 文档与决策

- 未新增 ADR：属于 `module-map` 中「统一卡片」方向的既定延续，无新方案取舍。
- 索引更新：`docs/refactoring/README.md`、`modules/collection/README.md`、`modules/collection/files.md`。

## 风险、回退与遗留

- 风险：搜索页卡片不再显示 `custom-label` 文案与 Proviews 星级；如搜索页需要这两个字段，应在 `product-item` 内按调用方条件补回，而不是回退整卡。
- 风险：`product-item` 空色板包装层的移除会影响所有调用方（推荐位、活动页等）中无色板商品的卡片底部留白，属布局回退项，需视觉确认。
- 回退：三处 render 改回 `search-product-item` 即可（该 snippet 未删除）；`product-item.liquid` 还原包装层。
- 遗留：`snippets/search-product-item.liquid` 与 `assets/search.css` L157–193 的 `.search-product-item` 规则已成为死代码，确认无人使用后可一并删除。
