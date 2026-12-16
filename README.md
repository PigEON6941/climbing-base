# 鸽子的攀岩基地

一个普通高中生的网站。持续更新攀岩相关工具和游戏中。

[访问网站](https://pigeon6941.github.io/climbing-base/) · [工具](https://pigeon6941.github.io/climbing-base/tools/) · [小游戏](https://pigeon6941.github.io/climbing-base/games/)

## 更新内容

编辑 [content.js](content.js) 后刷新网页就能预览。

- 在 `profile.intro` 修改介绍，在 `profile.links` 修改外部主页。
- 在 `projects.tools` 或 `projects.games` 添加作品。填写 `name`、`description` 和 `url` 即可。没有网址时把 `url` 留空，用 `status` 写进度。
- 在工具条目中添加 `shortcut` 可以显示首页直达入口。小游戏尚未上线时，小游戏页也会显示这些入口。所有页面共用工具条目里的 `url`。
- 导航和目录按有效网址统计作品数量。填入第一款小游戏的有效网址后，两处的「筹备中」和小游戏页的工具推荐会自动消失。
- 三页的摘要放在 `descriptions`，分享图是 `assets/share-*.jpg`，尺寸为 1200 × 630。

## 预览与发布

可以直接打开 `index.html`，也可以在仓库目录运行 `python -m http.server 8000`，然后访问 `http://localhost:8000/`。

发布前用 Node.js 生成三页静态 HTML，再检查网址、分享预览和空分类。无需安装依赖。

```sh
node scripts/render.cjs
node --test scripts/site.test.cjs
```

将修改和生成的 HTML 一起推送到 `main`，GitHub Pages 会从仓库根目录发布。静态内容保证脚本加载失败时仍可打开作品。发布后在 320、375、390 像素宽和桌面浏览器检查首屏、目录和两张工具卡片，并用 Tab 和回车核对链接。

复测首页滚动时，在 390 × 844 竖屏下滚动 200 像素，在 568 × 320 横屏下滚动 80 像素。两条直达链接都应清晰可点，用 Tab 在两者间切换应保持滚动位置，回到顶部后布局应与初始状态一致。

鸽子模型在 [pigeon.js](pigeon.js)。[assets](assets/) 中的 Base Display、Base Mono 分别是 Barlow 和 IBM Plex Mono 的拉丁字符子集，沿用原字体的 SIL OFL 许可。
