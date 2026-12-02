# 2026-12-01 主集合换新卡片核对 + 移除 custom-label／Proviews

- 模块：collection（主集合 + 搜索页旧卡清理）
- 状态：完成（静态检查，未做浏览器验证）
- 环境／源码基线：本地 `theme-venustas`，非 git 仓库，工作区未提交
- 批准依据：用户「custom-label 和 Proviews 星级不要，删掉，列表页可以接受 quick add」（承接上一轮对主集合换卡的确认）
- 批准范围：主集合卡片 render、卡片图片 `sizes`、旧卡内的 custom-label／Proviews 区块；不改筛选／排序／分页逻辑

## 目标与源码证据

### 主集合当前状态

`sections/main-collection.liquid` L769 已是 `{% render 'product-item' %}`。**该替换不是本轮会话内做的**：本轮开始读取时已是 `product-item`（`sale_badge_type`／`badge_detail` 参数同时消失），本轮只做核对与后续调整。

改动前的 `{% render 'product-collection' %}` 参数 `sale_badge_type` 本身也被旧 snippet 内的 `assign sale_badge_type = 'discount'` 覆盖，主集合 schema 也没有该 setting，因此换卡不影响后台设置。

### 主集合的列数与图片 sizes

| 视口 | 列数 | 依据 |
| --- | --- | --- |
| < 768px | 2 | `collection.css` `.main-collection .main-collection-product-list .products-row` |
| 768–899px | 3 | `main-collection.liquid` 的 `.grid { repeat(3, 1fr) }`，此区间无覆盖 |
| 900–1279px | 2 | `main-collection.liquid` L153–156 |
| ≥ 1280px | 3 | `.grid` 基础规则 |

原 `image_sizes: '(max-width: 899px) 50vw, 33vw'` 在 900–1279px（实际是 2 列、卡片约占一半宽度）会按 33vw 取值偏小，改为 `'(max-width: 1279px) 50vw, 33vw'`。

### Load More 与筛选路径（均为服务端渲染，自动跟随 section）

- Load More：`assets/collection.js` L539 `$(document).on('click', '.load-more-btn')` → L555 `$data.find('.main-collection-product-list .products')` → L559 追加到 `.products-row`，随后 L561 重跑 `applySwatchFallbacks`，L585 派发 `swym:collections-loaded`。
- 滚动到底自动触发：同文件 L593–606 点击同一个按钮。
- 筛选／排序：同文件 L419–429 用新 HTML 整体替换 `.main-collection-product-list`，再跑 `applySwatchFallbacks`。
- 两条路径抓的都是同一 section 的服务端输出，卡片类型由 section 的 render 决定，不需要额外改 JS。

## 实际变更

- `sections/main-collection.liquid` L769：`image_sizes` 由 `'(max-width: 899px) 50vw, 33vw'` 改为 `'(max-width: 1279px) 50vw, 33vw'`。
- `snippets/product-collection.liquid`：删除 Proviews 徽章块（`prorw_preview_badge_setup`，含 `proviews.totalReviewCount` 条件）与 `custom-label` 块（含仅为它服务的 `product_label` liquid 赋值）。
- `snippets/search-product-item.liquid`：删除 Proviews 徽章（原与收藏按钮同在一个 `if` 包裹内，删除后收藏按钮保留为独立块）与 `custom-label` 块。
- 两个旧 snippet 均已无引用（`product-collection` 在主集合换卡后、`search-product-item` 在搜索页换卡后），本轮仅按「删掉」清理其内部两块，未删除文件。

未改：`snippets/row-product-item.liquid`、`snippets/column-product-item.liquid`（`templates/page.campaign.json` 在用）、`sections/main-product.liquid` 中的同类 `custom-label`／`prorw_preview_badge_setup` 区块。

## 验证

- 静态核对 `main-collection.liquid` 内已无 `product-collection` 引用；`product-item` 的加购链路（单变体 `.atc-form`、多变体 `data-popup-handle`）与 quick add 委托事件在动态追加节点上可用。
- 对两个被改 snippet 做标签配平计数：`if/endif` 19/19、`for/endfor` 4/4、`<div>`/`</div>` 25/25 与 23/23、`form/endform` 1/1。
- 未启动浏览器、未截图、未做筛选／Load More 实跑；移动端 768–899px 的三列与卡片移动样式叠加表现未实测。

## 文档与决策

- 未新增 ADR。
- 索引更新：`docs/refactoring/README.md`、`modules/collection/README.md`、`modules/collection/files.md`。

## 风险、回退与遗留

- 风险：主集合卡片外观与交互已切换到新卡（底部 Add 变为图片 quick add；无 `custom-label`／Proviews），这是已确认的取舍，但会同时改变 900–1279px 的图片尺寸取值。
- 回退：`main-collection.liquid` L769 改回 `product-collection`、恢复 `image_sizes`；两个旧 snippet 的两块内容需按本次日志恢复（非 git 仓库，无版本回退）。
- 遗留 1：`snippets/product-collection.liquid`、`snippets/search-product-item.liquid` 已无引用；`assets/search.css` L157–193 的 `.search-product-item` 规则、`assets/collection.css` 的 `.main-collection .product-collection-title` 规则同为死代码，确认后可一并删除。
- 遗留 2：campaign 页 row／column 卡片与 PDP 仍保留 `custom-label` 与 Proviews 星级，是否同步删除待确认。
