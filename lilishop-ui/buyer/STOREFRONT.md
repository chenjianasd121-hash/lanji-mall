# 岚集 LANJI 本地商城与工作台

基于 Lilishop 5.1.1 开发。保留原仓库的 LICENSE 和 NOTICE，公开页面的站点名称、图形和配色使用岚集品牌。

## 品牌与站点配置

- 矢量原稿位于 `shared/brand/lanji.svg`。三端共用 `shared/brand/assets.mjs`，开发与生产均提供 `/brand/lanji.svg`、`/brand/lanji-light.svg` 和 `/brand/mark.svg`。
- 新数据库首次启动时执行 `docker/06-lanji.sql`。它只匹配上游示例的基础设置和指定装修页。当前本机已有数据库也已完成这次更新，无需重建或删除数据卷。
- 在运营端的基础设置中维护商城名称、图标、公司名称、链接、备案号和版权归属。当前主体与备案相关字段为空。使用自有信息后也应核对装修页独立配置的页脚。上线前请确认站点域名、静态页面地址与接口地址都属于本项目。

在 `lilishop-ui` 目录下用 PowerShell 运行命令。前端使用 pnpm 9.11.0，推荐 Node.js 22。若尚未安装依赖，先运行 `pnpm install --frozen-lockfile`。

## 免登录演示

```powershell
.\scripts\start-local.ps1 -DemoOnly
```

| 入口 | 可体验的内容 |
| --- | --- |
| [买家商城](http://127.0.0.1:5173/) | 6 家店铺、24 件商品、收藏、购物袋、按店拆单、模拟付款和收货 |
| [商家工作台](http://127.0.0.1:5173/studio/seller) | 切换店铺、改价与库存、商品送审、模拟发货 |
| [平台运营](http://127.0.0.1:5173/studio/manager) | 经营趋势、店铺表现、审核上下架、处理退款 |

体验一次售后时，先用买家身份付款，在商家工作台选择订单所属店铺并发货。回到买家订单确认收货、申请售后，在平台运营的售后管理中同意退款。成交额与库存会相应变化。订单号以 EX 开头的是历史样例，以 LS 开头的是本地创建的订单。演示环境没有身份隔离，所有付款、发货和退款都是模拟操作。

开发服务器仅允许本机通过 `/__lili/market` 读写模拟订单和库存。首次写入后保存在 `buyer/node_modules/.lili-preview/market-v1.json`，重装依赖可能丢失。购物袋和收藏保存在当前浏览器的 localStorage。不要录入个人信息。

## Java 联调

保留同级的三个目录。前端在 `lilishop-ui`，改造后的 Java 5.1.1 源码在 `lilishop`，数据库初始化脚本在 `lilishop-infra`。先启动 Docker Desktop 并使用 Linux 容器，再执行以下命令。

```powershell
.\docker\local.ps1 start
.\docker\local.ps1 status
.\scripts\start-local.ps1
```

首次构建会下载依赖、运行选定的 Maven 测试并初始化数据库。已有监听的端口会跳过，请留意脚本输出。等两个 Java 服务的健康检查都返回 UP 后再访问。

| 页面 | 数据来源 |
| --- | --- |
| [联调商城](http://127.0.0.1:10000/) | [买家 API](http://127.0.0.1:8888/actuator/health)，使用本机数据库的样例商品 |
| [商家端](http://127.0.0.1:10002/login) | [管理 API](http://127.0.0.1:8887/actuator/health)，沿用原有商家登录与权限 |
| [运营端](http://127.0.0.1:10003/login) | 同一管理 API，沿用原有平台登录与权限 |

完整启动脚本也会启动 5173 上的演示版。两套环境的数据互相独立。后端包含买家和管理两个 Java 服务、MySQL 和 Redis，没有启动独立 IM 服务。首次启动会在三个仓库的上级目录生成 `.lili-local.env`。请与 MySQL 数据卷配套保留该文件，避免提交或转发其中的本机密钥。数据库基线与补丁仅在空数据卷首次初始化时执行。

停止后端可运行 `.\docker\local.ps1 stop`，数据卷会保留。前端是独立的 Vite 进程，可按启动脚本输出的 PID 单独停止。日志在各前端目录的 `node_modules/lili-端口号.log` 和同名 `.err` 文件。

## 开发与上线前检查

- 买家端的 `VITE_STOREFRONT_DEMO` 在开发时默认开启，生产构建默认关闭。启动脚本分别为 5173 和 10000 指定 true 和 false。单独运行 `pnpm dev:buyer` 时可在 `buyer/.env.local` 设置，修改后重启。
- 新首页依赖配套 Java 接口 `GET /buyer/goods/storefront/picks` 和 `GET /buyer/goods/storefront/categories`。前者按商品去重并最多返回 8 张卡片，后者提供当前搜索引擎的可用分类。部署时同步更新买家 API 与前端。保留原装修首页可在真实接口模式设置 `VITE_HOME_LAYOUT=decorated`。
- 在 `buyer/src/storefront/ShopHome.vue` 替换专题文案与图片，在 `departments.mjs` 调整联调分类匹配规则，在 `catalog.mjs` 修改样例商品。图片在 `buyer/src/assets/storefront`。商家与运营端的共用封面和样式在 `shared/components/StudioCover.vue` 与 `shared/styles/studio-*.scss`。
- 生产构建前确认 `VITE_STOREFRONT_DEMO=false`，将三端 `public/config.js` 中的上游生产地址替换为自有服务，换成自有店铺和素材。在受控环境验证登录、授权、促销、库存、支付、物流及售后。请勿直接将本机的开发容器、样例数据库或 Vite 服务开放到公网。
