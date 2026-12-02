# 2026-12-02 Header 购物车图标只打开抽屉、不跳转 /cart

- 模块：Header
- 状态：完成（静态验证；未浏览器实测）
- 环境／源码基线：本地 `D:\zyl\theme-venustas`，分支 `feature/menu`；未提交、未推送、未发布
- 执行依据：用户 2026-12-02 反馈点击 Header 右侧购物车图标会进入 `/cart`，要求只打开购物车弹窗；方案经批准后实施。后续用户确认“页面没有加载完成的时候会出现”，并要求补上加载中的处理
- 实施范围：`assets/header-new.js`、Header 档案、本日志、README；不改 `popup-cart.js`、Liquid、CSS、schema 与购物车数据契约

## 问题与源码证据

- 按钮：[sections/header-new.liquid:169-172](../../../../sections/header-new.liquid#L169-L172) 为 `<button type="button" data-header-cart>`，没有 `href`，也没有 `data-cart-url` 输出。
- 跳转代码：[assets/header-new.js:465-469](../../../../assets/header-new.js#L465-L469) 的 `[data-header-cart]` 分支：
  - `event.preventDefault()`、`this.close()`；
  - `if (typeof window.openCart === 'function' && document.getElementById('popup-cart')) window.openCart();`
  - `else window.location.assign(target.getAttribute('href') || this.root.dataset.cartUrl || '/cart');`
  - 这行 `else` 是 Header 购物车图标唯一会进入购物车页面的逻辑；按钮没有 href，所以实际落到 `/cart`。
- 来源：`git blame` 显示该分支由 `ea3fc45`（2026-11-24 14:58，“feat: 移动端导航更新”）引入；[2026-11-24 Header 功能入口日志](../../logs/header/2026-11-24-header-utilities.md) 也记录了“模块缺失时回退 /cart”。最近的购物车样式提交（`3a1506c`、`5f6812a`、`8152e76`）只改 `xmas-cart-progress`／`heating-icons`／文档，没有改这个点击处理器。
- 本地运行时依赖存在：`layout/theme.liquid:439` 全局加载 `popup-cart.js`；`sections/header-group-new.json` 的 order 包含 `popup-cart`；`sections/popup-cart.liquid:8` 有 `#popup-cart`。
- **实际触发场景是加载竞态**：`header-new.js` 是 Header section 顶部的 `defer`，脚本末尾立即 `init(document)` 并绑定点击（约 L834、L22）；`popup-cart.js` 同是 `defer` 但在 layout 底部，排在 `header-new.js` 之后。用户在这段窗口内点击时，`#popup-cart` 已在 DOM，但 `window.openCart` 还没定义，`if` 失败并命中 `else /cart`。页面加载完成后 `popup-cart.js` 已执行，点击就正常开弹窗，所以表现为“没加载完才跳 /cart”。
- 因此不能只删除 fallback：删除后加载中点击会 no-op，用户点击丢失；需要在加载中短暂等待 `window.openCart` 就绪后再打开。

## 实际变更

1. `assets/header-new.js`：
   - 删除 `[data-header-cart]` 分支的 `else window.location.assign(...)`；保留 `event.preventDefault()`、`this.close()`。
   - 点击时先尝试 `window.openCart()`；若 `window.openCart` 或 `#popup-cart` 尚未就绪，则用短轮询等待（50ms 一次、最多 40 次，约 2s），ready 后打开抽屉；超时则静默 no-op。`this.cartOpenPending` 防止重复点击启动多个轮询，`destroy()` 清理 `cartOpenTimer`。
2. 文档：新增本日志；Header architecture 与 files 补充“购物车图标不再回退 /cart”；README 增加索引。

## 验证

实际执行（静态）：

- `node --check assets/header-new.js` 通过。
- 静态检索确认 `[data-header-cart]` 分支内不再出现 `window.location.assign`；分支只在 `window.openCart()` 就绪后调用，未就绪时最多约 2s 轮询后 no-op。
- 本地依赖存在性核对：layout 加载 `popup-cart.js`、header group order 含 `popup-cart`、popup-cart section 有 `id="popup-cart"`。
- 静态核对 `destroy()` 会清理 `cartOpenTimer`，避免 Header section 卸载后定时器继续打开抽屉。
- `git diff --check` 通过；`git status --short` 仅本次 JS 与文档。
- 未启动浏览器；桌面/移动真实点击、抽屉打开、body 滚动锁定与购物车刷新需要在实际主题验证。

## 文档与决策

- 无新增 ADR：只修正 Header 购物车图标的导航兜底，`window.openCart`／`cart:updated` 契约未变。
- 更新 Header architecture／files 与 README；不改 module-map。历史日志 `2026-11-24-header-utilities.md` 保留。

## 风险、回退与遗留

- 加载中点击最多等待约 2s；若 `popup-cart.js` 超过 2s 才加载或加载失败，点击会 no-op（不跳转也不打开）。需要确认该页面正常加载 `popup-cart.js`。
- `this.close()` 仍会在点击时先关闭移动端导航抽屉；`openCart()` 继续负责显示、刷新与 body 锁定。
- 轮询只针对单次点击：重复点击在 pending 期间不会叠加多个定时器；Header section 卸载会清掉定时器。
- 回退：删除轮询并恢复 `else window.location.assign(...)` 一行即可回到旧行为；无数据迁移。不自动提交、推送或发布。
