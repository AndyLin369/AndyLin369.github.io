# andylin369.github.io

Andy 的个人网站：<https://andylin369.github.io>

纯静态页面，没有构建步骤，改完文件就生效。

| 想改什么 | 改哪里 |
|---|---|
| 文字、项目、博客 | `index.html`，中文写在 `<span lang="zh">`，英文写在 `<span lang="en">` |
| 头像 | 替换 `assets/avatar.jpg`，用正方形图片 |
| 照片 | 每张两个文件放进 `photos/`：`名字.webp` 大图，`名字-s.webp` 小图，再到 `photos/list.js` 加一行 |
| 颜色 | `style.css` 开头的 `--pri`、`--bg` 等变量 |

版式参考 [astro-theme-pure](https://github.com/cworld1/astro-theme-pure)（Apache-2.0），字体是 [Figtree](https://github.com/erikdkennedy/figtree)（OFL 1.1），许可文件在 `assets/`。跑步视频里的机器人模型是 [JVRC](https://github.com/rohanpsingh/jvrc_mj_description)（BSD-2，CNRS-UM LIRMM、CNRS-AIST JRL）。
