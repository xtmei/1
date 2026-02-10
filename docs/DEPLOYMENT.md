# 部署说明

## 1) 本地预览

```bash
python3 -m http.server 4173
```

## 2) GitHub Pages（推荐，公网可访问）

- 工作流文件：`.github/workflows/deploy-gh-pages.yml`
- 触发条件：push 到 `work` 分支
- 发布后地址：`https://<用户名>.github.io/<仓库名>/`

## 3) Docker

```bash
docker build -t stalingrad-web .
docker run -d --name stalingrad -p 8080:80 stalingrad-web
```
