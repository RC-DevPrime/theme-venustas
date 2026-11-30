# 2026-11-30 两个编辑弹窗的 Add To Cart 点击与加载反馈

- 模块：跨模块（Product Detail 编辑弹窗、Header 购物车抽屉、主购物车页）
- 状态：完成（静态检查通过；未做浏览器或线上验证）
- 环境／源码基线：本地工作区 `D:\zyl\master\theme-venustas`，未提交、未推送、未发布
- 批准依据：用户 2026-11-30 要求“优化两个弹窗的 add 按钮，点击效果和加载效果，参考 product-nav-new 桌面的 add to cart 效果，点击出现 adding 等”
- 批准范围：`assets/main.js` 中两个弹窗的 Add To Cart 状态、`assets/style.css` 该按钮的忙碌态样式；不改按钮位置、尺寸、弹窗结构与加购逻辑

## 目标与源码证据

- 参考实现：`assets/product-nav-new.js:271` 在提交时 `button.disabled = true; button.textContent = 'Adding…'`；`product-nav-new.liquid:57-58` 的 `.product-nav-new__submit` 为红底 `#b93205`，`:disabled` 时 `opacity:.65; cursor:not-allowed`。桌面与移动共用同一按钮。
- 两个弹窗现状：`product-edit-option.liquid:99`（`.bottom-container .btn-main`）与 `product-update-popup.liquid:113`（`.cart-atc-footer .btn-main`）都是 `span + .atc-overlay > .atc-spinner`，点击时只是显示转圈遮罩，文案仍是 “Add To Cart”，文字被压在遮罩下面。
- 旧逻辑：AJAX 弹窗（`main.js:1234` 起）用 `$btn.addClass('is-loading') + $btn.find('.atc-overlay').css('display','flex') + pointer-events:none`；购物车弹窗（`main.js:1818` 起）只给 `$popup` 加 `is-loading`，按钮本身没有任何反馈，也没有重复点击保护。
- 两个弹窗的按钮是 `div` 而非原生 `button`，没有 `disabled`/`aria-busy` 语义，键盘与状态提示都缺。
- 关键坑：[popup-cart.css:159](../../../assets/popup-cart.css#L159) 有 `.popup-container .popup-container .bottom-container .btn-main.is-loading span { opacity: 0 }` —— 旧的“转圈遮罩 + 隐藏文案”设计。只要给按钮加 `is-loading`，标签就会被设成全透明，所以第一版改动只看到按钮变淡、看不到 `Adding…`。

## 实际变更

1. `assets/main.js` 新增文件级幂等函数 `setAtcButtonBusy($btn, busy)`：
   - busy：首次把原本文案存入 `data('atcIdleLabel')`，文案改为 `Adding…`，加 `is-loading`、`aria-busy="true"`，并隐藏 `.atc-overlay`（避免转圈压住文字）。
   - 复位：还原文案、移除 `is-loading`／`aria-busy`，恢复遮罩默认样式。
2. AJAX 编辑弹窗（`.product-update.popup-modal .bottom-container .btn-main`）：点击时改调 `setAtcButtonBusy($btn, true)`，成功/失败分支统一复位，并加 `is-loading` 重复点击保护；删除原先手动开关遮罩与 `pointer-events` 的代码。
3. 购物车行内弹窗（`.main-cart`／`#popup-cart` 的 `.btn-main`）：同样加 `is-loading` 保护、`setAtcButtonBusy($btn, true)`，`success`／`error`／`fail` 三条分支都复位。
4. `closePopup()` 关闭时对该弹窗内的 `.btn-main` 统一复位，避免请求未返回就关闭导致按钮卡在 “Adding…”。
5. `assets/style.css`（`cart-atc-footer` 之后）新增忙碌态：
   - `.btn-main.is-loading`／`.btn-main[aria-busy="true"]` 及其 `:hover` 固定 `background:#B93205`（去掉 hover 变黑），并加 `cursor:not-allowed; pointer-events:none`；
   - 标签在忙碌态强制 `opacity:1 !important; visibility:visible !important; color:#fff`，抵掉 `popup-cart.css` 的 `opacity:0`；
   - 标签前用 `span::before` 画一个 12px 白色小 spinner（复用 `@keyframes spin2`），`prefers-reduced-motion` 下停用动画。
   选择器限定在 `.popup-content.edit-option-popup`／`.popup-content.cart-edit-popup` 内，不影响商品页与其他按钮。
6. `assets/popup-cart.css:159`：`.btn-main.is-loading span` 的 `opacity` 由 `0` 改为 `1`，让旧的“隐藏文案”规则与新的文字加载态一致。
7. `assets/style.css` 补 hover 修正：`.popup-content.edit-option-popup`／`.popup-content.cart-edit-popup` 内的 `.btn-main:hover` 固定 `background:#B93205`（原来 `.btn-hover.btn-main:hover` 会变 `#161616`），`:hover span` 固定白字，去掉弹窗里 Add To Cart 的黑色 hover。

## 验证

- `node --check assets/main.js` 通过；`assets/style.css` 花括号计数平衡（改动后再次核对）。
- 静态核对：两处按钮均为 `.btn-main > span` + `.atc-overlay`，`setAtcButtonBusy` 的取文案/恢复路径可用；两个点击处理器都有 `is-loading` 早退，不会重复提交。
- 未启动浏览器，未验证真实点击后的视觉表现与失败回滚（网络错误弹出 `alert` 前后的按钮状态）。

## 文档与决策

- 新增本日志并在知识库入口 [README.md](../README.md) 增加索引。
- 决策：弹窗按钮的加载态用“红底 + 白色 spinner + Adding… 文案”，不再用遮罩转圈，也不再整体降低按钮透明度（低透明度会让白字几乎看不见）；不新增 ADR。

## 风险、回退与遗留

- 风险：弹窗按钮仍是非原生 `div`，忙碌态只有 `aria-busy` + `pointer-events:none`，键盘用户不能聚焦该按钮（沿用原有问题，本次未改结构）。
- 风险：文案 “Adding…” 硬编码英文，与站点其他多语言文案一样未做本地化。
- 回退：删除 `setAtcButtonBusy()` 及其 4 处调用，恢复原先 `.atc-overlay` 开关写法，并移除 `style.css` 中的忙碌态两条规则。
- 遗留：未验证移动端固定底栏下的点击反馈、「ADD MORE」多行时按钮只应作用于当前弹窗一次提交、接口失败后的状态复位视觉。
