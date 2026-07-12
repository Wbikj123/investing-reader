# 投资入门阅读站

基于 [Astro Starlight](https://starlight.astro.build/) 的本地 / GitHub Pages 阅读站，视觉接近 [Astro 文档](https://docs.astro.build/)。

内容来自已整理的精简公开版学习包：`../investing-for-beginners-学习包`。

## 功能

- 左侧两级目录（阶段 → 词条）
- 全文搜索（Pagefind）
- 上一篇 / 下一篇
- 暗色模式
- 移动端侧栏
- 本地记住上次阅读位置
- GitHub Pages 一键部署

## 本地开发

```bash
# 需已存在 D:\12\investing-for-beginners-学习包（或同级目录）
npm install
npm run dev
```

浏览器打开终端提示的地址（默认 `http://localhost:4321/`）。

## 构建

```bash
npm run build
npm run preview
```

## 部署到 GitHub Pages

1. 新建 GitHub 仓库（例如 `investing-reader`），把本目录推上去。
2. 仓库 **Settings → Pages → Source** 选 **GitHub Actions**。
3. 推送 `main` 后，workflow 会构建并发布。
4. 站点地址：`https://<你的用户名>.github.io/<仓库名>/`

Workflow 已写入 `.github/workflows/deploy.yml`，会自动设置：

- `SITE=https://<owner>.github.io`
- `BASE=/<repo>`

### 注意

- 请把 `src/content/docs` 一并提交（导入后的词条）。这样 Actions 不依赖本机学习包路径。
- 若你改了学习包，在本地执行 `npm run import:content` 后再提交。

## 重新导入内容

```bash
npm run import:content
```

## 版权

词条版权归原作者 / 小隐寺。本站仅为个人学习阅读整理，请遵守来源仓库许可。
