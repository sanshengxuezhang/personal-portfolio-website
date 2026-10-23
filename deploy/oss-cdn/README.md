# OSS + CDN 全静态部署方案（资源不改动）

目标：在**不修改任何图片、视频、编码和体积**的前提下，把现有 `dist/` 原样托管到阿里云 OSS，并前置 CDN 加速，取代 ECS 直接对外提供静态文件。

- 现有 ECS / IIS / Let's Encrypt 全部保留，作为回退方案，不删除、不改绑定。
- 应用没有 URL 路由（内部状态导航），只需要根路径 `index.html`，不需要重写规则。
- 当前发布体积：约 **687 MiB / 1045 个文件**（含 JS/CSS 与 public 素材）。

---

## 0. 前置检查

| 项 | 要求 |
|---|---|
| ICP 备案 | 已完成（湘ICP备2026048639号-1）。CDN 加速域名必须已备案 |
| 域名 | `sansheng.art`、`www.sansheng.art` |
| 区域 | OSS Bucket 选**中国内地**（建议与 ECS 同地域，如华东1 杭州） |
| 本地 | `npm run build` 生成的 `dist/` |
| 回退 | 记录当前 DNS 记录与 ECS 公网 IP，切换前把 TTL 调到 60 秒 |

> 如果 Bucket 放在中国香港/海外，不需要备案，但内地访问速度不如内地节点。本项目已有备案，优先内地。

---

## 1. 创建 OSS Bucket 并上传

### 1.1 控制台

1. OSS → 创建 Bucket
   - 名称：例如 `sansheng-site`
   - 地域：华东1（杭州）或与 ECS 同地域
   - 读写权限：**公共读**（静态站点最简单；也可用私有 + CDN 回源鉴权）
   - 版本控制：关闭
2. Bucket → 数据管理 → **静态页面**
   - 默认首页：`index.html`
   - 默认 404 页：留空（缺失素材应保持 404，不要回退到首页）
   - 子目录首页：关闭

### 1.2 上传 `dist/` 内容

要求：ZIP 根目录直接是 `index.html`、`assets/`、`Playground/` 等，不要再套一层 `dist`。

控制台：Bucket → 文件 → 上传文件/文件夹 → 选择 `dist` 内**全部内容** → 上传。

CLI（ossutil v2，需先配置 `ossutil config`）：

```bash
npm run build
ossutil sync dist/ oss://sansheng-site/ --delete
```

> `--delete` 会删除 Bucket 中 dist 不存在的对象，确保与发布集合一致。首次上传不要加 `--delete` 更稳妥，确认内容后再加。

### 1.3 修正 Content-Type（关键）

OSS 会按扩展名推断类型，但以下类型必须确认，否则会影响功能：

| 扩展名 | 正确 Content-Type | 影响 |
|---|---|---|
| `.wasm` | `application/wasm` | 错则 WebAssembly 流式编译失败（物理引擎） |
| `.webp` | `image/webp` | 错则图片不显示 |
| `.woff2` | `font/woff2` | 错则字体不加载 |
| `.glb` | `model/gltf-binary` | 3D 工牌模型 |
| `.mp4` | `video/mp4` | 开场视频、项目视频 |
| `.js` | `text/javascript` | 模块脚本 |
| `.css` | `text/css` | 样式 |
| `.splinecode` | `application/octet-stream` | 机器人场景按二进制 fetch |
| `.json` | `application/json` | 清单文件 |

检查命令（ossutil v2）：

```bash
ossutil stat oss://sansheng-site/assets/physics-*.wasm
```

如类型不对，对该对象设置：

```bash
ossutil set-meta oss://sansheng-site/<path> "Content-Type:application/wasm" --update
```

> 若扩展名较多，可先在控制台抽查 `index.html`、一个 `.wasm`、一个 `.webp`、一个 `.woff2` 四项，确认后再批量上传其余文件。

---

## 2. 创建 CDN 加速域名

### 2.1 先建测试域名（推荐）

先不要动正式域名。新建一个测试加速域名，例如 `test.sansheng.art`：

