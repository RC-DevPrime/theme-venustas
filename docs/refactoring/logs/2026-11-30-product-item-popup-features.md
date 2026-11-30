# 2026-11-30 商品弹窗 temperature · custom_tag 特性行抽成 snippet

- 模块：跨模块（Product Detail / 弹窗）
- 状态：完成（仅静态验证；未做浏览器、视觉或交互验证）
- 环境／源码基线：本地 `D:\zyl\theme-venustas`；未提交、未推送、未发布
- 执行依据：用户要求把 `temperature · custom_tag` 两个特性值抽成 snippet，前缀使用 product-item，并按给定样式展示
- 实施范围：新增 `snippets/product-item-popup-features.liquid`；修改 `snippets/product-edit-option.liquid`、`snippets/product-update-popup.liquid`、`assets/style.css`；新增本日志

## 目标与源码证据

- `snippets/product-edit-option.liquid` 与 `snippets/product-update-popup.liquid` 各自重复一段完全相同的 Liquid：读取 `product.metafields.custom.temperature` 与 `custom_tag`，输出为 `<p class="product-popup-features">`。
- `assets/style.css` 已有 `.product-popup-features` 规则：桌面 14px、`#515151`、line-height 1.4；移动端 12px。用户本次指定 12px、`var(--Venustas-5, #515151)`、Montserrat 400、normal。
- 项目现有 snippet 使用 `product-item` 作为命名基础（如 `product-item.liquid`、`column-product-item.liquid`）。

## 实际变更

- 新增 `snippets/product-item-popup-features.liquid`：接收 `product`，读取 temperature 与 custom_tag，任一非空才输出 `<p class="product-popup-features">`，保留 `escape` 和 ` · ` 分隔符；product 为空时不输出。
- `snippets/product-edit-option.liquid`、`snippets/product-update-popup.liquid`：删除重复的 Liquid 与 markup，统一改为 `{% render 'product-item-popup-features', product: product %}`。
- `assets/style.css`：`.product-popup-features` 桌面规则改为 `color: var(--Venustas-5, #515151)`、`font-family: 'Montserrat', sans-serif`、`font-size: 12px`、`font-style: normal`、`font-weight: 400`、`line-height: normal`；移动端去掉重复的 `font-size: 12px`，只保留 6px 下边距。

## 验证

- 新 snippet 的 Liquid `if/endif` 5/5；两个修改后的弹窗 snippet 条件数分别 2/2、1/1。
- 仅含新 snippet 的临时主题运行 `shopify theme check`：**0 offenses**。
- 含两个弹窗 snippet 的临时主题运行 `shopify theme check`：新 snippet 无 offense；两个父 snippet 的 2 个 `ImgWidthAndHeight` 错误为改动前已有的图片 markup，不在本次范围。
- 未启动浏览器，未验证弹窗内实际字号、行高和颜色。

## 风险、回退与遗留

- 用户写的“prodct-item”按现有拼写规范落为 `product-item` 前缀；如必须使用 `prodct-item`，需重命名文件并同步两处 render。
- `--Venustas-5` 变量当前未在主题中定义，实际颜色走 `#515151` 回退；后续定义该变量即可自动生效。
- 回退：删除新 snippet，恢复两个弹窗 snippet 内联块，并还原 style.css 的桌面/移动规则。
- 未自动进入其他模块，等待审核。
