# 2026-11-30 Heated Fit 上传图片输出优化

## 用户补充要求后的最终实现

- 用户明确要求“不需要兼容CDN，就按你常规代码写，参考banner图的上传”。此要求覆盖下文第一版的兼容方案。
- 参考 `sections/heatingP-hero.liquid`，直接使用 block image_picker 的图片对象，经 `image_url: width: 720` 和 `image_tag` 输出；移除地址识别、拼接、字符串回退等兼容分支。
- 保留空图判断、alt 回退、响应式 widths/sizes、lazy 和 async；宽高由 image_tag 自动生成。
- 模板现存旧 CDN 图片设置未改；用户需在后台每个 block 重新上传或选择图片。本次未实际渲染，不承诺旧字符串配置可用。
- 下文保留第一版实施与修正依据；最终实现重新运行隔离 theme check 和 diff 静态检查。

- 模块：跨模块（首页 section）
- 状态：完成（静态检查；未做实际 Liquid 渲染或浏览器验收）
- 环境／源码基线：本地 `D:\zyl\theme-venustas`，`templates/index.json` 的 `index-heated-fit` 实例。
- 执行依据：用户要求每个 block 图片自行上传，优化图片代码；当前仓库 AGENTS.md 规定默认直接实施。
- 实施范围：section 图片输出、任务日志及 README 索引；不修改模板配置、布局或 tab 脚本。

## 目标与源码证据

- block 已有 `image_picker`，模板当前图片值为 CDN URL 字符串；商家重新选图后由 Shopify 保存上传图片引用。
- 原实现多次转换图片值，包含店铺专用 CDN 前缀和 `file_url` 兜底，sizes 未扣除容器留白与列间距。
- 历史 `2026-11-30-index-heated-fit.md` 记录直接使用 image_tag 曾触发运行期类型错误；本次保留普通 img 的防御式输出。

## 实际变更

- 统一按 `.src`、`.url`、原值取图片地址，移除店铺路径重写与 file_url；只输出以 `//`、`https://`、`http://` 开头的地址，空图片及未解析 shopify 引用不输出 img。
- 保留现有 CDN 字符串配置兼容，并转义图片 URL 属性。
- srcset 提供 180/270/360/540/720；sizes 对应 ≤767px 两列（视口减 60 后除二），桌面六列（视口减 140 后除六），≥1760px 单卡 270px。
- 优先图片 alt，空值回退卡片文案；宽高优先上传素材尺寸，旧字符串回退 270×280。保留 lazy、async 和已有卡片比例／裁切。

## 验证

- 无项目 package.json／测试脚本；使用已有 Shopify CLI 对仅含此 section 的临时目录执行 theme check，返回 `[]`，0 条问题。首次临时目录缺 locales 导致工具报错，补建该目录后重跑通过。
- schema JSON.parse、设置 ID 唯一性、Liquid 标签配对及 git diff --check 通过。
- 静态核对上传对象、旧 CDN URL、空值与未解析 shopify 引用路径；未验证 Shopify 运行期渲染，不将静态结果视为图片加载实测。

## 文档与决策

- README 增加本日志索引；无共享依赖、架构变更，无需 ADR 或三大模块档案变更。
- 历史日志保留此前硬编码兜底的原因，本次以商家自行选图为前提移除该路径。

## 风险、回退与遗留

- 尚未在后台重新选图后实际渲染；未解析的 shopify 引用需商家重新上传／选择，不再通过店铺硬编码猜测 CDN 地址。
- 回退仅撤销本次图片输出差异和文档增量；未提交、推送或发布。
