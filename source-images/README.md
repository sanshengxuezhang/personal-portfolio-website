# 图片上传目录（原始图，不提交 git）

把要转换的非 WebP 图片（png / jpg / jpeg / gif / tiff / avif / svg）放进这个目录，然后运行：

```bash
npm run convert:images          # 一次性转换本目录里的所有图片
npm run convert:images:watch    # 持续监听：之后放进来的新图会自动转换
```

转换结果输出到 `public/泛歌精选图片/`。转换时会自动：

- 转成无损 `.webp`（Sharp `lossless: true`、`quality: 100`、`alphaQuality: 100`），保留原始分辨率、透明通道和动画
- 已经是 `.webp` 的图片不重复转码，可直接用于网站
- 去掉浏览器下载去重的 ` 1` / ` 2` 后缀（如 `TG01-1 1.png` → `TG01-1.webp`）
- 把文件名里的空格转成连字符

> 原始图片保留在此目录、不提交 git（已 gitignore）；网站只引用转换后的 webp。
