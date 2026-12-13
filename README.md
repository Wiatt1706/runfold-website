# Runfold Studio 官网

[访问官网](https://autoforge-studio-website.vercel.app) · [主仓库](https://github.com/Wiatt1706/autoforge-studio) · [正式版本](https://github.com/Wiatt1706/autoforge-studio/releases/latest)

页面支持中文和英文，可用 `?lang=zh`、`?lang=en` 切换。首页的悬浮鼠标只操作本地截图。拖动圆心或按方向键移动，点准星切换精细模式，滑动滚轮预览滚屏。演示不连接电脑。

## 下载与更新

网站和客户端通过 `/api/latest` 查询当前版本。接口先读取 GitHub Release 的 `latest.json`，检查版本、标签、文件名、下载地址、文件大小与 SHA-256 格式。Windows 安装包命名为 `AutoForge-Studio-Setup-X.Y.Z.exe`，Android 移动工作台命名为 `Runfold-Mobile-X.Y.Z.apk`。

若清单中的更新说明是自动生成的提交标题，接口会查询同一标签的正式说明。若清单缺失或内容不完整，则用 GitHub Releases API 的资源信息重建。两个来源都无法提供完整安装包时，页面保留 GitHub 下载入口。

## 开发与部署

使用 Node.js 20 或更高版本运行 `node --test tests/latest.test.js`。直接打开 `index.html` 可预览静态内容。完整功能使用 Vercel 部署，框架选择 Other，根目录为仓库根目录，无需构建命令。推送到 main 后检查生产站点的两种语言及版本接口。
