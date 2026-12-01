# 2026-11-30 product-item 商品卡改造（主图 snippet + quick add）

- 模块：collection（product-item 同时被推荐区、文章相关商品、活动 section 复用）
- 状态：完成（仅静态检查）
- 环境／源码基线：本地工作区 `D:\zyl\master\theme-venustas`，未连接线上主题或浏览器
- 批准依据：用户 2026-11-30 提供桌面／移动／hover 三张设计图并说明改造要求；随后通过方案审批（仅改 product-item、移除底部 Add、标签只显示 New、quick add 取代 Add）
- 批准范围：`snippets/product-item.liquid`、新增 `snippets/product-card-media.liquid`、`assets/res-product-item.css`；不改 `product-collection`、`search-product-item`、schema、JSON 模板和 JavaScript

## 目标与源码证据

- 原 `snippets/product-item.liquid`：图片区（内联折扣、`product-badge`、变体图、hover 图）→ 色板 → 收藏 → 渐变 custom-label → 标题 → Okendo 星级 → 价格 + 底部 Add → 促销行。
- 原卡片没有 quick add；底部 Add 对单变体使用 `.atc-form`，对多变体使用 `.form-btn.popup-atc`。
- `assets/popup-cart.js` 的 `.atc-form` submit 负责单变体 AJAX 加购；`assets/main.js` 的 `.form-btn.popup-atc .btn-atc` 负责加载并打开商品编辑弹窗；`main.js` 的 `.product-item .product-image` 点击会跳转商品页。
- `snippets/sale-badge.liquid`、`snippets/product-badge.liquid`、`snippets/product-item-popup-features.liquid`、`snippets/product-card-promotion.liquid`、`snippets/product-variant-colors.liquid` 已可复用。
- `assets/res-product-item.css` 由 `layout/theme.liquid` 全局加载，在 `style.css` 之后；本次新样式限定在 `.product-item--new`，避免影响同根类的 `product-collection` 等卡片。
- 集合页主网格仍使用 `snippets/product-collection.liquid`，本次未改；C-003 的“两类卡片结构不同”仍成立。

## 实际变更

- 新增 `snippets/product-card-media.liquid`：
  - 输出 `.product-card-media`、`.product-image`、`sale-badge`、`product-badge`、按颜色分组的变体主图、hover 图（`product.media[1]` 回退首图）。
  - quick add 放在 `.product-image` 外，避免点击冒泡触发主图跳转。
  - 单变体可购输出 `.atc-form` + `.product-card__quick-add` 提交按钮与隐藏 `.product-main-id`；单变体缺货输出 disabled + `is-sold-out`；多变体输出 `.form-btn.popup-atc` + `data-popup-handle`，全部缺货时同样 disabled。
  - 移动端按钮内复用 `header-icons` 的 cart SVG；无新增图片或 SVG 文件。
- 重写 `snippets/product-item.liquid`：
  - 根节点改为 `.product-item.product-item--new`。
  - 顺序改为：主图 snippet → 标题 + Swym 收藏 → temperature · custom_tag 副标题 → 价格 → Okendo 星级 → 促销行 → 色板。
  - 移除渐变 custom-label、in-cart-badge、旧色板前置、旧收藏绝对定位、底部 `.footer-details` 与 Add 表单／按钮。
  - 收藏只保留一个 Swym 实例，桌面在标题行右侧，移动端由 CSS 绝对定位到主图右上角。
- `assets/res-product-item.css` 末尾新增 `.product-item--new` 样式：
  - 移动端：标题 16px 两行、收藏右上、New 标签左下白底、quick add 40px 圆形按钮右下、价格／副标题／星级／促销／色板间距。
  - ≥768px：标题 20px、收藏回到标题右侧、New 标签右上、quick add 改为底部 hover 胶囊；`:focus-within` 与 `(hover: none)` 提供键盘／触屏显示路径。
  - 缺货按钮 `background:#808080 !important`、白色文字/图标；spinner 移动端深色、桌面白色；`prefers-reduced-motion` 关闭过渡。
- 未改 JavaScript：quick add 复用现有 `.atc-form` 与 `.form-btn.popup-atc` 契约。

## 验证

- 静态核对：`assets/res-product-item.css` 花括号 118/118；`snippets/product-card-media.liquid` `{% %}` 56/56、`{{ }}` 25/25，if/endif 9/9、for/endfor 2/2、unless/endunless 2/2、form/endform 1/1、comment/endcomment 1/1；`snippets/product-item.liquid` `{% %}` 26/26、`{{ }}` 14/14，if/endif 5/5、capture/endcapture 3/3。
- 手工推演：单变体 quick add 提交 `.atc-form`；多变体点击触发 `.form-btn.popup-atc .btn-atc`；色板点击仍更新 `.product-main-id` 与 `.swym-button`；主图点击仍跳商品页，quick add 与收藏都不在主图节点内。
- 响应式静态检查：≤767px 圆形按钮常显，≥768px 默认隐藏、hover/focus 显示，`(hover: none)` 常显；缺货两条分支都输出 `#808080`。
- `git diff --check` 无空白错误；本次未启动浏览器、未在主题编辑器或线上预览验证。

