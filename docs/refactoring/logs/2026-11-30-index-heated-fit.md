# 2026-11-30 新增首页 Find you Heated Fit 分类网格（index-heated-fit）

- 模块：跨模块（首页 `index-heated-fit`，新 section）
- 状态：完成（仅静态验证；未做浏览器、视觉或交互验证）
- 环境／源码基线：本地 `D:\zyl\theme-venustas`，分支 `feature/menu`；未提交、未推送、未发布
- 执行依据：用户本轮要求“新增首页模块，前缀为 index，文案都可编辑”，桌面节点 `7103:1807`、移动节点 `7122:2849`；补充要求“图片 hover 字体变为主题色、hover 图片微小放大、没有轮播、6 张图片宽度自适应、6 张一起最大 1720、垂直居中”；用户确认顶部三个按钮“做成筛选 tab，每个 tab 各自 6 张图”
- 实施范围：新增 `sections/index-heated-fit.liquid`；`templates/index.json` 增加实例与 order；本日志与 README 索引。不改 `index-product-tabs`、header／collection／product-detail 模块文件

## 目标与设计证据

- 桌面 `7103:1807`（1920×557）：内容从 x=100 起、宽 1720；上下内边距 40／80；标题 34px Bold 黑，副标题 16px Medium/24 黑，两者间距 8；标题块→tab 行→网格三段落间距均 24。
- Tab 行：3 个按钮，36 高、左右 14、6px 圆角、间距 8；激活项 `#b93205` 底与边框、白色 Bold 14/20；未激活白底、边框 `#e5e7eb`、`#1a1a1a` SemiBold 14/20；行内无左右箭头。
- 网格：`repeat(6, minmax(0,1fr))`、间距 20、单行高 280（270×280 卡片）；卡片为整图，底部叠加 `linear-gradient(180deg, rgba(102,102,102,0) → rgba(0,0,0,.2))`；文案 22px Bold 大写白字，左 16、距底 16。
- 桌面激活 tab 为 Shop by Activity，卡片为 Hunting／Motorcycle／Extreme Cold／Skiing／Work／Golf。
- 移动 `7122:2849`（500 宽）：左右 20、上下 40／80，标题与副标题规格同桌面；tab 行超出宽度可横向裁切；网格 2 列 ×3 行、间距 20、卡片 220×220（正方形）；文案 20px Bold 大写白字、水平居中、距底 16。
- 移动激活 tab 为 Shop by Category，卡片为 Heated Vests／Heated Jackets／Heated Hoodies／Gloves & Socks／Kids／Battery & More —— 两端展示的是不同 tab 的内容，因此每个 tab 各自 6 张卡片。
- 设计画布顺序：`7103:2089`（产品标签页，y=675 高 867，止于 1542）之后紧接 `7103:1807`（y=1542），故模板中放在 Tab Product List 之后。

## 实际变更

- `sections/index-heated-fit.liquid`（新增，`{% style %}` + HTML + `{% javascript %}` + `{% schema %}`）
  - 设置：`heading`、`subheading`、`tab_1_label`／`tab_2_label`／`tab_3_label`，文案均可在后台编辑。
  - 区块：`item` 单类型，含 `image`、`label`、`link`、`tab`（Tab 1／2／3 三选一），`max_blocks: 18`；预设给 6 张活动类卡片，归属 Tab 2。
  - 布局：容器 `width: min(100% - 40px, 1720px)` 居中；网格 `repeat(6, minmax(0,1fr))`、gap 20；卡片 `aspect-ratio: 270 / 280`（≤767px 改 1/1 并切 2 列），整图 `object-fit: cover; object-position: center` 垂直居中裁切。
  - 文案：桌面 22px、左对齐、距左／底 16；移动 20px、居中、距底 16；`text-transform: uppercase`，与设计大小写一致。
  - 交互：卡片 hover（或键盘 focus-visible）时文案变 `var(--color-brand, #b93205)`，图片 `scale(1.04)`，`.45s` 过渡；`prefers-reduced-motion` 下关闭位移与过渡。
  - Tab：与产品标签页同一套按钮样式；`role=tab/tablist/tabpanel`，点击切换面板并同步 `aria-selected`／`tabindex`；无轮播。仅渲染“文案非空且有卡片”的 tab，可见 tab 少于 2 个时隐藏 tab 行并取消 panel 的 tabpanel 角色，避免空按钮与空面板。
  - 空值处理：无图片不输出 `img`（卡片保留浅灰底与渐变）；无文案不输出标题／副标题／卡片文案；无链接时卡片渲染为 `div`。
- `templates/index.json`：新增 `index_heated_fit_7kQ2mR`（type `index-heated-fit`，6 个 item 区块，名称 Find your Heated Fit），并在 `order` 中排在 `index_tab_product_list_jWjr7D` 之后。

## 验证

- `{% schema %}` 提取后 `JSON.parse` 通过：name 16 字符、无重复 id、1 种区块类型、`max_blocks` 18。
- `{% javascript %}` 提取后 `node --check` 通过。
- Liquid 结构静态核对：`if/endif` 15/15、`for/endfor` 3/3、`unless/endunless` 1/1，`{% style %}`／`{% javascript %}`／`{% schema %}` 均成对；`{% liquid %}` 内的 `case/endcase` 闭合。
- `templates/index.json` 去掉注释后 `JSON.parse` 通过：order 12 项，包含 `index_heated_fit_7kQ2mR`，section type 为 `index-heated-fit`，含 6 个区块。
- 未启动浏览器，未做视觉、hover、tab 切换与响应式实测；未运行完整主题检查。

