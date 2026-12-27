# Runfold 官网

[访问官网](https://runfold.top) · [主仓库](https://github.com/Wiatt1706/runfold) · [正式版本](https://github.com/Wiatt1706/runfold/releases/latest)

页面支持中文和英文，可用 `?lang=zh`、`?lang=en` 切换。首页的「观看实录」播放 25 秒的门店订单对账演示。多维数据池区可按时间跳转到 CSV 导入、手机审批和结果写回。中英文视频与封面使用 `reconcile-{zh,en}.mp4` 和对应的 WebP 文件。实录在本地使用示例订单和浏览器中的手机端，未经过跨网中继。

「产品体验」包含六个功能入口，支持方向键切换和点击放大。数据池案例使用同一批示例订单导入后和核对后的原始界面截图（`orders` 与 `results`），窄屏聚焦应收、实收和对账结果三列。

「应用场景 → 订单日报 → 查看分步演示」用工作台截图展示每日订单汇总，支持暂停、前后切换和重播。开启系统的减少动态效果选项后，演示默认手动翻页。最后一步或「产品体验 → 远程桌面」可进入悬浮鼠标演示，只操作本地截图。拖动圆心或按方向键移动，点准星切换精细模式，滑动滚轮预览滚屏。演示不连接电脑。

## 下载与更新

网站和客户端通过 `/api/latest` 查询当前版本。接口先读取 GitHub Release 的 `latest.json`，检查版本、标签、文件名、下载地址、文件大小与 SHA-256 格式。Windows 安装包命名为 `Runfold-Setup-X.Y.Z.exe`，Android 移动工作台命名为 `Runfold-Mobile-X.Y.Z.apk`。

若清单中的更新说明是自动生成的提交标题，接口会查询同一标签的正式说明。若清单缺失或内容不完整，则用 GitHub Releases API 的资源信息重建。两个来源都无法提供完整安装包时，页面保留 GitHub 下载入口。

## 开发与部署

使用 Node.js 20 或更高版本运行 `node --test tests/latest.test.js`。直接打开 `index.html` 可预览静态内容。完整功能使用 Vercel 部署，框架选择 Other，根目录为仓库根目录，无需构建命令。推送到 main 后检查生产站点的两种语言及版本接口。
