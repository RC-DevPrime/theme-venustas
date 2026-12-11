# ADR-0006：Collection 筛选改为右侧可折叠面板 + URL 驱动的局部刷新

- 日期：2026-12-08
- 状态：accepted
- 模块与影响范围：Collection（`sections/main-collection.liquid`、`snippets/collection-*.liquid`、`assets/collection-page.*`、`assets/collection.js`、`layout/theme.liquid`）
- 批准依据：用户于 2026-12-08 明确批准 `Collection 筛选 / 排序重构方案`
- 关联任务日志：[2026-12-08](../logs/2026-12-08.md)
- 替代／被替代 ADR：无

## 背景与证据

- 旧实现把筛选放在左侧 `col-3`，由 `sections/main-collection.liquid` 单文件承载工具栏、侧栏、商品网格与 schema；`assets/collection.js` 用整页 HTML GET 解析后替换 `.sticky-filter .filter-form` 与 `.main-collection-product-list`。
- `assets/collection.css` 与 `sections/main-search.liquid` 共用旧 `.main-collection .filter-*` 类名和结构，搜索页还有一份内联样式与脚本，因此不能直接重命名旧类或复写共享规则。
- 需求要求：分类 Tab 数据来自每个集合的 Product type 筛选值；Tab 与其它筛选分离；桌面 Filter 可折叠并在商品网格右侧展开；颜色块不变、尺码按设计；0 值隐藏；Sort 始终最右；价格按设计稿改成区间且每个区间可搜索。
- Shopify `filter.price_range` 只暴露 `range_max`、`min_value`、`max_value`，`filter.v.price` 一次只能表达一个 `gte/lte` 区间，没有逐区间计数。
- `custom.deals`、`custom.features`、`custom.gender` 已在主题链接／Quiz 中使用；`style`、`warmth` 未出现，需要后台元字段与 Search & Discovery 配置。

## 候选方案

1. 保留左栏，只做视觉调整：改动最小，但无法满足「右侧可折叠」「Tab 与其它筛选分离」「价格区间」的需求，因此不采用。
2. 服务端渲染新结构 + URL 状态 + Section Rendering API 局部刷新（采用）：Liquid 输出面板与表单，JS 只负责构建 URL、请求、替换结果区／面板／Tab，渐进回退到整页。
3. 改为纯客户端 JSON 渲染：需要新的数据接口与分页/排序重复实现，成本与风险高，且与主题既有服务端过滤不一致，因此不采用。

## 决策

- `main-collection` 改为工具栏 + 商品结果区 + 右侧筛选面板；桌面 `is-filter-open` 展开，移动端 `is-drawer-open` 抽屉；Sort 固定在工具栏最右。
- 分类 Tab 从 `collection.filters` 的 `filter.p.product_type` 值生成，客户端保证单选；该分组不再出现在右侧面板；标签做集中归一化（去 `Heated `、按需复数化）。
- 价格改为固定区间列表（0–50／50–100／100–150／150–200／200+），单选语义；选中区间写入隐藏的 `filter.v.price.gte/lte`，不显示区间数量。
- 颜色与 Size 保留旧 markup／类名以复用 `collection.css`；普通 list 使用 label + count 新行布局；数量为 0 的筛选项继续隐藏。
- 新增 `collection-page.css` / `collection-page.js`，仅在 collection 模板加载；旧 `collection.css` 与 `main-search` 不动；`collection.js` 只保留 slider 与 Load More。
- 客户端以 URL 为唯一状态源：筛选时清空 `filter.*` 后按表单重建并保留 `sort_by`；先请求 `section_id={{ section.id }}`，失败回退整页；替换结果区／面板／Tab，恢复手风琴展开态与焦点，最后 `replaceState`。
- Style／Warmth 通过后台元字段 + Search & Discovery 提供；主题不硬编码筛选项与值。

## 后果与验证

收益：筛选/排序结构集中到 5 个 snippet 与 1 个页面 JS，`main-collection.liquid` 只保留编排与 schema；搜索页零改动；价格、Tab 和动态筛选项都基于服务端数据，刷新/分享 URL 可还原。

代价与风险：多一个 CSS／JS 请求；新面板依赖 Bootstrap collapse 的既有行为；价格区间单选是平台限制；价格无计数；无 JS 时不能切换价格区间；Section Rendering API 的线上响应未实测，已实现两级回退；Tab 标签归一化是展示假设。

验证：`node --check`（两个 JS）、section schema `JSON.parse`、Liquid/HTML 标签与 CSS 花括号静态检查通过；未执行浏览器、响应式或线上验证。回退方式：恢复本次提交前的 `sections/main-collection.liquid`、`assets/collection.js`，并删除新增 snippets／assets 与 `layout/theme.liquid` 中的两处引用。

## 历史

- 2026-12-08：提出并实施，状态 accepted；用户批准了包含价格单选、颜色/尺码保持、Style/Warmth 元字段前置的方案。
