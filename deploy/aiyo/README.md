# aiyo 部署说明（deals.aiyo.online）

这是 [ZiChuanLan/freebie-radar](https://github.com/ZiChuanLan/freebie-radar) 的 fork，界面换成了 aiyo.online 的配色、字体和羊驼 Logo（`aiyo` 分支）。

| 东西 | 位置 |
|---|---|
| 代码 | `/opt/freebie-radar`（`aiyo` 分支） |
| Node | `/opt/node24`（官方二进制，不影响系统） |
| 服务 | `freebie-radar.service`，监听 127.0.0.1:8792 |
| 数据 | `/var/lib/freebie-radar/radar.db` |
| 密钥 | `/etc/aiyo/deals.env`（`ADMIN_TOKEN`，不进仓库） |
| 入口 | `/etc/caddy/conf.d/deals.caddy` |

## 更新

```bash
cd /opt/freebie-radar && sudo -u radar git pull && sudo -u radar /opt/node24/bin/corepack pnpm install --frozen-lockfile && sudo -u radar /opt/node24/bin/corepack pnpm build && sudo systemctl restart freebie-radar
```

## 同步上游

```bash
git fetch upstream && git merge upstream/main   # 冲突一般只在 styles.css 的颜色和 App.tsx 的品牌行
```