1. CDN 控制台 → 域名管理 → 添加域名
   - 加速域名：`test.sansheng.art`
   - 业务类型：**图片小文件**（也可选「音视频点播」；静态站点选图片小文件即可）
   - 加速区域：**仅中国内地**（已备案）
   - 源站类型：**OSS 域名** → 选择 `sansheng-site`
   - 回源协议：**HTTPS**
   - 端口：443
2. 按控制台提示，在 DNS 添加一条 **CNAME**：`test` → 控制台给出的 CNAME 地址
3. 等待 CNAME 生效（通常几分钟）

### 2.2 缓存规则

CDN → 域名管理 → 缓存配置 → 缓存过期时间：

| 路径 / 类型 | 缓存时间 | 说明 |
|---|---|---|
| `/`、`/index.html` | **0（不缓存）** | 保证发布后立即生效 |
| `/assets/*` | **31536000 秒（1 年）** | 文件名含内容哈希 |
| `*.webp`、`*.jpg`、`*.png`、`*.mp4`、`*.woff2`、`*.wasm`、`*.glb`、`*.splinecode` | **2592000 秒（30 天）** | 未哈希素材；更新时需换文件名或手动刷新 |
| 其它 | 86400 秒（1 天） | 兜底 |

其它开关：
- **Range 回源**：开启（视频滚动 scrub 必需）
- **忽略参数**：关闭（避免把 Range/查询参数归一化）
- **智能压缩**：开启（gzip/brotli，作用于 html/js/css/json/svg）
- **HTTP/2**：开启
- **HTTP/3（QUIC）**：开启（如控制台支持）

### 2.3 HTTPS

- CDN → HTTPS 配置 → 证书管理 → 上传证书
- 可继续使用 Let's Encrypt（每次续期后需重新上传到 CDN），或直接申请阿里云免费 DV 证书（更省事）
- 开启**强制 HTTPS 跳转**

### 2.4 测试域名验收

在切换正式域名前，用测试域名逐项确认：

```bash
# 1. 首页 200
curl -I https://test.sansheng.art/

# 2. 视频 Range 返回 206
curl -I -H "Range: bytes=0-1023" "https://test.sansheng.art/10%E6%9C%883%E6%97%A5(8)-scrub-gop4.mp4"

# 3. WASM 类型
curl -I https://test.sansheng.art/assets/<physics-哈希>.wasm

# 4. WebP / 字体类型
curl -I https://test.sansheng.art/about-%E8%83%8C%E6%99%AF%E5%9B%BE.webp
```

浏览器验收清单：

- [ ] 开场视频正常出现，滚轮可 scrub，结尾进入作品页
- [ ] 作品主界面（螺旋）正常
- [ ] About 页背景、图标、口袋、6 张爱好卡片
- [ ] Playground：机器人、入口 5 张封面、工作图片墙、动态图
- [ ] 3D 工牌：单击 CONTACT 下落，拖拽、双击翻面
- [ ] 页脚 ICP 备案号与工信部链接
- [ ] 控制台无 4xx/5xx、无 MIME 报错
- [ ] 视频拖动到中段/结尾不报错

> 若出现 `Failed to fetch` 或 WASM 编译失败，优先检查 `.wasm` 的 Content-Type 与 CORS。

---

## 3. 切换正式域名

确认测试域名全部通过后：

1. 在 CDN 添加 `sansheng.art` 与 `www.sansheng.art` 两个加速域名，源站同样选 OSS，配置复制测试域名。
2. 为两个域名配置 HTTPS 证书。
3. 提前 24 小时把 DNS TTL 调为 60 秒。
4. 修改 DNS：
   - `@`（根域名）：A 记录 → **CNAME** 指向 CDN 地址
   - `www`：CNAME 指向 CDN 地址
   - 保留原 A 记录截图/记录值，用于回退
5. 等待解析生效（`nslookup sansheng.art`）。
6. 执行第 2.4 节全部验收。

---

## 4. 预热 CDN

首次访问若命中冷缓存，CDN 仍需回源 OSS。OSS 没有带宽瓶颈，通常很快，但可主动预热关键资源：

CDN 控制台 → 刷新预热 → URL 预热，提交：

