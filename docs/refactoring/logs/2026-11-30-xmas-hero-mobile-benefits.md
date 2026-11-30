# 2026-11-30 Christmas Hero 移动端权益卡

- 模块：跨模块（Christmas 页面 / xmas）
- 状态：完成（仅静态验证，未做浏览器验证）
- 环境／源码基线：本地 `D:\zyl\theme-venustas`；页面 `templates/page.xmas.json`；保留工作区已有其他修改。
- 批准依据：用户本次明确回复“确认，按这个方案修改。”
- 批准范围：`sections/xmas-christmas-hero.liquid` 移动端 CSS；新增任务日志并更新知识库索引。桌面、平板及共享图标不改。

## 目标与源码证据

- section 的 `max-width: 767px` 规则原将 `.xmas-hero__benefits-wrap` 设为 `display: none`；四项内容和 calendar/truck/returns/card 图标已在 HTML 中输出。
- 当前模板以 `xmas-christmas-hero` 引用此 section。
- Figma 文件 `LaKwUzNl6dhey31PJg2bCu` 节点 `10124:525`：两列卡片，外层左右 20px、上下 24px，间距 12px，图标 26px，居中 14px 文案、行高 1.45，顶部 3px 黄色边框、12px 圆角。
- 历史日志 `2026-11-28-xmas-christmas-hero.md` 的“移动端隐藏权益卡”是当时设计与实现，本次按新节点和批准方案更新行为；共享图标沿用原有实现。

## 实际变更

- 移除移动端权益容器隐藏规则，取消负边距，设置上下 24px；沿用现有容器宽度以保留左右 20px。
- 移动端整体底色改为 `#f9f2e8`，hero 自身保留绿色兜底；权益容器改为透明的两列网格，移除整体边框、圆角及阴影。
- 四项改为独立浅色卡片、纵向居中布局、4px 内容间距，26px 图标及 14px 文案；高度随内容撑开，长单词可换行。
- 无 Liquid 输出、schema、JS、模板或共享依赖变更，无方案偏差。

## 验证

- 仓库未发现 package.json 或对应测试／构建脚本。
- 提取当前 section schema 后 JSON.parse，核对设置 ID 唯一、url 无默认值。
- 检查 CSS 大括号配对、移动断点与作用域；确认 diff 仅涉及移动端 CSS，四项输出和桌面／平板规则保留。
- 执行变更文件的 `git diff --check`；未运行全量构建、主题检查或浏览器测试。

## 文档与决策

- 更新知识库 README 索引；无架构、模块依赖或重要技术取舍变化，无需新增 ADR 或更新三大模块档案。

## 风险、回退与遗留

- Figma 参考已读取，尚未做实际浏览器视觉或响应式验收；共享图标保留历史实现，其细节差异见原首屏日志。
- 回退：仅撤销本次 section 移动端 CSS 差异及对应文档增量，不撤销工作区其他修改。
- 未提交、推送或发布；完成当前批准范围后停止。
