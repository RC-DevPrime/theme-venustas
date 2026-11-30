# 2026-11-30 xmas Offer Nav 页面导航

- 模块：跨模块（Christmas 页面 / xmas）
- 状态：完成（仅静态验证；未做浏览器、视觉或交互验证）
- 环境／源码基线：本地 `D:\zyl\theme-venustas`；未提交、未推送、未发布
- 批准依据：用户在上一轮方案后明确要求“继续完成上个任务的新增圣诞页导航模块”
- 批准范围：新增 `sections/xmas-offer-nav.liquid`；修改 `sections/xmas-collection-tabs.liquid`、`sections/xmas-weekly-deals.liquid`、`sections/xmas-cart-savings.liquid`、`templates/page.xmas.json`；新增本日志

## 目标与设计证据

- 桌面设计节点 `10015:328`（1920×58）：底色 `#0b2a1d`，三项居中、间距 106px；序号 17px bold，文案 16px semibold；激活项 `#ffc107` 文字与 3px 圆角下划线；未激活文案 `rgba(255,255,255,.68)`、序号 `#f6e5bd`。
- 移动设计节点 `10124:527`（390×53）：左右 20px、上下 15px、gap 32px、16px；不显示序号与下划线；第三项在 390 宽下被裁切，需要横向滚动。
- `templates/page.xmas.json` 顺序为 hero → ways-to-save → collection-tabs → weekly-deals → cart-savings → …；导航按设计插在 ways-to-save 之后。
- 三个目标 section 原无锚点；根节点现有 id 未被 JS 引用。参考 `sections/gift-guide-egift.liquid` 的 `anchor_id` 写法与 `sections/heatingV-anchor-nav.liquid` 的粘顶、scroll-spy、移动端横向滚动逻辑。

## 实际变更

- `sections/xmas-offer-nav.liquid`：新增 `xmas Offer Nav`。桌面 58px 高、内容宽 `min(100% - 40px, 1340px)` 居中；`≤767px` 为 `max-content` 横向滚动条，`padding: 15px 20px`、`gap: 32px`，隐藏序号与下划线。
- 三档粘顶：桌面 98px、768–1279px 77px、移动 `var(--headerHeight, 77px)`；点击平滑滚动并按 Header + 导航高度预留偏移。
- JS：scroll-spy 更新激活项；移动端激活项自动左移，`clamp` 到最大滚动距离，最右项可完整显示；支持 `prefers-reduced-motion`、主题编辑器卸载清理。
- `sections/xmas-collection-tabs.liquid`、`xmas-weekly-deals.liquid`、`xmas-cart-savings.liquid`：各新增 `anchor_id` 设置，默认 `buy-more-save-more`、`weekly-deals`、`spend-300`；在根节点前输出零高度锚点 `<span class="xmas-anchor">`，保留原有根节点 id 不变。
- `templates/page.xmas.json`：在 `xmas_ways_to_save` 后加入 `xmas_offer_nav` 及 3 个导航块；三个目标 section 写入对应 `anchor_id`。
- `sections/xmas-offer-nav.liquid` 的序号由 `forloop` 计数生成 ①～⑩；空 label 或空 target 不渲染。

## 验证

- 4 个 section 的 `{% schema %}` 均通过 `JSON.parse`；设置 id 无重复；`xmas Offer Nav` 名称 14 字符。
- 去除模板注释后 `templates/page.xmas.json` 通过 `JSON.parse`；10 个 section 与 10 个 order 键一致，导航位于 ways-to-save 之后。
- 导航脚本经 `node --check` 通过；导航 section 的 Liquid 条件/循环闭合、CSS 大括号 69/69 一致。
- 三个目标 section 的 Liquid 条件/循环闭合、CSS 大括号均一致；锚点设置与模板值分别为 `buy-more-save-more`、`weekly-deals`、`spend-300`。
- 未启动浏览器，未做视觉、交互、触控滚动或响应式实测；未运行完整主题检查。

## 风险、回退与遗留

- 吸顶为方案阶段的判断，设计稿只给静态位置；如不需要，可移除 `position: sticky` 与 JS 中的导航高度偏移。
- 商家修改目标 section 的 `anchor_id` 后，需同步导航块 `target_id`；设置项 `info` 已提示。
- `templates/page.xmas.json` 带自动生成提示，后台主题编辑器保存后可能重写；若导航消失需重新确认引用。
- 移动端横向滚动依赖原生 overflow，静态检查不能替代触控实测。
- 回退：删除 `xmas_offer_nav` 模板 section 与 order 项、删除 `sections/xmas-offer-nav.liquid`，并移除三个 section 的 `anchor_id` 设置、锚点节点与样式。
- 未自动进入其他模块，等待审核。
