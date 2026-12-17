# 岚集 LANJI

岚集是基于 Lilishop 5.1.1 二次开发的多商户商城，包含 PC 买家端、商家工作台、平台运营端与 Java 后端。「从山野到日常」是商城的品牌主题，双峰和日出构成标志。

![岚集商城首页](docs/images/lanji-home.jpg)

## 功能

- **买家端** · 首页专题、商品搜索与分类、店铺、商品详情和移动端适配。
- **商家与运营端** · 统一站点标识、登录页和工作台样式，沿用 Lilishop 的角色与权限。
- **本地演示** · 无需登录即可切换三种角色，体验跨店拆单、库存扣减、商品审核、模拟付款、发货与退款。
- **Java 联调** · Spring Boot、MySQL 与 Redis。精选接口按商品去重并返回卡片所需字段，可用分类接口只提供有可见商品的分类。

<details>
<summary>查看商家登录页</summary>

![岚集商家登录页](docs/images/lanji-seller.jpg)

</details>

## 本机体验

以下命令在 Windows PowerShell 中运行。前端建议使用 Node.js 22 和 pnpm 9.11.0。

```powershell
Set-Location lilishop-ui
pnpm install --frozen-lockfile
.\scripts\start-local.ps1 -DemoOnly
```

| 角色 | 本地页面 |
| --- | --- |
| 买家 | [商城](http://127.0.0.1:5173/) |
| 商家 | [工作台](http://127.0.0.1:5173/studio/seller) |
| 运营 | [运营中心](http://127.0.0.1:5173/studio/manager) |

演示数据和操作仅供本机体验，付款、发货与退款均为模拟。

## 启动 Java 联调版

从本仓库根目录执行。SQL 基线和补丁从 Lilishop 上游部署仓库获取，固定到与本项目联调时使用的版本。Docker Desktop 需已启动并使用 Linux 容器。

```powershell
git clone https://gitee.com/beijing_hongye_huicheng/docker.git lilishop-infra
git -C lilishop-infra checkout --detach fdc0469b5a6e378c2c120cf73d739f8d07a14573
Set-Location lilishop-ui
pnpm install --frozen-lockfile
.\docker\local.ps1 start
.\scripts\start-local.ps1
```

启动后可访问 [联调商城](http://127.0.0.1:10000/)、[商家登录](http://127.0.0.1:10002/login) 与 [运营登录](http://127.0.0.1:10003/login)。本机 MySQL 与 Redis 的密钥由启动脚本生成。目录中的 `.lili-local.env` 和 Docker 数据卷在各自机器上管理。

详见 [本地运行说明](lilishop-ui/buyer/STOREFRONT.md)及[岚集品牌规范](lilishop-ui/shared/brand/README.md)。独立 IM 服务如需启用，请在本机配置前端的环境变量。

## 上游与许可

| 目录 | 上游版本 | 许可与声明 |
| --- | --- | --- |
| `lilishop-ui/` | [Lilishop 前端 v5.1.1](https://github.com/lilishop/lilishop-ui/tree/v5.1.1) | [LICENSE](lilishop-ui/LICENSE) · [NOTICE](lilishop-ui/NOTICE) |
| `lilishop/` | [Lilishop Java v5.1.1](https://github.com/lilishop/lilishop/tree/v5.1.1) | [LICENSE](lilishop/LICENSE) · [NOTICE](lilishop/NOTICE) |

岚集对上述源码的修改包括商场界面、品牌设置、工作台演示、精选商品与分类接口，以及配套的本地启动流程。