## 文档与决策

- 新增本日志；更新 collection 模块 README、architecture.md、files.md、known-issues.md、project/module-map.md 与知识库入口 README。
- 无 schema、数据契约或接口变化，不新增 ADR。

## 风险、回退与遗留

- 风险：移除底部 Add 后，所有使用 `product-item` 的 section 都只通过主图 quick add 加购；桌面必须 hover 或键盘聚焦才显示。
- 风险：Swym 收藏从图片区移到标题行，再用 CSS 在移动端回抬到主图右上角；需在真实 Swym 注入环境下确认弹层不被裁切。
- 风险：Okendo 星级外观由应用 DOM 控制，卡片只加外层间距与局部字号，不能保证与设计稿完全一致。
- 风险：标签按确认只显示 New；设计稿的 “Dual battery” 文本只保留在副标题，不在主图标签中。
- 回退：恢复 `snippets/product-item.liquid`、删除 `snippets/product-card-media.liquid`、移除 `assets/res-product-item.css` 末尾新增块。
- 遗留：`product-collection`、集合页主网格、`search-product-item`、`row-product-item`、`column-product-item` 未同步改造；如需统一卡片，另开任务并先核对 C-003 的字段与行为差异。

## 后续修正（同日）

- 用户要求移动端与桌面端标题都固定两行高度，超过两行显示省略号，只有一行时也保留两行高度。
- `assets/res-product-item.css`：`.product-item--new .product-card__title-text` 增加 `height: 2.7em`（移动端 16px × 1.35 行高 = 两行）；`≥768px` 内改为 `height: 2.6em`（20px × 1.3 行高 = 两行）。仍保留 `-webkit-line-clamp: 2` / `line-clamp: 2` 与 `overflow: hidden`，因此两行以上省略、一行时高度不塌陷。
- 未改 Liquid 结构、JS、schema；仅局部标题高度。
- 静态核对：CSS 花括号仍为 118/118；未启动浏览器，未在主题编辑器或线上预览验证。

## 后续修正（同日，色块与星级）

- 用户反馈：设计稿中评论星级正常显示，当前卡片只有 “....794 Reviews”；移动端色块应默认显示 3 个、有间距，点开后向下出现浮窗且不要滚动条；提供 Figma 节点 6479-18449。
- Figma MCP 当前返回 `No session found for sessionId`，`web_fetch` 对 Figma 页面返回 403，未能读取该节点；以下按用户截图与现有源码修复，未做 Figma 像素级核对。
- `snippets/product-variant-colors.liquid`：
  - 新增可选 `max_visible` 参数（默认 5）；product-item 传 `3`，移动端/桌面端默认显示 3 个色块，其它卡片保持原有 5 个。
  - 修正超过可见数量时多余的 `</ul>`：有下拉时只关闭下拉，无下拉时关闭主列表。
  - 主列表和下拉都按 **颜色值** 匹配当前选中色并加 `.on` 描边（原实现按首个变体 id 匹配，颜色+尺码商品会选错；且只给第一个色块加 `on`）。
  - “View all” 由不可聚焦的 `<li>` 改为 `<li>` 内 `<button type="button">`，保留原有 `.view-all-options-btn` 钩子。
  - 色块 New 文案由 `NEW` 改为 `New`。
- `snippets/product-card-rating.liquid`（新增）：
  - 优先用 `product.metafields.reviews.rating` / `rating_count` 直接渲染；为空时解析旧 `okendo.StarRatingSnippet` HTML 的 `"averageRating"` / `"reviewCount"` JSON，再回退 `okendo.summaryData` 与 `app--1576377--reviews`。
  - 如果服务端仍拿不到数据，输出一个隐藏的 Okendo `[data-oke-star-rating]` 源（离屏、1px、`aria-hidden`），让 Okendo 客户端注入 `.oke-sr-rating` / `.oke-sr-count-number` / `data-oke-metafield-data`；`main.js` 读取后填充自定义 5 星并移除 `is-pending`。
  - 输出 5 个 ★，按四舍五入评分填充黑色，评分值加粗、数量灰色 `(795)`；无评分时保持 0 高度，不占位。
- `snippets/product-item.liquid`：
  - 副标题（temperature · custom_tag）移到标题上方，与设计稿顺序一致。
  - 星级改用 `product-card-rating`。
- `assets/main.js`：
  - 色块点击选择器从 `.variant-colors li` 收窄为 `.variant-color-item`，并兼容被 portal 到 `<body>` 的下拉；避免点击 “View all” 时把按钮当成色块、清空 `.product-main-id`、错误切换主图。
  - 桌面端允许键盘触发的 click（`e.detail === 0`）切换下拉；点击外部关闭逻辑在桌面也生效。
  - 新增下拉 portal：`.product-item--new` 的下拉打开时移到 `<body>` 并 `position:fixed` 定位，避开 Swiper/`overflow:hidden` 裁剪；关闭时移回原位。滚动/缩放/外部点击时关闭。
  - 新增 Okendo 星级兜底解析：`parsePendingCardRatings()` 读取隐藏源里的评分/数量，填充卡片星级；DOM ready、MutationObserver 和 10 秒内的轮询都会尝试。