- `/`
- `/index.html`
- `/10月3日(8)-scrub-gop4.mp4`
- `/assets/` 下主 JS、CSS
- `/robot/scene.splinecode`
- `/Playground/` 下 5 张入口封面
- `/about-背景图.webp`

后续每次发布后重复一次。

---

## 5. 回退方案

出现无法快速修复的问题时：

1. DNS 把 `@`、`www` 改回原 ECS 公网 IP 的 A 记录。
2. CDN 域名保留，不影响回退。
3. ECS 上的 IIS 站点、五个绑定、Let's Encrypt 证书和续期任务**全程不要删除**。

> 在正式域名稳定运行至少 1–2 周后，再考虑是否停用 ECS 的公网绑定或降配带宽。

---

## 6. 成本估算（以控制台实际价格为准）

| 项 | 用量 | 单价（参考） | 月成本 |
|---|---|---|---|
| OSS 标准存储 | 687 MiB | 约 0.12 元/GB/月 | < 0.1 元 |
| CDN 流量（中国内地） | 假设 100 GB | 约 0.24 元/GB | 约 24 元 |
| CDN HTTPS 请求 | 低 | 按万次计 | 通常 < 1 元 |
| ECS | 保留为回退 | 不变 | 不变 |

对比 ECS 按流量 0.8 元/GB：同样 100 GB，CDN 约 24 元，ECS 约 80 元。

---

## 7. 注意事项

- **备案**：CDN 加速域名必须已备案；子域名能否直接使用取决于备案主体与接入商校验，先在控制台添加测试域名确认。
- **缓存更新**：未哈希素材（图片、视频）缓存 30 天，替换同名文件后必须手动「刷新 URL」，否则旧缓存会持续命中。带哈希的 `assets/*` 不受影响。
- **不要删除 ECS 站点**：OSS 切换完成并稳定前，ECS 是唯一回退路径。
- **不要开启「404 回退首页」**：应用是内部状态导航，缺失素材应保持 404，避免把错误资源当 HTML 返回。
- **证书**：若继续用 Let's Encrypt，续期后需要把新证书同步到 CDN；改用阿里云免费证书可省去这一步。
- 本方案不修改任何图片、视频或编码参数，`dist/` 原样上传。

---

## 9. 助手可代执行的命令（需先在本机配置凭据）

凭据只保存在本机，不要发到聊天、不要提交 Git。建议创建 RAM 用户，只授予：
`AliyunOSSFullAccess`、`AliyunCDNFullAccess`、`AliyunDNSFullAccess`（按需）。

```powershell
# 在本机执行一次（交互式，密钥写入本机配置）
ossutil config
aliyun configure
```

配置完成后，以下步骤可以由助手直接执行：

| 步骤 | 命令 | 是否产生费用/影响线上 |
|---|---|---|
| 创建 Bucket（杭州） | `ossutil mb oss://sansheng-site --region cn-hangzhou` | 轻微（存储） |
| 设为公共读 | `ossutil set-acl oss://sansheng-site public-read -b` | 否 |
| 静态网站托管 | `ossutil website --method put oss://sansheng-site --index-document index.html` | 否 |
| 上传 dist | `powershell -File deploy/oss-cdn/upload-to-oss.ps1 -Bucket sansheng-site` | 流量/存储 |
| 修正 Content-Type | 同上脚本第 2 步 | 否 |
| 查询 CDN 域名 | `aliyun cdn DescribeCdnDomainDetail --DomainName test.sansheng.art` | 否 |
| 查询 DNS 记录 | `aliyun alidns DescribeDomainRecords --DomainName sansheng.art` | 否 |

**需要用户本人在控制台完成、或由助手执行前再次确认的步骤**：

- 创建 CDN 加速域名（计费资源）
- 上传/配置 HTTPS 证书
- 缓存规则、Range 回源、智能压缩、HTTP/3
- 正式域名 DNS 切换（影响线上，必须单独确认）

> 助手不会索要账号密码、AccessKey 或短信验证码；不做未经确认的计费资源创建和 DNS 切换。

## 10. 执行顺序速查

