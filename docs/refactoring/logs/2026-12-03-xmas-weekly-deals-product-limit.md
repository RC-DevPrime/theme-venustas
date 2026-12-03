# 2026-12-03 Weekly Deals 产品展示数量

- 模块：圣诞活动页独立 section。
- 状态：本地实施完成；未做浏览器或线上验证。
- 环境：`D:\zyl\master\theme-venustas`，入口 `templates/page.xmas.json` → `sections/xmas-weekly-deals.liquid`。
- 批准依据：用户在本次对话明确回复“批准，按这个方案实施。”，批准后台 1–24 件、默认 4 件以及分页同步方案。
- 批准范围：对应 Liquid、按需调整 JS、任务日志；不发布、不提交。

## 目标与源码证据

原 section 商品循环 `limit: 4`、圆点数量 `at_most: 4`，后台 Collection 标签也固定提示前 4 件。JS `initSlider()` 已通过 `[data-original]` 获取实际商品数，分页索引和循环复制按该数量工作，不需要修改交互逻辑。

## 实际变更

`sections/xmas-weekly-deals.liquid` 新增 `product_limit` range 设置（Products to show，1–24，步长 1，默认 4）；Liquid 空值回退 4 并限制范围，商品循环使用同一上限。圆点数取集合实际可渲染商品数组长度与上限的较小值，仅多于一件时输出。Collection 标签移除固定数量说明。

桌面每屏 4 件、移动每屏 2 件及共享 product-item 保持原实现；JS 无需修改，无新资源或跨模块契约变化。

## 验证

- 仓库未发现 package.json，无项目测试脚本。
- Node 提取 schema 后 JSON.parse，通过设置 ID 唯一性、当前类型、range 范围／默认值与 Liquid 数量引用检查。
- 静态复核未保存配置、1／4／24 件、集合为空／不足数量及分页显示条件；原有响应式、空集合编辑器提示保持。
- `node --check assets/xmas-weekly-deals.js`、`git diff --check` 通过。
- 未执行 Liquid 完整渲染、浏览器、全量构建或线上验证。

## 文档与决策

知识库入口索引本日志；不涉及 Header、Collection 主列表或 Product Detail 的功能／依赖改变，无需新增模块档案或 ADR。

## 风险、回退与遗留

更多商品会增加卡片 HTML 与图片请求；配置指产品总数，原轮播为循环显示会复制少量卡片。可将后台数量设回 4 恢复原数量，或撤销本次 section diff 完全回退。未自动提交、推送或发布。
