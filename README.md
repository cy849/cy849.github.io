# NOVA.LOG

一个零依赖、纯静态的科技风个人博客。手写 HTML / CSS / JS，无构建步骤，无外部字体与 CDN 请求，直接部署到 GitHub Pages。

- **在线访问**：https://cy849.github.io/
- **作者**：Nova（GitHub [@cy849](https://github.com/cy849)）
- **源码**：https://github.com/cy849/cy849.github.io

## 特点

- **深色科技视觉**：网格 + 极光背景、玻璃拟态导航、霓虹渐变、终端卡片、Canvas 粒子星座
- **完整博客体验**：文章列表支持标签筛选与实时搜索、文章页阅读进度条、自动生成目录、代码一键复制
- **性能友好**：单文件 CSS/JS，无第三方依赖，首屏无阻塞资源，全站相对路径
- **可访问性**：语义化标签、跳过链接、键盘可达、`prefers-reduced-motion` 降级
- **SEO 就绪**：canonical、Open Graph、Twitter Card、JSON-LD、RSS、sitemap.xml、robots.txt

## 目录结构

```
.
├── index.html                    # 首页（Hero / 文章 / 关于 / 项目 / 联系）
├── blog.html                     # 全部文章 + 搜索 + 标签筛选
├── about.html                    # 关于与时间线
├── 404.html                      # 自定义 404
├── posts/
│   ├── rust-websocket-gateway.html
│   ├── hnsw-vector-search.html
│   ├── dark-mode-design-tokens.html
│   ├── css-modern-layout.html
│   └── terminal-workflow.html
├── assets/
│   ├── css/style.css             # 全部样式
│   ├── js/main.js                # 全部交互
│   └── img/                      # favicon / 社交预览图
├── feed.xml · sitemap.xml · robots.txt
└── .nojekyll                     # 关闭 Jekyll 处理，直接按静态文件发布
```

## 本地预览

任选一种：

```bash
# Python
python -m http.server 8080

# Node
npx serve .
```

然后打开 `http://localhost:8080`。

## 修改成你自己的

1. **名字与品牌**：全局搜索 `Nova`（作者名）、`NOVA`（Logo 文字），替换成你的。
2. **域名/链接**：源码中的 `https://cy849.github.io` / `https://github.com/cy849` / `github.com/cy849` 是发布占位符，部署时统一替换为 `https://cy849.github.io`、`https://github.com/cy849` 与 `github.com/cy849`。
3. **文章**：复制 `posts/` 里任意一篇作为模板，改标题、日期、正文与上一篇/下一篇链接，同时在 `blog.html`、`feed.xml`、`sitemap.xml` 中登记。当前 5 篇为演示文章，发布前建议替换成你自己的内容。
4. **配色**：只改 `assets/css/style.css` 顶部 `:root` 里的变量（`--cyan` / `--violet` / `--bg` 等）即可换肤。

## 部署

仓库已启用 GitHub Pages（用户主页站点，分支 `main`，根目录），推送到 `main` 后由 GitHub 自动构建发布。

## 许可

文章内容版权归作者所有；代码部分可自由参考。
