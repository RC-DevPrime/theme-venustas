# Collection 架构

基线：2026-11-23 本地静态分析；2026-12-08 筛选与排序重构后更新。

## 编排与服务端数据

61 个 collection JSON 均定义 main-collection 和六类辅助 sections（FAQ 在其中 43 个定义），逐模板启用情况见 files.md。本次未修改任何模板 JSON。

`main-collection` 现在由三部分组成：`{% render 'collection-toolbar' %}`、商品结果区（`.main-collection-product-list[data-collection-results]`）和 `{% render 'collection-filter-panel' %}`。工具栏输出分类 Tab、Filter 开关与 Sort；面板输出计数、已选 chips、Clear all 和筛选表单。筛选拆分为 `collection-filter-group`（分组与可见性）、`collection-filter-value`（颜色／尺码／普通列表）和 `collection-filter-price`（价格区间）。

数据来源：
- 分类 Tab 来自 `collection.filters` 中 `param_name == 'filter.p.product_type'` 的值；数量为 0 且未激活的类型不输出，单选项由客户端保证。显示名基于商品类型做集中归一化（去掉 `Heated ` 前缀并按需复数化），不做主题内硬编码分类表。
- 其余筛选项仍由 Shopify 过滤对象提供；`product_type` 分组不再放进面板，避免与 Tab 重复。
- Color 保留旧 markup；Size 由 `collection-filter-size` 分 Regular／Tall 渲染，只输出 count > 0 的尺码，没有可见尺码的子分组不输出标题；Tall 依据 `settings.tall_sizes`，为空时回退为标签末尾 `T`。普通 list（Style／Warmth／Deals／Features）使用 label + count 行布局。
- 面板分组顺序固定为 Size → Warmth → Color → Deals → Price → Style → Features，其余未命中顺序的筛选保留源顺序；`custom.runtime`／`custom.heating_zone`（以及 Runtime／Heating Zone 标签）在分组、已选 chips 和计数中全部跳过。
- 价格不再使用双滑块，改为固定区间（0–50／50–100／100–150／150–200／200+）。受 `filter.v.price` 只能表达一个 `gte/lte` 区间的限制，区间为单选语义：选中区间写入隐藏的 `filter.v.price.gte` / `filter.v.price.lte`，未选中时隐藏输入 `disabled`。

## 元字段依赖

Style、Warmth 需要在后台新建产品元字段（建议 `custom.style`、`custom.warmth`，list of single line text）并在 Search & Discovery 中启用为筛选；主题不做字段定义。未配置时 `collection.filters` 不返回对应分组，主题自动隐藏。`custom.deals`、`custom.features`、`custom.gender` 等既有筛选需确认已在 Search & Discovery 开启。价格区间没有单区间计数，面板不显示价格数量。

## 客户端流程与 DOM 契约

layout 仅在 collection 模板加载 `collection.css`、`collection-page.css`、`collection.js`、`collection-page.js`；搜索页仍使用旧结构、`search.js` 与搜索页内联筛选逻辑。

`collection-page.js` 以 URL 为唯一状态源：
1. 交互（Tab、筛选 checkbox、价格区间、chips、Clear all、Sort）重建 URL；筛选时清空所有 `filter.*` 后按表单重新追加，保留 `sort_by`。
2. 请求当前 URL 并附加 `section_id={{ section.id }}`（Section Rendering API）；失败缺少结果节点时回退整页请求，再失败整页跳转。
3. 替换 `[data-collection-results]` innerHTML、`[data-collection-filters]` innerHTML、`[data-collection-tabs]` innerHTML；恢复手风琴展开态与焦点，调用 `applySwatchFallbacks`，触发 `filters:refreshed` 与 `swym:collections-loaded`，最后 `replaceState` 更新 URL。
4. Filter 在桌面默认展开根节点 `is-filter-open`（左侧 sticky 筛选栏，sticky 包含块为商品网格所在 grid row，滚到商品列表底部后随页面滚走；≥1280 商品 4→3 列、900–1279 3→2 列）；≤899 切换 `is-drawer-open`（底部弹窗 + 遮罩 + body 滚动锁）。

`collection.js` 只保留推荐位／集合列表／纵向 slider、Load More 与自动加载；旧 `filterCollection`、价格滑块、chips、排序同步和清除逻辑已删除。搜索页不加载该文件。

DOM 契约（改动需同步 JS）：`[data-collection-page][data-section-id]`、`[data-collection-results]`、`[data-collection-filters]`、`[data-collection-tabs]`、`[data-filter-form]`、`[data-filter-toggle]`、`[data-filter-close]`、`[data-price-bucket][data-price-min][data-price-max]`、`[data-price-gte]`、`[data-price-lte]`、`[data-sort-select]`、`[data-collection-tab][data-product-type]`、`[data-filter-chip]`、`[data-price-chip]`、`[data-clear-filters]`。

## 专用输出

`templates/collection.quiz-targets-json.liquid` 使用 layout none，分页 250 项输出 JSON，读取 settings.quiz_matching_metafields 与商品字段，属于独立数据输出，不走普通 collection JSON 编排。

## 未验证

线上集合的 Search & Discovery 配置、Style／Warmth 元字段实际取值、Section Rendering API 在当前主题的响应、商品数量与价格单位、浏览器交互与性能均未验证；静态检查不能替代预览环境验证。