## 文档与决策

- 本日志与 `docs/refactoring/README.md` 索引新增一条；无模块档案、依赖图或 ADR 变化（首页 section，未纳入三个既有模块档案）。

## 风险、回退与遗留

- 模板已填满三个 tab 共 18 张卡片，tab 行会正常显示；若某个 tab 被清空，该 tab 按钮与面板会一起隐藏。
- 卡片链接仍为空，卡片以 `div` 渲染（无跳转），需要时在后台为每个卡片设置链接。
- `shopify://shop_images/` 引用是否解析为图片对象需在主题预览／编辑器确认；未解析时不输出 `<img>`（显示浅灰占位），可改为直接 CDN 地址或重新选图。
- 6 列在 768–1199px 仍保持 6 列，卡片会较窄；如需平板改 3 列，只需加一条媒体查询。
- 设计中未给出 hover 态，`scale(1.04)` 与文案变主题色按用户描述实现，可再调整幅度。
- 回退：从 `templates/index.json` 删除 `index_heated_fit_7kQ2mR` 与 order 项，再删除 `sections/index-heated-fit.liquid`。
- 未自动进入其他模块，等待审核。

## 补充：模板数据填充（同日）

- 用户提供 18 张图片与三个 tab 的标题，按 tab 顺序填入 `templates/index.json` 的同一 section 实例（保留编辑器已生成的 block key 与 block_order）：Tab 1 = index-fit_1…6（Heated Vests／Heated Jackets／Heated Hoodies／Gloves & Socks／Kids／Battery & More），Tab 2 = index-fit_7…12（Hunting／Motorcycle／Extreme Cold／Skiing／Work／Golf），Tab 3 = index-fit_13…18（Hand Warmers／Heated Socks／Heated Beanie／Heated Gloves／Scarf & Shawl／Gift Cards）。
- 图片按主题惯例写 `shopify://shop_images/<文件>.webp`（文件在 Content → Files），靠 `image_tag` 输出 270/400/540/640 多尺寸 srcset；实测 CDN 文件名 1–9 无前导零、10–18 为两位数字（用户描述的 `index-fit_01` 实际是 `index-fit_1`），18 个地址逐个校验均返回 200。
- section 增加图片兜底分支：图片为对象时用 `image_tag`，为 http 字符串时输出普通 `<img width height>`，其它未解析引用不输出图片，避免破图。
- 渲染修复：首次上线报 `Liquid error (sections/index-heated-fit line 234): input to image_tag must be an image_url`，说明 `shopify://shop_images/` 在该实例下解析出的对象有 `width` 但不是标准 image drop。改为不依赖 `image_tag`：依次取 `.src` / `.url` / 原字符串得到 CDN 地址，仅当地址含 `//` 时输出 `<img>`，并用 `&width=`（无查询参时用 `?width=`）拼出 270/400/640 的 srcset；CDN 实测 `width` 参数生效（原始 42918 字节 → 270 宽 16597 字节）。
- 校验：`templates/index.json` 去注释后 `JSON.parse` 通过，blocks 与 block_order 均 18 项，按 tab 分组顺序与三张截图一致；section 的 `if/for/unless` 计数一致、脚本 `node --check` 通过。未启动浏览器验证图片是否解析。
- 二次修复（前台灰块）：`shopify://shop_images/...` 的值在 Liquid 里拿不到 `.src` / `.url`，字符串形式又是 `shopify://...`，上一版的 `contains '//'` 判断把它当成合法地址输出，浏览器无法加载 → 卡片只剩灰色底。改为：先取值的字符串形式，命中 `cdn.shopify.com` 或 `shopify://shop_images/` 就直接用（后者按本店 CDN 前缀重写），否则回退 `.src` / `.url` / `file_url`，最后只在含 `cdn.shopify.com` 时输出 `<img>`。同时把 `templates/index.json` 里 18 个 `image` 改为完整 CDN 地址（`https://cdn.shopify.com/s/files/1/0457/1099/9709/files/index-fit_N.webp?v=1796032796`），不再依赖 `shopify://` 解析；实测 `?width=270` 返回 200 且体积由 42.9KB 降到 16.6KB。
- 注意：模板里图片值现为 URL 字符串，后台 image_picker 可能显示为空；重新选图后会变回 image 对象，Liquid 的 `.src` 分支仍然可用。
- 过程复盘：补跑 `shopify theme check --path .`，全仓 310 个文件 1134 条问题（368 error，均为历史遗留：`templates` 属性、缺失模板/片段、`img_url` 废弃等）。本文件原有 1 条 `ValidSchema: Property templates is not allowed`，已删除 schema 中的 `"templates": ["index"]`，复跑后本文件 0 条。theme check 不能发现 `image_tag` 的参数类型错误——该错误只在 Liquid 渲染期暴露，本次交付前未做真实渲染，属流程缺口，已把“image_picker 防御式输出 + 交付前 theme check 且改动文件 0 error + 未渲染必须写明”补进 `docs/refactoring/project/coding-standards.md`。