```
1. npm run build                     # 生成 dist（含素材校验与排除）
2. 创建 OSS Bucket（内地、公共读、静态页面 index.html）
3. 上传 dist/ 全部内容
4. 修正 .wasm/.webp/.woff2/.glb/.mp4 的 Content-Type
5. 建测试 CDN 域名 test.sansheng.art（源站 OSS）
6. 配置缓存 / Range / 压缩 / HTTP2+3 / HTTPS
7. 测试域名全量验收
8. 添加正式域名 sansheng.art、www.sansheng.art
9. DNS CNAME 切换（提前降 TTL，保留回退记录）
10. 预热关键资源
11. 正式域名验收
12. 观察 1–2 周后再决定 ECS 是否降配
```

---

## 11. 生产域名上线记录（2026-10-23）

### 当前架构

| 域名 | 解析到 | 源站 | 证书 |
|---|---|---|---|
| sansheng.art | CNAME `sansheng.art.w.kunlunaq.com` | OSS `sansheng-site`（杭州） | Let's Encrypt，`CN=sansheng.art`，含 `www.sansheng.art` |
| www.sansheng.art | CNAME `www.sansheng.art.w.kunlunaq.com` | 同上 | 同上（同一张证书） |
| test.sansheng.art | CNAME `test.sansheng.art.w.kunlunaq.com` | 同上 | 未开启 HTTPS，仅作测试 |

原 ECS 站点 `121.196.193.142` 保留，作为回滚路径，不要删除。

### 证书

- 签发方式：Let's Encrypt，DNS-01 验证（阿里云云解析 API），由 acme.sh 在本机签发
- 有效期：**2026-10-23 → 2027-01-21**
- 私钥与证书存放在本机 `%LOCALAPPDATA%\acme-sh\home\sansheng.art\`
  - `fullchain.cer`（含中间证书，上传 CDN 用这个）
  - `sansheng.art.key`
- 证书已上传到 CDN，证书名：`sansheng-art-letsencrypt`（主域名）、`sansheng-art-letsencrypt-www`（www）

### 续期步骤（到期前 30 天内执行）

```bash
# 1. 重新签发（acme.sh 会自动复用账号；凭据从 ~/.aliyun/config.json 读，不要写进仓库）
cd "%LOCALAPPDATA%\acme-sh\acme-repo"
export Ali_Key="..." Ali_Secret="..."
sh acme.sh --renew -d sansheng.art --force \
  --home "%LOCALAPPDATA%\acme-sh\home" --config-home "%LOCALAPPDATA%\acme-sh\home"

# 2. 重新部署到两个 CDN 域名（证书名要换成新的，否则报 CertNameAlreadyExists）
cert="%LOCALAPPDATA%\acme-sh\home\sansheng.art\fullchain.cer"
key="%LOCALAPPDATA%\acme-sh\home\sansheng.art\sansheng.art.key"
aliyun cdn SetCdnDomainSSLCertificate --DomainName sansheng.art \
  --CertName "sansheng-art-le$(date +%Y%m)" --CertType upload --SSLProtocol on \
  --SSLPub "$(cat "$cert")" --SSLPri "$(cat "$key")"
aliyun cdn SetCdnDomainSSLCertificate --DomainName www.sansheng.art \
  --CertName "sansheng-art-le-www$(date +%Y%m)" --CertType upload --SSLProtocol on \
  --SSLPub "$(cat "$cert")" --SSLPri "$(cat "$key")"
```

### 已知注意事项

- **HTTPS 是 WebGPU 的前提**：HTTP 下浏览器不是安全上下文，Spline 会退回经典 WebGL，机器人身上的「三生」贴花会被跳过（`logoState=skipped-classic-webgl`）。HTTPS 下正常（`attached-141`）。
- **字体 MIME**：OSS 不按扩展名推断 `.woff2`，必须在 `upload-to-oss.ps1` 的 `$metaMap` 里显式设成 `font/woff2`，否则 CDN 返回 `application/octet-stream`。更新后要单独刷新 `/fonts/` 目录。
- **CDN 目录刷新可能不彻底**：目录级刷新后个别边缘节点仍命中旧缓存，必要时按文件 URL 批量刷新。
- **回滚**：把 `@` 和 `www` 改回 A 记录 `121.196.193.142`（ECS 仍在运行，Let's Encrypt 证书仍有效）。
