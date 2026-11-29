# site-nortu

仓库名：`site-nortu`（前端站点，结构参照 `site-home`）

## 技术栈

- Vite 5 + `@vitejs/plugin-react`
- React 18 + TypeScript（源码根目录为 `web/`，入口 `web/index.tsx`）
- Tailwind CSS v4（`@tailwindcss/vite` 插件；无 `tailwind.config.js`）：`web/index.css` 只留 `@import "tailwindcss"` 与 base
- Sass（`sass`，Vite 内置编译）：页面样式写 `*.module.scss`，灰阶 token 在 `web/styles/_tokens.scss`
- 字体：全站默认 Nozu Sans for Nortu，自托管在 `web/assets/fonts/nozu-sans-nortu.woff2`，`@font-face` 与 `--font-sans` 写在 `web/index.css`
- 可下载资源：词汇表 `web/assets/downloads/nortu-vocabulary.jsonl`、字体 `web/assets/fonts/nozu-sans-nortu.woff2`；首页「基建」里用 `?url` 导入地址，以 `<a download>` 直接存盘（存盘文件名写在 `download` 属性里，与仓库内文件名无关）
- 语法稿：`web/assets/grammar/*.nobject.json`（nobject 格式的稿子原样放进来即可），构建时随语法页 chunk 打包；正文里的词 hover 会弹词条卡，数据复用上面那份词汇表
- 滚动条：`overlayscrollbars` + `overlayscrollbars-react`，全站只有 `web/components/ScrollArea/` 这一份皮肤；整页、语法页左右两栏、关系图、三个弹窗都用它，新写滚动区请改用 `<ScrollArea>`，别再写原生 `overflow: auto`。整页那层钉在 `App.tsx` 的 `.viewport`（`100dvh`），文档本身不再滚动；桌面端（≥ 1000px）内容层 `.viewportContent` 保留 1000px 宽度下限，窄过 1000 时由这一层横向滚（`html/body` 不再写 `min-width`，否则会冒出原生横条），999px 以下撤掉下限改为流式（见下面「移动端排版」）；触屏设备（`hover: none` + `pointer: coarse`）不初始化 OverlayScrollbars，组件退化成 `overflow: auto` 的外壳，滚动条交给系统
- 图标：`@remixicon/react`
- 路由：`react-router-dom` v7，`BrowserRouter`（真实路径，无 `#`），入口 `web/App.tsx`

## 路由

| 路径 | 组件 | 说明 |
| --- | --- | --- |
| `/` | `web/pages/HomePage/` | 首页，静态 import（入口页不做懒加载） |
| `/grammar` | `web/pages/GrammarPage/` | 语法页：左列篇目卡 + 「WorkBuddy链接版」，右侧渲染成品稿（首页「自由语语法」卡直达） |
| `/test` | `web/pages/TestPage/` | 测试页，`React.lazy` 按需加载，仅用于验证路由 |
| `*` | `App.tsx` 内 `NotFound` | 兜底提示 + 回首页 |

- `basename` 取 `import.meta.env.BASE_URL`（构建 `/nortu`、dev/preview `/`），新增路由不用关心部署路径
- 除首页外的新页面一律 `lazy(() => import("./pages/XxxPage/XxxPage.tsx"))`，保证进站只下载当前页的 chunk
- 路由间共享状态：Provider 包在 `<Routes>` 外层（见 `App.tsx` 注释），切页不会重挂
- **GitHub Pages 没有 SPA fallback**：深链接/刷新靠 `public/404.html` 把 `/nortu/xxx` 改写为 `/nortu/?/xxx` 跳回 `index.html`，再由 `index.html` 里的内联脚本 `replaceState` 还原成 `/nortu/xxx`。`public/404.html` 必须随 `dist/` 一起发布到目标仓库根目录，且脚本里的 `pathSegmentsToKeep` 固定为 `1`（对应 `/nortu/` 这一级子路径）

## 本地开发

```bash
pnpm install
pnpm dev      # dev 实例：http://localhost:220，热更新
pnpm build    # 类型检查 + 构建到 dist/
pnpm preview  # 预览构建产物：http://localhost:222/nortu/
```

`preview` 脚本固定带 `--base=/nortu/`：preview 的 `command` 是 `serve`，`vite.config.ts` 里只能给 dev 用根路径，而 `dist/` 的资源 URL 是 `/nortu/assets/...`，不传 base 会白屏。

两个端口都开了 `strictPort`，端口被占会直接报错而不是自动 +1。

## 移动端排版

断点统一在 `web/styles/_breakpoints.scss`，页面样式只写 `max-width` 查询，桌面稿的像素值不动：

| 档位 | 宽度 | 行为 |
| --- | --- | --- |
| 桌面 | ≥ 1000px | 沿用原来的像素稿；整页内容层保留 1000px 宽度下限，窗口更窄时在滚动框内横向滚 |
| 紧凑 | 641–999px | 宽度流式：首页标题 80px、卡片按可用宽度自动排；语法页仍是左右两栏，只收留白；弹窗遮罩收一档 |
| 手机 | ≤ 640px | 首页单列、标题 52px；语法页改为「页头 + 单行横向篇目条 + 纸面」，篇目条与纸面各自滚；弹窗撑满可用宽度，内容在卡内滚 |

- `index.html` 的 viewport 取 `width=device-width, initial-scale=1`，不锁缩放（配合响应式，也保留双指缩放的无障碍能力）
- 窄屏下整页不出现横向滚动：宽内容（语法树关系图）只在各自的框里横向滚，不缩字
- 手机上语法页的篇目条与纸面都走原生滚动（触屏不初始化 OverlayScrollbars，见上），桌面窄窗仍走 OverlayScrollbars
- 新增页面/组件沿用这三档断点；手机上不要写死 px 宽度，正文不小于 16px

## 发布

与 `site-home` 一致：本仓库只放源码，**不配 GitHub Actions、不写 workflow**，发布由本地手动构建后把 `dist/` 内容搬到目标 Pages 仓库。

- 目标仓库：`nortu`（GitHub Pages 项目页，线上地址 `https://oustr.github.io/nortu/`）
- 因为挂在 `/nortu/` 子路径下，`vite.config.ts` 里 `build` 时 `base` 固定为 `/nortu/`；dev 走根路径，preview 由脚本传 `--base=/nortu/` 与线上对齐
- 发布步骤：

```bash
pnpm build
# 把 dist/ 里的内容（含 index.html、assets/）连同 .nojekyll 覆盖到 ../nortu
```
