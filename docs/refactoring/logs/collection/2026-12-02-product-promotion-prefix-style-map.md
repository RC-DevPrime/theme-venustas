# 2026-12-02 促销行开头词→样式统一映射

- 模块：Product Detail（共享促销组件）／Collection（商品卡片、gift-guide 复用）
- 状态：完成（静态核对）
- 环境／源码基线：本地 `D:\zyl\master\theme-venustas`；未连接线上主题、未提交
- 批准依据：2026-12-02 会话，用户要求“优化这个组件，扩展开头样式……后面还会有 Item／Get 开头，样式也是这两种，统一优化”，并确认样式只有 Free 与 Extra 两种
- 批准范围：`snippets/product-nav-promotion.liquid` 的前缀判断与样式输出；不含 CSS、JS、元字段内容与线上配置

## 目标与源码证据

目标：开头词决定样式，样式只有两种，且两种样式的图标／颜色集中在一处维护；新增开头词只改一行。

- 改前三处独立判断：`promotion_extra_prefix`（slice 0,5）、`promotion_free_prefix`（slice 0,4）、`promotion_get_prefix`（slice 0,3），新增开头词要加变量并改 `if` 链。
- 用户新增的 `Get` 分支写成 `elseif`（Liquid 无此关键字，`{% liquid %}` 内按未知标签处理，会直接语法报错），已随本次改动移除。
- 三种实际样式：`Extra` → `promotion-tag` + `#FF5F00` + 折后价；`Free` → `gift` + `#1E7A46`；其它 → `gift` + `#1a1a1a`。
- 复用方：`sections/product-nav-new.liquid` L192、`sections/gift-guide-collection.liquid` L368、`snippets/product-card-promotion.liquid` L13；`assets/product-nav-new.js` 只读 `data-promotion-type/value` 与 `[data-nav-promotion-discount-price]`，本次未改。

## 实际变更

1. 开头词：`promotion_text | split: ' ' | first` → `promotion_keyword`，取代三次 `slice`。
2. 词→样式映射集中到第一个 `case`：`when 'Extra'` → `extra`；`when 'Free', 'Get', 'Item'` → `gift`；未命中保持 `plain`。
3. 第二个 `case` 按样式输出：`extra` → `promotion-tag` + `#FF5F00`，并用 `remove_first: promotion_keyword` 去掉开头词后沿用原有 `%`／`$` 解析；`gift` → `#1E7A46`（图标默认为 `gift`）。
4. 输出契约不变：`.product-nav-new__panel-promotion`、`data-nav-promotion`、`data-nav-promotion-text`、`data-promotion-type/value`、内联 `color` 及折扣价节点全部保持原样，CSS／JS 无需改动。
5. 文件头注释补充“词→样式映射在第一个 `case`，换样式只移动 `when` 中的词”。

## 验证

仅静态核对：

- 标签配对：`if`/`endif` 9/9、`case`/`endcase` 2/2、`comment`/`endcomment` 1/1，`{% %}` 13 对开闭一致；全文件无 `elseif`。
- 分支走查：空元字段（不输出整行）、`Extra 20% off`（橙 + 百分比价）、`Extra $20 off`（橙 + 金额价）、`Free …`／`Get …`／`Item …`（绿 + 礼物图标、无折后价）、其它词（黑色 gift）。
- 未执行浏览器、主题渲染或 Liquid 运行验证（仓库无构建／主题检查配置）。

## 文档与决策

- 新增本日志并在知识库入口索引；模块 `files.md` 中 2026-11-28 的历史条目保持原样（描述的是当时的 `label` 包裹结构，未变）。
- 不新增 ADR：组件内映射表重构，输出契约与数据属性未变。

## 风险、回退与遗留

- 行为差异：匹配由“前 N 个字符”改为“首个单词精确匹配”，`Extras`、`Extra:20% off` 这类非独立词或标点连写不再命中 `Extra` 分支（原 `slice 0,5` 会命中）；真实元字段若如此书写需按单词分隔。
- `Item` 暂按 Free 样式（绿色、无折后价）；若要 Extra 样式，把 `'Item'` 移到第一个 `when 'Extra'` 行即可。
- 回退：恢复为三次 `slice` 分支实现。
- 遗留：未验证真实元字段文案格式与线上渲染；不自动提交、推送或发布，等待下一步授权。
