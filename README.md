# 斯大林格勒战役战线变化交互式可视化系统

这是一个可直接访问的网页项目（静态站点），展示 1942 年 11 月斯大林格勒战役苏德单位态势变化。

## 本地运行

```bash
python3 -m http.server 4173
```

访问：`http://localhost:4173`

## 公网访问（GitHub Pages）

已提供工作流：`.github/workflows/deploy-gh-pages.yml`。

1. 将仓库推送到 GitHub。
2. 在仓库设置中启用 **Pages**（Source: GitHub Actions）。
3. 推送到 `work` 分支后自动发布。
4. 访问 `https://<你的用户名>.github.io/<仓库名>/`。

## Docker 部署

```bash
docker build -t stalingrad-web .
docker run -p 8080:80 stalingrad-web
```

访问：`http://localhost:8080`
