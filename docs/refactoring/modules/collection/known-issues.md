# Collection 已知事项

环境：2026-11-23 本地源码。未执行浏览器／网络／性能测试。

| ID | 分类 | 证据 | 影响／状态 |
| --- | --- | --- | --- |
| C-001 | 已确认跨模块耦合，非已复现故障 | collection.js:1–13 读取 Header DOM 并添加 50px 偏移 | Header 结构变化必须评估 sticky 筛选；未修改 |
| C-002 | 已确认 HTML 契约 | collection.js:filterCollection 替换筛选与产品容器；main-collection 提供这些节点 | 改结构需同步请求解析及刷新逻辑；尚无证据表明当前失效 |
| C-003 | 已确认共享组件差异 | main-collection render product-collection；collection-products-recommendation render product-item | 统一卡片前需核对字段、行为和其他调用方，不能直接合并；2026-11-27 起两者通过 product-card-promotion 共用底部促销行；2026-11-30 起 product-item 改为 `product-item--new` 结构并移除底部 Add，product-collection 仍保留旧结构，差异进一步扩大 |

本次 61 个 collection JSON 模板移除注释头后严格解析通过；这不等于全部 schema、业务关系或线上行为通过验证。尚未形成有证据的 Collection 运行缺陷结论。

## 2026-12-08 重构后新增事项

| ID | 分类 | 证据 | 影响／状态 |
| --- | --- | --- | --- |
| C-004 | 平台限制 | `snippets/collection-filter-price.liquid` 只写入一组 `filter.v.price.gte/lte` | Shopify 价格筛选只能表达一个区间，价格区间为单选；不能实现多区间并集，已在面板中按单选交互处理 |
| C-005 | 数据限制 | `filter.price_range` 只提供 `range_max/min_value/max_value` | 价格区间没有逐区间商品数，面板不显示价格数量；不要用当前页商品数推算 |
| C-006 | 后台依赖 | `snippets/collection-filter-group.liquid` 只渲染 `collection.filters` | Style／Warmth 必须先建产品元字段并在 Search & Discovery 启用；本地无法验证线上配置，未配置时对应分组自动隐藏 |
| C-007 | 已确认重复实现 | `sections/main-search.liquid`、`assets/search.js` 仍使用旧筛选结构与类名 | 新 snippets 暂只服务 collection；搜索页与集合页筛选 UI 尚未统一，后续需单独迁移 |
| C-008 | 未验证 | `assets/collection-page.js` 使用 `section_id` 请求局部 HTML | Section Rendering API 在当前主题／线上环境的响应未实测；已实现缺结果节点时回退整页请求、再回退整页跳转 |
| C-009 | 行为差异 | 分类 Tab 的数据来源为当前 collection 的商品类型筛选值 | 标签由商品类型归一化（去 `Heated `、按需复数化）；若运营希望完全沿用原始类型名，需要调整 `collection-toolbar.liquid` 的映射 |
| C-010 | 已知限制 | 价格筛选依赖 JS 写入隐藏输入 | 无 JS 时只能保留 URL 中已有的价格区间，不能在页面上切换价格区间；其它筛选项仍可通过原生表单提交 |
