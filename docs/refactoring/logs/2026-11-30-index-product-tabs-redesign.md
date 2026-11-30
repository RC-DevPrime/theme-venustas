# 2026-11-30 首页产品标签页按新 Figma 改造

- 模块：跨模块（首页 `index-product-tabs`，复用 `product-item` 商品卡）
- 状态：完成（仅静态验证；未做浏览器、视觉或交互验证）
- 环境／源码基线：本地 `D:\zyl\theme-venustas`，分支 `feature/menu`；未提交、未推送、未发布
- 执行依据：用户本轮要求“按新的 figma 改造样式，产品卡片不需要改动，数据逻辑不变化，主要变化 tab 的样式和桌面端左右箭头的样式”，并给出桌面节点 `7103:2089`、移动节点 `7022:9584`
- 实施范围：`sections/index-product-tabs.liquid`、`assets/index-product-tabs.css`、本日志与 README 索引；不改 `snippets/product-item.liquid`、不改 section 数据结构与设置项

## 目标与设计证据

- 桌面节点 `7103:2089`：Tab List 行 `items-end`、左 tabs 右箭头，行与商品区间距 24px。Tab 高 36、左右内边距 14、圆角 6、边框 1px；激活 `#b93205` 底＋同色边框＋白字 700；未激活白底、边框 `#e5e7eb`、文字 `#1a1a1a` 600；字号 14/20、间距 8。
- 桌面箭头：40×40 圆形，底色 `rgba(185,50,5,.12)`，16px chevron 图标描边 `#B93205`，两箭头间距 12，右对齐到内容右边；箭头行高 40，比 tab 高 4px，底部对齐。
- 移动节点 `7022:9584`：Tab 组与桌面同规格（36 高、14 内边距、6 圆角、8 间距、14px 字号），与商品区间距 32px；不出现箭头，tabs 横向排列并在右侧裁切。
- 原实现：tab 为 999px 胶囊 + 2px 描边、min-width 110；箭头为 38px 圆，绝对定位在面板内并按商品图高度居中（JS `updateArrowPosition` + `ResizeObserver`），移动端隐藏。新设计把箭头移到 tab 行右侧，居中逻辑不再需要。

## 实际变更

- `sections/index-product-tabs.liquid`
  - 新增 `.index-product-tabs__header` 容器包住 `__tabs` 与 `__nav`，箭头从每个 panel 内移出为唯一一组，移出 `--prev / --next` 修饰类。
  - 箭头图标改用已有 `{% render 'heating-icons', icon: 'chevron-left-16' / 'chevron-right-16' %}`（与设计 16px、stroke 1.333 一致），不再用 `&#10094;` 字符；箭头默认带 `disabled`，由 Swiper 初始化后按是否可循环启用。
  - JS：删除 `updateArrowPosition` 与 `ResizeObserver`（不再按商品图居中）；新增 `activePanel()` / `updateArrows()`，箭头点击作用于当前激活 panel 的 Swiper，`swipers` 记录 `loop` 供启用状态复用；tab 切换后调用 `updateArrows`。
  - 数据逻辑不变：block 结构、collection 取数、`product_limit`、圆点数量与分页、循环复制 slide、resize 重建均保持原样。
- `assets/index-product-tabs.css`
  - 新增 `__header`（flex、`align-items: flex-end`、间距 16、左右同 `--index-tabs-side-space`、下间距 24）与 `__nav`（flex、gap 12）。
  - Tab 改 36 高、`0 14px` 内边距、1px `#e5e7eb` 边框、6px 圆角、14/20 字重 600；激活态用 `var(--color-brand, #b93205)` 底与边框、白字 700；悬停只对未激活项生效；补 `:focus-visible` 轮廓。
  - 箭头改 40×40 圆形、`rgba(185,50,5,.12)` 底、`var(--color-brand, #b93205)` 图标色、内部 svg 16×16、禁用态 `.35` 透明度。
  - 删除面板 `container-type` 与 `cqw` 箭头定位、`--prev/--next` 定位、tab 的 `min-width` 与胶囊内边距等旧规则；点状分页色改用品牌变量（视觉不变）。
  - 移动端 `≤699px`：隐藏 `__nav`、header 下间距 32、右内边距归零让 tabs 裁切到屏幕边缘；保留原有 2 列宽度、圆点显示。

## 验证

- `{% schema %}` 提取后 `JSON.parse` 通过；name `Index product tabs` 18 字符；设置与 block 设置 id 无重复；blocks 1、presets 1。
- `{% javascript %}` 提取后 `node --check` 通过。
- 通读 Liquid 结构，`header → tabs/nav`、`panels → panel → viewport/track/slide`、`if dot_count` 与循环闭合一致；`product-item` 渲染参数未改。
- 全仓检索 `index-product-tabs` 仅命中 `layout/theme.liquid` 样式引用、`templates/index.json`、本 section 与 CSS，删除的 `--prev/--next` 类无其他引用；`heating-icons` 的 `chevron-left-16` / `chevron-right-16` 为既有分支，未新增 SVG。
- 未启动浏览器，未做视觉、触控滚动与响应式实测；未运行完整主题检查。

## 文档与决策

- 本日志与 `docs/refactoring/README.md` 索引新增一条；无模块档案与 ADR 变化（section 归属首页，未纳入 header/collection/product-detail 模块档案）。

## 风险、回退与遗留

- 箭头由「每个 panel 一组」改为「整段一组」，点击目标改为当前激活 panel；若同页需要两套独立箭头，需回退为面板内按钮。
- 箭头图标的禁用态依赖 Swiper 初始化时机：脚本未加载或商品数不足以循环时呈 `.35` 透明度不可点，与旧逻辑一致。
- Section 垂直内边距（桌面 40/48、移动 24 顶部）与设计独立稿（80/40）不同，属既有页面节奏，本次未改；需要严格贴合设计时再单独调整。
- 回退：将两个箭头节点移回 panel 内、恢复 `updateArrowPosition`/`ResizeObserver`，并按旧 CSS 恢复胶囊 tab 与 38px 箭头。
- 未自动进入其他模块，等待审核。