- `assets/style.css`：
  - 为共享的 `.view-all-options-btn > button` 补基础重置（无边框/背景、flex 居中、`cursor:pointer`），避免 product-collection、search-product-item、hotspot 等复用该 snippet 的卡片出现浏览器默认按钮样式。
- `assets/res-product-item.css`：
  - 色板区域 100% 宽；色块 22px（≥768px 24px）、间距 12px，选中环 2px。
  - 下拉面板**向下** `top:calc(100% + 8px)`、`width:100%`、`flex-wrap:wrap`、白底/圆角/阴影；取消 `max-height` 和 `overflow-y`，不出现滚动条。
  - 为 portal 到 body 的面板新增 `.variant-colors-dropdown.is-portaled` 独立样式（定位、换行、色块、选中环、New 标签），避免丢失 `.product-item--new` 作用域样式。
  - 新增 `.product-card__rating.is-pending` / `.product-card__rating-source` 离屏样式。
  - “View all” 改为无边框、无底色的 24px 点击区 + 12px 普通 chevron，不再使用圆形按钮。
  - 星级改为自定义横向布局：★ 14px（≥768px 15px）、评分/数量 14/15px、6px 间距；副标题 14/15px；促销行 12/14px、图标 14/16px，保证移动端促销行最多两行。
- 验证：`snippets/product-variant-colors.liquid` `{% %}` 147/147、`{{ }}` 26/26，if/endif 35/35、unless/endunless 1/1、for/endfor 3/3；`snippets/product-card-rating.liquid` `{% %}` 11/11、`{{ }}` 3/3；`assets/res-product-item.css` 花括号 147/147；`node --check assets/main.js` 通过。
- 未启动浏览器验证下拉 portal 定位、Okendo 客户端注入时机、自定义星级实际数据与 Figma 视觉差异。

## 最终回退（2026-12-01）

- 按用户要求，星级与色板不再使用自定义实现，回退到 `product-item` 最开始的原代码；只调整显示顺序。
- 最终顺序：主图 → 副标题 → 标题 + Swym 收藏 → 价格 → 原 Okendo 星级 → 促销行 → 原 `product-variant-colors` 色板（最后）。
- `snippets/product-item.liquid`：星级改回 `{% render 'okendo-reviews-product-rating-summary' %}`；色板改回 `block-variant-options` + `{% render 'product-variant-colors' %}`，不再传 `max_visible`。
- `snippets/product-variant-colors.liquid` 保留原色板逻辑（仅 `NEW`→`New` 文案变更）；`assets/style.css`、`assets/product.css` 的 New 黑色标签样式属于已有改动，本次未动。
- `assets/main.js`：保留原色板逻辑；`.product-item--new` 下拉打开时 portal 到 `<body>` 并用 fixed 定位，避免被 slider 裁切；新增 quick add 停止冒泡与图片点击保护。
- `assets/res-product-item.css`：卡片布局/quick add 样式；新增 `.variant-colors-dropdown.is-portaled` 面板样式；星级/色板使用原主题样式。
- 验证：`main.js` `node --check` 通过；`product-variant-colors.liquid` 仅 `New` 文案变更；`res-product-item.css` 花括号 129/129；未启动浏览器。

### 色板可见性与 quick add 冒泡修复（2026-12-01）

- 色板移到卡片最后后，原 `position:absolute` 下拉在 Swiper/`overflow:hidden` 中被裁切；`main.js` 对 `.product-item--new` 的下拉做 body portal + fixed 定位，关闭时移回原位，Liquid 色板代码保持原样。
- 浮窗宽度和左边界改为取主色块行（含下拉箭头）的 rect，不再用整张卡片宽度；浮窗内色块尺寸和间距读取主行的 computed style，保持与主行上下对齐；浮窗 top 取 view-all 按钮底边 + 4px，与主行靠近，允许盖住主行 `New` 标签。
- 色板容器 padding-bottom 与浮窗 padding-bottom 都留 20px，给主行和浮窗内的 `New` 标签留出下边距。
- 移动端 quick add 点击增加了 `stopPropagation`，图片点击处理忽略 `button/a/form/.product-card__quick-add`，避免冒泡到商品详情跳转；按钮本身仍走原 `.atc-form` / `.form-btn.popup-atc`。

### 废弃样式清理（2026-12-01）

- `assets/res-product-item.css`：删除 `.product-item .product-image` 在 14 个断点里的 `height`（250/270/300/450/470/500px），这些声明原本被 `style.css` 的 `height:auto!important` 覆盖；同规则里的 `border-radius` 保留。
- 删除空的 `ipad Air` 媒体查询和 `/* flex-direction:column; */` 注释。
- `.footer-details .price-container`、色板尺寸/间距等仍被 `product-collection`、`search-product-item` 或主色块行使用的规则未动。
- 验证：`res-product-item.css` 花括号 129/129；未启动浏览器。
