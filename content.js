// 个人介绍和作品目录都在这里。保存并刷新网页即可预览。
globalThis.workbench = {
  siteUrl: "https://pigeon6941.github.io/climbing-base/",
  // 每个页面单独的搜索摘要和分享文字。
  descriptions: {
    home: "用岩壁照片设计线路，用攀岩录像复盘动作。这里收录了我做的攀岩工具和小游戏。",
    tools: "用 Crux Studio · 岩序给岩壁照片定线、预览 3D 走法，或用 Beta Notebook · 岩迹对比攀岩录像、记录每次尝试。",
    games: "鸽子的攀岩小游戏目录。"
  },
  profile: {
    name: "PigEON6941",
    headline: ["鸽子的攀岩基地"],
    location: "上海",
    intro: [
      "一个普通高中生的网站",
      "持续更新攀岩相关工具和游戏中"
    ],
    links: [
      { label: "About.me", url: "https://about.me/PigEON6941" },
      { label: "GitHub", url: "https://github.com/PigEON6941/" }
    ]
  },
  // 在对应数组里增加 { name, description, url }，页面就会自动多一张卡片。
  // url 填完整体验网址。留空时显示 status，没有体验按钮。
  // 给已上线的工具加上 shortcut，就能从首页标题下直接进入。
  // art 可省略，省略时使用该分类的通用插图。
  projects: {
    tools: [
      {
        name: "Crux Studio · 岩序",
        description: "用岩壁照片设计攀岩线路，在 3D 里试走自己编排的动作。",
        url: "https://pigeon6941.github.io/crux-studio/",
        art: "route",
        shortcut: { task: "用岩壁照片设计线路", label: "岩序" }
      },
      {
        name: "Beta Notebook · 岩迹",
        description: "回看攀岩视频、比较动作，用线路笔记记录每次尝试。",
        url: "https://pigeon6941.github.io/crux-beta-notebook/",
        art: "notebook",
        shortcut: { task: "用攀岩录像复盘动作", label: "岩迹" }
      }
    ],
    games: []
  },
  empty: {
    tools: "这里暂时还没有工具。",
    games: "第一款小游戏筹备中。"
  }
};
