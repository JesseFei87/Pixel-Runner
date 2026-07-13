# Pixel Runner

Pixel Runner 的官方展示与在线游玩站点。页面提供六个关卡的真实游戏截图、终极 Boss 战介绍，以及可直接运行的 Canvas 游戏。

## 本地运行

需要 Node.js `>=22.13.0`。

```bash
npm install
npm run dev
```

开发地址默认为 `http://localhost:3000/`。

使用自定义生产域名时，将受信任的完整站点 origin 配置为 `SITE_URL`；默认已允许 Sites 的 `*.openai.site` 与 Cloudflare 预览的 `*.pages.dev` 域名。

## 验证

```bash
npm test
npm run lint
```

`npm test` 会执行 Vinext 生产构建，并验证正式页面元数据、游戏入口、音乐模块、真实截图、社交预览图及减弱动态效果支持。

## 主要文件

- `app/page.tsx`：展示页、关卡画廊和游戏控制入口
- `app/globals.css`：响应式视觉与动效
- `public/pixel-runner.html`：浏览器游戏副本
- `public/pixel-runner-music.js`：游戏音乐模块副本
- `public/gameplay-*.png`：六关真实 Canvas 截图
- `public/og.png`：社交分享预览图

原始游戏文件为根目录的 `mario-game.html` 与 `pixel-runner-music.js`；展示站不改动其核心逻辑。
