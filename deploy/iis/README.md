# ECS / IIS 部署准备

当前目标是现有 Windows Server 2025 ECS，页面和素材同源托管，不使用 OSS。

## 发布包

- 使用 `npm run build` 完成素材校验和 dist 排除，再将本目录 `web.config` 放入发布包根目录。
- ZIP 根目录直接包含 `index.html`、`web.config`、`assets` 与运行素材目录，不额外包一层 dist。
- `web.config` 处理 WebP、WOFF2、WASM、GLB 和 Spline 文件 MIME；首页禁用缓存，其余文件暂用 5 分钟缓存，上线验收后再细化内容哈希资源的缓存。
- 应用采用内部状态导航，没有路径路由；不需要 URL Rewrite，也不应把缺失素材回退为 HTML。
- 二进制发布包、校验清单和本机日志放 `.git/`，不提交 Git。上传时对照本机清单验证文件数量及 SHA-256。

## 已执行的服务器安装流程（历史记录）

先核对 IIS 是否存在、已有站点与磁盘余量。新增环境使用 Windows 内置 IIS 静态内容、默认文档、请求筛选、日志、静态压缩和管理脚本组件。静态网站运行不依赖 Node.js 或数据库；本次服务器构建使用单独的便携 Node.js 工具目录。

拟发布目录为 `C:\sites\sansheng\releases\<版本>`，版本目录保留以便回退。审核期间仅准备环境及通过本机环回地址测试；不绑定正式域名、不新增公网入站规则。

安装 IIS 可能默认创建监听 80 端口的 Default Web Site，因此新装时需将默认站点停用，并在安装前检查现有网络规则。不能擅自停止已有业务站点。网站仅绑定 `127.0.0.1:8080` 用于初始检查。

## 远程验收

在 ECS 本机检查：首页 200；缺失图片 404；WebP、WOFF2、WASM MIME 正确；视频 Range 返回 206；各运行资源存在。2026-10-18任务t-hz070dis8h35kw0已完成c56b489版本真实IIS本机验收：1021文件哈希匹配、1020资源HEAD、首页200、缺失404、视频Range206。后续页面修改尚未部署；本机XML或压缩包检查不能替代新版本IIS验收。

备案通过后，再单独确认域名、HTTPS、公开站点绑定与安全组规则；公网验收后决定是否加 ESA。

## 采用的主动下载流程

SFTP 未完成握手后，用户已明确同意将 GitHub 私有仓库短期下载链接交给 ECS。`download-source.ps1` 只接受固定仓库、固定提交的 HTTPS codeload 地址；链接不提交 Git，不把长期 Git 凭据放入服务器脚本。服务器使用内置 curl 下载，源码归档保存在 incoming，远离网站目录。

`build-downloaded-source.ps1` 校验 ZIP 条目路径、官方 Node ZIP 的 SHA-256，安装锁定依赖并构建独立版本目录。GitHub archive 顶层目录包含完整 40 位提交 SHA。构建完成不自动开放公网。

本机完整发布清单经 gzip 分段传入后，用 `verify-release-manifest.ps1` 校验文件数量、大小及 SHA-256。云助手编辑器上限 18432 字符；分段任务应在新表单填写，或先用 Ctrl+A、Backspace 清空旧代码。Windows PowerShell JSON 数组应直接赋值，避免用外层数组包装造成计数为 1。

`activate-loopback-release.ps1` 限定原有环回绑定，使用 Windows 标准绝对路径作为 IIS physicalPath，等待首页可用后检查全部公开文件、MIME、缺失资源和视频 Range；失败自动恢复原目录。验收结果及当前实际状态以 HANDOFF.md 顶部记录为准。

## 重用限制
这些脚本固定为c56b489版本和1021条清单，是已执行部署的记录。后续发布必须先调整固定提交、版本目录与预期清单，核对已有目录和绑定；不能直接重复执行。
