# 2026-12-01 product-item Quick add 打开弹窗不再闪现 loading

- 模块：Collection（`product-item`／`product-card-media`，共享 `assets/main.js`）
- 状态：完成（静态验证；未浏览器实测）
- 环境／源码基线：本地 `D:\zyl\theme-venustas`，分支 `feature/menu`；未提交、未推送、未发布
- 执行依据：用户 2026-12-01 提供截图并说明“产品卡片的加购按钮只是打开弹窗，不应该出现加载条，打开弹窗是很快的事情”，点名 @product-item
- 实施范围：`assets/main.js` 的 `BTN_SEL` 弹窗打开处理器、Collection 档案、本日志、README；不改 Liquid、CSS、schema、单变体真实加购和 YML 弹窗逻辑

## 目标与源码证据

- `snippets/product-card-media.liquid:105-121`：单变体 quick add 是 `.atc-form` submit，由 `popup-cart.js` 调用购物车 API 加购，按钮 loading 对应真实请求，保留。
- `snippets/product-card-media.liquid:137-152`：多变体 quick add 是 `.form-btn.popup-atc` + `data-popup-handle`，只打开商品编辑弹窗；首次请求 `products/<handle>?view=popup` 取弹窗 HTML，不调用购物车加购 API，之后复用已加载的 `.ajax-popup-wrap`／`popupRequestCache`。
- `assets/main.js:1432-1460`（修改前）：`BTN_SEL` 点击先 `setBtnLoading($btn,true)`（隐藏首个 span、显示 `.atc-overlay`），再 `loadPopupFromProductPage`／`openPopup`，完成后复位。缓存命中时 loading 在同一轮微任务内开关，仍会闪一下；用户截图即该红色按钮 loading 态。
- 用户描述的产品为多变体商品；单变体商品会真实加购，不属于本次问题。

## 实际变更

1. `assets/main.js`：在 `BTN_SEL` 处理器里增加 `isProductCard = $btn.closest('.product-item').length > 0`；`.product-item` 内的多变体 quick add 跳过 `setBtnLoading(true/false)`，只执行弹窗加载／打开。购物车抽屉 YML 等非 product-item 的 `.form-btn.popup-atc .btn-atc` 保持原 loading。
2. 文档：Collection architecture 补充 quick add 的 loading 口径；Collection README 与全局 README 增加本日志索引。

## 验证

实际执行（静态）：

- `node --check assets/main.js` 通过。
- 静态核对：`setBtnLoading` 函数仍被非 product-item 的 popup-atc 使用；product-item 多变体按钮当前只走 `loadPopupFromProductPage`／`openPopup`；单变体 `.atc-form` 与 `popup-cart.js` 的 `.atc-overlay` 未改；YML 按钮位于 `#popup-cart`，不在 `.product-item` 内，loading 仍生效。
- `git diff --check` 通过；`git status --short` 仅本次业务文件与文档。
- 未启动浏览器，未验证真实缓存命中、网络较慢、快速双击、移动端 quick add 或线上主题。

## 文档与决策

- 无新增 ADR：只调整 product-item 多变体 quick add 的视觉反馈，购物车 API、弹窗 HTML 与 `cart:updated` 契约未变。
- 更新 Collection architecture／README 与全局 README；不改 module-map。

## 风险、回退与遗留

- 首次打开某商品弹窗仍需加载 `products/<handle>?view=popup`，现在按钮没有 loading 反馈；用户明确表示打开很快，且成功后缓存。网络慢或失败时仍会弹出原来的错误提示，但按钮本身没有等待态。
- 按钮不再被 `pointer-events:none` 禁用；快速双击可能重复调用 `loadPopupFromProductPage`，已有 `$existingWrap`／`popupRequestCache` 复用，最坏是 `openPopup` 对同一对象调用两次。未浏览器验证。
- 单变体 quick add 仍是真实加购并保留 loading；如果测试的是单变体商品，看到 loading 属预期。
- 回退：去掉 `isProductCard` 条件，恢复无条件 `setBtnLoading(true/false)`；无数据迁移。不自动提交、推送或发布。
