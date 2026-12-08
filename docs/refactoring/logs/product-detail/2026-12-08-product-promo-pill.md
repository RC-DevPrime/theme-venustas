# 2026-12-08 商品页 Extra 促销行改为渐变胶囊

- 模块：Product Detail（价格区促销行）
- 状态：完成（静态核对，未做浏览器实测）
- 环境／源码基线：本地 `D:\zyl\master\theme-venustas`；未连接线上主题、未提交
- 批准依据：2026-12-08 会话，用户提供设计截图并指定 `border-radius: var(--corner-radius-999, 999px)`、`linear-gradient(90deg, #531602 0%, #EB410D 100%)`、`font-size:13px`、`font-weight:700`、图标 `14×14`
- 批准范围：仅商品详情页（`.product .product-main-promotion`）的促销行样式

## 目标与源码证据

- 改前 PDP 促销行为纯文本：`.product .product-main-promotion .product-nav-new__panel-promotion`（`assets/product.css` L483）为 `display:flex`、`gap:4px`、`14px/600`、无底色；图标 `16×16`（L494）。
- 颜色来自 `snippets/product-nav-promotion.liquid` L142 的内联 `style="color: {{ promotion_color }}"`（Extra 为 `#FF5F00`），子节点为内联 `color: inherit`；因此想改成白字必须覆盖内联样式。
- 图标 `promotion-tag`（`snippets/heating-icons.liquid` L100–107）使用 `stroke="currentColor"`、`viewBox="0 0 14 14"`，可直接跟随文字色并适配 14×14。
- 折扣价节点 `[data-nav-promotion-discount-price]` 仅在有折扣价时输出，且此时父节点带 `data-promotion-type`（便于只作用于 Extra 类促销）。

## 实际变更

`assets/product.css`（L505 起新增，原规则未改）：

- 新增 `.product .product-main-promotion .product-nav-new__panel-promotion[data-promotion-type]`：`display:inline-flex`、`max-width:100%`、`padding:10px 14px`、`gap:8px`、`border-radius:var(--corner-radius-999, 999px)`、指定渐变背景、`color:#fff`（`!important` 覆盖内联色）、`font-size:13px`、`font-weight:700`、`line-height:1.2`。
- 新增对应的图标规则：`flex:0 0 14px`、`16px→14px`、`margin-top:0`（原 L494 为 16px 且上边距 2px）。
- `Free`／`Get` 等无折扣价的促销行不带 `data-promotion-type`，保持原有纯文本样式。

按截图反推的取值：截图内胶囊高 35px、文字色纯白 `#FFF`、图标约 13×13、左右留白约 14px、图标与文字间距约 8px，与 `13px` 字号 + `line-height:1.2` + `padding:10px 14px` 吻合。

## 验证

仅静态核对：

- `assets/product.css` 花括号配平（370/370）。
- 选择器优先级：`[data-promotion-type]` 规则（0,4,0）高于基础规则（0,3,0）与移动端 `font-size:12px` 覆盖（L1738），因此胶囊内统一 13px。
- 白色文字通过 `!important` 覆盖内联 `#FF5F00`；子节点内联 `color: inherit` 继承为白色；图标 `currentColor` 同步变白。
- 未在浏览器渲染比对设计稿。

## 风险、回退与遗留

- 移动端原本把促销行字号降为 12px，胶囊内按本次设计固定 13px；如需移动端更小，需另加媒体查询。
- 胶囊内文案整体（含 `· $137.99`）在一行内展示，超长文案会换行但仍保持胶囊圆角（保留 `flex-wrap:wrap`、`max-width:100%`）。
- `!important` 仅此一处，用于覆盖组件内联颜色；若要彻底去掉，需改 `product-nav-promotion` 的输出方式（会影响卡片与导航复用方），本次未做。
- 回退：删除新增的两条规则即可恢复原文本样式。
- 遗留：真实商品（Extra 百分比／金额两种文案）未在浏览器验证；不自动提交、推送或发布。
