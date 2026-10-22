# ECS / IIS 部署准备

当前目标是现有 Windows Server 2025 ECS，页面和素材同源托管，不使用 OSS。

## 发布包

- 使用 `npm run build` 完成素材校验和 dist 排除，再将本目录 `web.config` 放入发布包根目录。
- ZIP 根目录直接包含 `index.html`、`web.config`、`assets` 与运行素材目录，不额外包一层 dist。
- `web.config` 处理 WebP、WOFF2、WASM、GLB 和 Spline 文件 MIME；首页禁用缓存；哈希assets一年immutable，普通未哈希文件一小时；启用静态/动态gzip及首请求压缩。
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

本机完整发布清单经 gzip 分段传入后，用 `verify-release-manifest.ps1 -Version <版本>` 校验文件数量、大小及 SHA-256；服务器构建路径可用 `-Generate` 从 `releases/<版本>` 反向生成清单，供后续换机比对。云助手编辑器上限 18432 字符；分段任务应在新表单填写，或先用 Ctrl+A、Backspace 清空旧代码。Windows PowerShell JSON 数组应直接赋值，避免用外层数组包装造成计数为 1。

`activate-loopback-release.ps1 -Version <版本>` 限定原有环回绑定，使用 Windows 标准绝对路径作为 IIS physicalPath，逐项枚举版本目录后检查全部公开文件、MIME、缺失资源和视频 Range；失败自动恢复原目录。它校验的是 IIS 实际提供的字节长度与类型，不与本机清单做逐字节比对。验收结果及当前实际状态以 HANDOFF.md 顶部记录为准。

## 参数说明
脚本不再写死提交号与文件数，全部由参数驱动：
- `download-source.ps1 -ArchiveUrl <codeload 短期链接> -Commit <40 位 SHA>`：只接受该提交对应的 codeload 地址。
- `build-downloaded-source.ps1 -WebConfigBase64 <base64> -Commit <40 位 SHA>`：版本目录取提交前 7 位。
- `verify-release-manifest.ps1 -Version <7 位版本> [-ManifestPath <清单>] [-Generate]`。
- `activate-loopback-release.ps1 -Version <7 位版本>`：失败自动回滚到切换前目录。
- `receive-release.ps1 -Version <7 位版本> -ArchiveSha256 <64 位哈希> [-PartCount 8]`：仅用于本机打包后上传的流程。

2026-10-18 用旧脚本完成首次真实IIS验收；2026-10-22完整构建775f457、公开绑定切换e1022a1已执行通过。辅助脚本各自的实测范围见HANDOFF.md，语法通过不等于所有参数组合已执行。

## 首次上线记录（2026-10-22，当前版本见下一节）

正式网站为 https://sansheng.art/，www.sansheng.art 使用同一份 Let’s Encrypt 证书。IIS Sansheng-Staging 虽保留旧站点名，但已经是公开站点；首次上线目录为 releases/775f457，包含775f457源码与TVC简介/ICP备案号四文件补丁。旧版c56b489保留，不要把整个站点删除重建。

证书工具在 C:/sites/sansheng/tools/win-acme-v2.2.9.1701，续期任务名为 win-acme renew (acme-v02.api.letsencrypt.org)。续期通过HTTP-01及IIS源站验证，保留80端口和相关域名绑定，不清理工具和ProgramData/win-acme。当前证书2027-01-20到期，续期已配置但尚未经历到期实测。

后续发布必须保留两个域名的HTTP/HTTPS四条绑定、环回绑定和证书续期任务。activate-loopback-release.ps1已支持-AllowPublicBindings并在e1022a1执行通过；公开站点更新必须传该参数，校验五条绑定后切换physicalPath，失败恢复旧目录。发布前构建新独立目录、校验文件，再切换；服务器源码/临时包继续放网站目录外。现有publish-domain.ps1是首次公开绑定步骤，已上线后不重复执行；issue-letsencrypt.ps1是首次签发步骤，例行续期使用现有计划任务。

HTTP尚未强制跳转HTTPS，对外分享HTTPS地址。服务器release-775f457-files.json记录本次1037文件SHA256基线，保存在incoming，后续发布另建新版本清单。

## 后续日常修改与性能发布（2026-10-22）

当前版本e1022a1（工作区补丁发布，不是Git提交）已采用首帧加载、按需分包、gzip和按资源类型缓存。更新网站沿用本地修改→预览确认→构建检查→独立release目录→保留绑定切换→公网验收，不重新备案或重新申请证书。

1. 先保存/同步确认的源文件；图片继续遵循无损WebP和动图时长上限规则。普通修改不修改域名、SSL或安全组。
2. 可以从固定提交归档完整构建，也可以用build-source-patch.ps1 -Version <新7位版本> -SourceCommit <服务器已有源码40位提交> -PartCount <补丁分段数>。补丁路径须为src或deploy/iis/web.config，包含path/data(base64)/sha256的JSON经gzip/base64分段，放incoming/<PatchPrefix>-part-N.b64。参数化构建脚本已语法检查，首次新参数使用需核对实际输出。
3. 完成构建后，activate-loopback-release.ps1 -Version <版本> -AllowPublicBindings可保留现有五条绑定切换并验收，失败回滚目录；该模式在e1022a1已执行成功。它不负责安装压缩组件，服务器已安装Web-Stat-Compression及Web-Dyn-Compression，当前web.config须保持动态首请求压缩开关。
4. 新版保留旧哈希assets兼容仍打开的旧页面。assets哈希文件一年immutable，index.html不缓存；普通未哈希文件一小时。需要即时替换同名图片时使用新文件名并更新引用。
5. 用实际GET检查Content-Encoding:gzip、解压字节一致、缓存、中文路径、视频Range、首页和缺失文件，不能只看配置命令成功。warm-compression.ps1 -Version <版本>可预热，但应再检查公网全新请求。

每轮改动仍需交接与Git同步；本机dist、.git中的上传包、临时签名URL和日志不提交。CDN/OSS未开通。
