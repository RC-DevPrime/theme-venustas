# 2026-11-30 编辑弹窗价格与选项不一致、切换不刷新

- 模块：跨模块（Product Detail 编辑弹窗、Header 购物车抽屉、主购物车页）
- 状态：部分完成（静态检查通过；未做浏览器或线上验证，待用户确认）
- 环境／源码基线：本地工作区 `D:\zyl\master\theme-venustas`，未提交、未推送、未发布
- 批准依据：用户 2026-11-30 反馈“价格不是变体价格、切换只展示一个价格”，随后提供弹窗与商品页对比截图，指出弹窗价格 $119.99 与商品页 $129.99 不一致，并要求参考 `main-product` 的 `product.selected_or_first_available_variant.price` 写法
- 批准范围：`snippets/edit-product-variant.liquid`、`snippets/product-edit-option.liquid`、`snippets/product-update-popup.liquid` 的价格区、`assets/main.js` 弹窗价格同步；不改布局、图片、schema

## 目标与源码证据

- 截图弹窗的价格行带 `From ` 前缀，而全仓只有 [product-edit-option.liquid:45](../../../snippets/product-edit-option.liquid#L45) 输出 `.price-from`，说明出问题的是商品页／AJAX 的“Edit Option”弹窗，同样问题的逻辑也存在于购物车弹窗。
- 根因 1（选项与价格取的不是同一个变体）：[edit-product-variant.liquid:12](../../../snippets/edit-product-variant.liquid#L12) 用 `product.selected_or_first_available_variant` 决定高亮项与单选框，完全忽略调用方传入的 `selected_variant`；而两个弹窗的价格用的是各自的 `active_variant`（购物车弹窗是行内变体／商品页弹窗是 `selected_variant`）。两者不同时就会出现“高亮 Pocket-Heating、价格却是另一个变体的 $119.99”。
- 根因 2（切换后不更新）：商品页弹窗的选项点击只走 `refreshPopupVariantUI()`（可用性 + 主图），没有任何价格刷新代码；价格刷新此前只写在购物车弹窗的 `initPopupItem()` 里。
- 根因 3（打开就是旧价格）：`main-product` 在渲染时把 `product.selected_or_first_available_variant` 烘进隐藏弹窗，之后用户在商品页切换变体不会回写弹窗，打开即显示页面加载时的变体价格。
- 根因 4（`From` 语义错误）：弹窗始终对应一个具体变体，仍按 `product.price_varies` 输出 `From`，与商品页展示的单价不一致。

## 实际变更

1. `snippets/edit-product-variant.liquid`：新增 `variant_for_options = selected_variant | default: product.selected_or_first_available_variant`，高亮项、单选框 `checked`、`legend` 值以及不可用判断（`option1`／`option2`）统一改用该变体；Color 分支的 `option.selected_value` 改为同一个 `selected_option_value`。选项高亮与价格从此取自同一变体。
2. `snippets/product-edit-option.liquid`：去掉 `From ` 前缀，价格即所选变体单价（同 `main-product` 写法），保留 `.final .money`／`.original .money`。
3. `snippets/product-update-popup.liquid`：价格与划线价取 `active_variant.price`／`active_variant.compare_at_price` 单价（不再用 `item.final_line_price`）。
4. `assets/main.js`（弹窗公共段新增）：
   - `formatPopupPrice()`、`getItemSelections()`、`findVariantBySelections()`、`syncPopupItemPrice()`：按当前高亮选项匹配变体后写主价、划线价（无 `compare_at_price` 时隐藏），并移除 `.price-from`。
   - 选项点击／单选框 `change` 后调用 `syncPopupItemPrice()`，商品页弹窗与购物车弹窗共用同一条刷新路径。
   - 新增 `syncPopupToPageVariant()` 与 `initOpenedPopup()`：打开弹窗时按页面当前变体（`#main-product-id`／`#main-product-id-nav`）对齐选项再定价；`openPopup()` 与 `.popup-atc` 按钮（`data-popup-id`，商品页入口）都走同一初始化。
5. `assets/main.js`（购物车弹窗段，上一轮）：`updatePriceImageForPopup()` 改为单价 + `formatPopupMoney()`、`.money` 缺失回退、划线价 `removeAttr('hidden')`；`refreshItemState()` 用 `try/catch` 隔离可用性逻辑、价格单独执行；`findRadioByValue()` 替代属性选择器；`recomputeAvailabilityForItem` 用 `attr('data-option-value')` + 字符串比较（`.data()` 会把 `"2"` 变成数字 2 导致全部选项判为不可选）。

## 验证

- `node --check assets/main.js` 通过。
- 静态核对：`.final .money`、`.original .money`、`fieldset.variant[data-option-position]`、`input.nav-variant-radio` 在两个弹窗标记中均存在；`syncPopupItemPrice()` 只在 `.product-update-item` 内取值，ADD MORE 多行互不覆盖。
- 未启动浏览器、未在主题编辑器或线上预览验证；`Shopify.money_format` 在商品页的可用性沿用主题既有行为。

## 文档与决策

- 更新本任务日志；索引已更新至 [README.md](../README.md)。
- 价格口径统一为“所选变体单价”，与 `main-product` 一致；此前 [2026-11-28 商品信息区日志](2026-11-28-popup-product-summary.md) 的“购物车弹窗用行总价”作废。
- 不新增 ADR。

## 风险、回退与遗留

- 风险：弹窗价格不体现优惠码／行级折扣，与购物车行总价可能不同。
- 风险：移除 `From ` 后，从集合卡片打开弹窗（未传变体）时展示的是该商品默认变体价，而不是区间最低价。
- 风险：`#main-product-id` 不存在（非商品页）时 `syncPopupToPageVariant()` 直接返回，不改变原有行为。
- 回退：还原上述四个文件的差异即可，无数据结构变更。
- 遗留：未验证商品页弹窗与购物车弹窗的真实切换表现、ADD MORE 多行独立定价、移动端抽屉入口。
