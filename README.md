# 陈佩斯与朱时茂合作作品 — Prisma Compute 部署项目

静态网站《陈佩斯与朱时茂合作作品 · 黄金搭档 1984—2020》，用一个无依赖的
Node 服务器（`src/server.mjs`）提供服务，按 Prisma 官方
[Astro 营销站指南](https://www.prisma.io/docs/guides/compute/astro-marketing-site)
的模式改编：没有框架、没有数据库，只有静态 HTML + Node 服务器，
通过 Prisma Composer 部署到 Prisma Compute。

## 项目结构

| 文件 | 说明 |
| --- | --- |
| `site/index.html` | 网站源文件（单文件静态站，152KB） |
| `src/server.mjs` | 无依赖 Node 服务器：`/` 返回 HTML，`/healthz` 返回 `ok` |
| `scripts/build.mjs` | 构建脚本：生成 `dist/client/index.html` + `dist/server/entry.mjs` |
| `service.ts` | Composer 服务定义：`compute({ name: "web", ... })`，指向 `dist/server/entry.mjs` |
| `module.ts` | 应用根：`appRoot("chen-peisi-zhu-shimao", ...)` |
| `prisma.config.ts` | 部署配置：Composer 入口 `./module.ts`，区域 `us-east-1` |
| `package.json` | `npm run build` / `npm start` |

## 本地构建与测试

```bash
npm install --legacy-peer-deps
npm run build
# 直接跑构建产物（Composer 交给服务器的端口就是 PORT）
PORT=3000 node dist/server/entry.mjs
curl -s -o /dev/null -w "%{http_code}\n" http://localhost:3000/
curl -s http://localhost:3000/ | grep -o '<title>.*</title>'
curl -s http://localhost:3000/healthz   # ok
```

> 注意：npm 10.9.4 下直接 `npm install` 会在解析
> `@prisma/composer-prisma-cloud` 的 peer 依赖时崩溃
> （`Cannot read properties of null (reading 'edgesOut')`），
> 必须加 `--legacy-peer-deps`。`pg`、`@types/pg`、
> `temporal-polyfill` 是 Composer 的 peer 依赖（`--legacy-peer-deps`
> 不会自动装 peer），所以已显式列在 `devDependencies` 里，
> 否则 `prisma dev` / `prisma deploy` 会报
> `CLI.CONFIG_UNREADABLE: Cannot find module 'pg'`。

也可以用 Composer 本地开发（无需登录）：

```bash
npx prisma dev
curl -s -o /dev/null -w "%{http_code}\n" "$(npx prisma dev url chen-peisi-zhu-shimao.web)/"
```

## 部署（需要 Prisma 账号登录）

```bash
npx prisma auth login
npm run build
npx prisma deploy
```

部署会创建名为 `chen-peisi-zhu-shimao` 的项目并打印线上地址
（形如 `https://<id>.ewr.prisma.build`），验证：

```bash
curl -s https://<线上地址>/ | grep -o '<title>.*</title>'
```

注意：Composer 不会自动构建，部署前务必先跑 `npm run build`，
否则会报 `ASSEMBLE.BUILD_FAILED: no built entry at dist/server/entry.mjs`。
区域 `us-east-1` 在首次部署后不要改。
