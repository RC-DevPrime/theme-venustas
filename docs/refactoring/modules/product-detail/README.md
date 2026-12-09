# Product Detail 技术档案

2026-12-09：[旧导航加购 15 秒超时](../../logs/product-detail/2026-12-09-product-nav-atc-timeout.md)：仅有独立 busy 文案的旧导航启用超时，包含响应体读取；超时恢复按钮并提示先检查购物车再重试，默认共享调用不新增超时。

2026-12-09：[旧导航全屏宽加购反馈及 Adding 修正](../../logs/product-detail/2026-12-09-product-nav-atc-all-widths.md)：桌面／移动按钮保留红色，独立 strong 输出 Adding…／转圈以避开变体逻辑对所有 span 的重写；请求结束恢复最新库存文案。首批移动端记录见日志内更正链接。

状态：2026-11-23 初始化；第三阶段，未开始业务重构。

职责：商品媒体、价格／促销、选项、加购、尺码、区域库存、商品导航、评价与不同商品的内容模块。127 个 product JSON 共用 main-product，存在大量后续 section 编排差异及专用 Liquid 输出。

阅读：[架构](architecture.md) → [清单](files.md) → [问题／历史经验](known-issues.md)，再检索 `../../logs/product-detail/`、跨模块日志和 ADR。

待确认：模板实际分配、metafield/metaobject 定义与数据、库存应用响应、US/CA 市场预期、旧／新导航启用组合、应用状态。不因前两个模块完成自动开始本模块。
