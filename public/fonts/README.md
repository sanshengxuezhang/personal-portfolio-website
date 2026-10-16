# 本地字体与授权说明

本网站使用 MiSans 字体，以及 IBM Plex Mono。字体文件在本项目域名下加载，不依赖访客连接 Google Fonts 或 jsDelivr。

- MiSans：保持现有 `misans-webfont@4.3.1` 字体分片文件不变，选择源码字符实际涉及的 Unicode 分片，保留各分片的字族、字重及 unicode-range。Light / Regular / Medium / Bold 均有实际使用。浏览器只请求当前页面涉及的字重和分片。
- MiSans 字体协议和上游说明见同目录 `MiSans-license.md`；来源：https://github.com/mobeicanyue/misans-webfont 。包的 Apache 标记不替代 MiSans 字体本身的许可协议。
- IBM Plex Mono：Google Fonts v20 的 Latin 500 / 600 WOFF2 原文件，供首页 ASCII 标题使用；SIL OFL 1.1 协议见 `IBM-Plex-OFL.txt`。字体项目：https://github.com/IBM/plex 。
- 未对下载的字体文件进行重编码、改字形或合并。Monoton 已无实际使用，移除其加载。
- 保留原有 `font-display: swap` 与系统回退字体；加载失败时仍显示文字。

## 更新维护

文案变化后在项目根目录运行 `node scripts/localize-fonts.mjs`，再执行 `node scripts/localize-fonts.mjs --check`，将新增字形所需分片与 CSS 一起提交。只复制原分片，不安装字体处理工具。

上游 CSS、来源版本和授权文本保存在 `scripts/font-sources/`。检查模式完全离线，若源码需要的 Unicode 分片变化则报错，避免新文字意外回退。MiSans 不包含的字符（如部分 emoji）仍使用系统字体。

本目录为整个网站的本地可用字体集合，并非首次打开的下载量。未使用的 TextPressure 组件自带的 Roboto Flex 示例地址不在当前页面加载链路内，本次未下载该字体。
