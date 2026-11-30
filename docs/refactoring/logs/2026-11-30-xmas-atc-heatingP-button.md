# 2026-11-30 xmas Add to Cart 接入 heatingP-button

- 模块：跨模块（Christmas 页面 / xmas）
- 状态：完成（仅静态验证；未做浏览器、视觉或交互验证）
- 环境／源码基线：本地 `D:\zyl\theme-venustas`；未提交、未推送、未发布
- 执行依据：用户要求“add to cart 按钮要引用 heatingP-button，颜色值可以由模块父级决定”
- 实施范围：`assets/style.css`、`sections/xmas-flagship-gifts.liquid`、`sections/xmas-cart-savings.liquid`、`snippets/xmas-cart-pick.liquid`、本日志

## 目标与源码证据

- `snippets/heatingP-button.liquid` 只输出 `<a>`，不适合表单提交；现有 `snippets/product-new-battery-runtime-cards.liquid` 已有在其它元素上手动复用 `heatingP-button` 类与 `__label` 结构的先例。
- `assets/style.css` 的 `.heatingP-button` 定义基础尺寸、hover 位移动效和 primary/secondary 变体；primary 背景原为 `var(--color-brand, #b93205)`，hover 为固定 `#8f2403`。
- 旗舰礼赠按钮原为 `.btn-atc xmas-flagship-gifts__button`，颜色使用分组的 `--gift-accent`；购物车推荐商品的 Add to Cart 位于 `snippets/xmas-cart-pick.liquid`，best fit 为红底、其余为白描边。
- `btn-atc`、`atc-overlay`、`atc-spinner` 仍由现有 main.js / popup-cart.js 识别，必须保留。

## 实际变更

- `assets/style.css`：`.heatingP-button` 文字色改为 `var(--heatingP-button-color, #fff)`；`.heatingP-button--primary` 背景改为 `var(--heatingP-button-bg, var(--color-brand, #b93205))`，hover 改为 `var(--heatingP-button-bg-hover, #8f2403)`。未设置变量的现有模块行为不变。
- `sections/xmas-flagship-gifts.liquid`：两个 Add to Cart 按钮增加 `heatingP-button heatingP-button--primary`，文字包进 `heatingP-button__label`，补 `heatingP-button__icon` 箭头；原按钮自定义底色、字号、内边距等删除，仅保留宽度与 disabled 规则。分组设置 `--heatingP-button-bg`／`--heatingP-button-bg-hover`，红组 `#b93205`／`#8f2403`，金组 `#bc8d00`／`#8f6a00`。
- `sections/xmas-cart-savings.liquid`：推荐卡片按钮改为 100% 宽、最小宽 0、最小高 48 的布局；颜色交给 heatingP-button 变体。best fit 卡片作为父级提供 `--heatingP-button-bg`／`--heatingP-button-bg-hover`，非 best fit 使用 `heatingP-button--secondary`。`Go to cart & pay` 不属于 Add to Cart，保留原样式。
- `snippets/xmas-cart-pick.liquid`：两个 Add to Cart 分支按 `best_fit` 选择 primary／secondary，文字与 spinner 包进 `heatingP-button__label`，现有 chevron 增加 `heatingP-button__icon` 类。
- 保留 `btn-atc`、`atc-overlay`、`atc-spinner` 结构，避免影响既有加购和弹窗逻辑。

## 验证

- `xmas-flagship-gifts.liquid`、`xmas-cart-savings.liquid`、`xmas-cart-pick.liquid` 的 Liquid `if/endif`、`for/endfor` 数量一致；两个 section 的 CSS 大括号分别为 133/133、237/237。
- 用相关 section、snippet 和 JS 组成的临时主题运行 `shopify theme check`：**0 offenses**。
- 未启动浏览器，未验证 hover 动效、spinner、加购请求和移动端布局。

## 风险、回退与遗留

- 按钮高度、字号、内边距改为 heatingP-button 基础值，旗舰按钮视觉尺寸会与旧样式略有差异；宽度仍由模块控制。
- 颜色通过 CSS 变量由父级传入；父级未设置变量时沿用 `--color-brand` 与原 hover 色。
- 回退：还原 `assets/style.css` 三处变量、两个 section 的按钮样式与 markup、`xmas-cart-pick` 的两个按钮；`Go to cart & pay` 未改。
- 未自动进入其他模块，等待审核。
