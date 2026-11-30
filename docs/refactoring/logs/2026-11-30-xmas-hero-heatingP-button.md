# 2026-11-30 xmas Christmas Hero CTA 接入 heatingP-button

- 模块：跨模块（Christmas 页面 / xmas）
- 状态：完成（仅静态验证；未做浏览器、视觉或交互验证）
- 环境／源码基线：本地 `D:\zyl\theme-venustas`；未提交、未推送、未发布
- 执行依据：用户要求“Shop the Sale 按钮也要引用 heatingP-button”
- 实施范围：`sections/xmas-christmas-hero.liquid`、本日志

## 目标与源码证据

- 原按钮为自定义 `<a class="xmas-hero__button">`：200×48、`#ffc857` 底、白字、6px 圆角，无箭头与 hover 位移。
- `snippets/heatingP-button.liquid` 本身就是 `<a>` 结构，可直接用于该 CTA，并输出 `heatingP-button__label` 与箭头 `heatingP-button__icon`。
- `assets/style.css` 已支持父级变量 `--heatingP-button-bg`、`--heatingP-button-bg-hover`、`--heatingP-button-color`。

## 实际变更

- `sections/xmas-christmas-hero.liquid`：
  - CTA 改为 `{% render 'heatingP-button', variant: 'primary', class: 'xmas-hero__button' %}`，链接仍使用 `button_link`（空值回退 `/collections/all-sales`）。
  - `.xmas-hero__bottom` 提供 `--heatingP-button-bg: #ffc857`、`--heatingP-button-bg-hover: #f0b53f`、`--heatingP-button-color: #fff`，颜色由父级决定。
  - `.xmas-hero__button` 仅保留 200px 宽、`min-width: 0`、48px 最小高、16px 字号；原背景、字重、圆角、对齐等交给 heatingP-button。移动端原有 100% 宽与阴影规则保留。

## 验证

- `xmas-christmas-hero.liquid` 的 Liquid `if/endif` 7/7、CSS 大括号 164/164。
- 用该 section、`heatingP-button`、`heating-icons` 组成的临时主题运行 `shopify theme check`：**0 offenses**。
- 未启动浏览器，未验证 hover 箭头收起动画、focus 和移动端实际布局。

## 风险、回退与遗留

- 引入 heatingP-button 后按钮增加右侧箭头与 hover 位移动效，高度由 padding + min-height 控制，视觉与旧静态按钮略有差异。
- `button_link` 为空时仍回退 `/collections/all-sales`，与改动前一致。
- 回退：恢复 `.xmas-hero__button` 原自定义样式与 `<a>` markup，并删除 `.xmas-hero__bottom` 上的三个变量。
- 未自动进入其他模块，等待审核。
