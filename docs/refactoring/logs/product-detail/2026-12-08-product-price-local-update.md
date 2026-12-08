# 2026-12-08 商品页变体价格改为本地即时计算

- 模块：Product Detail（商品详情页价格、吸顶导航价格、促销行金额与积分）
- 状态：完成（静态核对，未做浏览器实测）
- 环境／源码基线：本地 `D:\zyl\master\theme-venustas`；未连接线上主题、未提交
- 批准依据：2026-12-08 会话，用户确认"按三个文件改"，随后确认改用方案 A（对齐导航的 `Intl` 格式化，删除自建 `money_format` formatter）
- 批准范围：`sections/main-product.liquid`、`sections/product-nav.liquid`、`assets/global.js`；不含 `product.js`、CSS、schema

## 目标与源码证据

问题：切换变体后价格要等数秒才变。

- PDP 使用 `<variant-radios>`（`snippets/product-variant.liquid` L10），继承 `VariantSelects.onVariantChange()`，切换后调用 `renderProductInfo()`。
- 改前 `renderProductInfo()`（`assets/global.js`，约 L899–974）请求的是 **整页地址** `product.url + '?variant=ID'`，再用 `DOMParser` 全量解析，才替换 `.price-item--regular`；响应到达前价格不会变化。
- 同一次切换在 `assets/product.js` L2315–2318 还有第二次整页请求（库存 app），本次按用户要求未动。
- 该请求同时承担 `.main-nav-header-section`（`sections/product-nav.liquid` L537 起的吸顶导航）价格同步，因此不能只删 fetch。
- 变体价格本就在页面内：`<variant-radios>` 内的 `product.variants | json` 含每个变体的 `price`、`compare_at_price`（分）。
- 改前两个死分支/缺陷：`document.getElementById('price')` 与 `.discount-tag` 在本主题不存在（空跑）；划线价仅在"新变体有促销价"时被替换，旧划线价不会移除。
- 会员积分由 `.product-main-promotion [data-promotion-price-cents]` 驱动（`assets/product.js` L3486–3494）；Extra 折扣价由促销行的 `data-promotion-type/value`（`snippets/product-nav-promotion.liquid` L142）决定，两者都只依赖变体价格。
- 客户端货币格式化的既有标准：`assets/product-nav-new.js` L23–25 用 `Intl.NumberFormat(locale, {style:'currency', currency})`；购买弹窗 `main.js` L1119–1125 走 `Shopify.formatMoney`，而该函数在主题内无定义（仅调用处有 `window.Shopify.formatMoney` 判断），实际会落到 `'$' + toFixed(2)`。

## 实际变更

1. `sections/main-product.liquid`
   - 在 `<section class="product">` 前输出一次性配置：`<script type="application/json" data-product-price-format>{"locale": request.locale.iso_code, "currency": cart.currency.iso_code}</script>`，供 `Intl` 使用，与导航同一套货币来源。
   - 价格块划线价改为始终输出，`{% unless current_variant.compare_at_price > current_variant.price %} hidden{% endunless %}`（原为 `price != compare_at_price` 时才输出），与 `snippets/product-edit-option.liquid` 的 `.original` 写法一致。
2. `sections/product-nav.liquid`
   - 吸顶导航划线价同样改为始终输出 + `hidden`（原为 `compare_at_price` 为真值时才输出），使 JS 可显隐。
3. `assets/global.js`
   - 新增 `getPriceFormatter()`（`Intl.NumberFormat`）、`formatPrice(cents)`、`setPriceText()`（元素有子 `span` 时改写子节点，保留导航价格的响应式字号类）。
   - 新增 `updateVariantPrice()`：主价格、划线价文本与显隐、吸顶导航价格；随后按 `data-promotion-type/value` 重算 `data-promotion-price-cents` 与 `[data-nav-promotion-discount-price]` 文案，并派发 `product:promotion-updated`，由现有 `ProductMemberPoints` 取整生成积分。
   - 删除 `renderProductInfo()`（整页 fetch + 死分支），`onVariantChange()` 改为调用 `updateVariantPrice()`。
4. 输出约定不变：价格节点类名、`data-*` 属性、促销行结构未改，无新增 CSS。

## 验证

仅静态核对：

- `node --check assets/global.js` 通过；全文件无 `renderProductInfo`、`formatProductMoney`、`formatMoneyWithFormat` 残留。
- Liquid 配对：`main-product.liquid` if/endif 53/53、unless/endunless 2/2、case/endcase 1/1、for/endfor 16/16、capture/endcapture 2/2；`product-nav.liquid` if/endif 5/5、unless/endunless 2/2、for/endfor 3/3。
- 规则推演：无促销价（`compare_at_price` 为 null 或 ≤ price）→ 划线价 `hidden`；有促销价 → 显示并替换文本；Extra 百分比按整数除法取整与 Liquid 一致，金额按分相减并下限 0；`Free`/`Get` 无 `data-promotion-type` 时只更新价格；`hidden` 无作者 `display` 覆盖（已核对 CSS）。
- 未执行浏览器、主题渲染或真实商品验证。

## 文档与决策

- 新增本日志并在知识库入口索引。
- 实现取舍：初版自建 5 种 `money_format` 占位符的 formatter（约 86 行）以保证与 `money | prepend: curSym` 逐字符一致；评审后确认主题既有实时价格（`product-nav-new.js`）使用 `Intl`，改为同一套后代码降至约 70 行，并删掉 `shop.money_format` 的 Liquid 输出。
- 不新增 ADR：展示层计算位置前移与格式化方式统一，数据契约未变。

## 风险、回退与遗留

- CAD／多货币访客：服务端首屏为 `C$129.00`，点击变体后按 `Intl` 变为 `CA$129.00`，与导航现有表现一致；要完全一致需改回 `money_format` 方案或改为预格式化 JSON。
- 划线价判定由「PDP `!=`／导航 truthy」统一为 `>`，等于价的异常数据不再显示删除线（有意为之）。
- 促销行文案与图标不随变体变化，只有金额与 cents 本地重算。
- `assets/product.js` 的库存整页请求与导航 iframe 轮询未动，切换变体仍会产生整页网络请求（不再阻塞价格），按用户要求另行处理。
- 回退：恢复 `renderProductInfo()` 与两处划线价的 `{% if %}` 条件即可。
- 遗留：真实商品、CAD/多货币、Extra 百分比与金额三类文案未在浏览器验证；不自动提交、推送或发布。
