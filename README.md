# Runfold 官网

[访问官网](https://runfold.top) · [官方发布仓](https://github.com/Wiatt1706/runfold-releases) · [正式版本](https://github.com/Wiatt1706/runfold-releases/releases/latest)

页面支持中文和英文，可用 `?lang=zh`、`?lang=en` 切换。首页的「看 25 秒实录」播放 25 秒的门店订单对账演示。多维数据池区可按时间跳转到 CSV 导入、手机审批和结果写回。桌面和横屏播放 `reconcile-{zh,en}.mp4`，手机竖屏播放 `portrait-{zh,en}.mp4`。两种画幅沿用相同的章节时间，只在点击播放时加载对应视频。实录在本地使用示例订单和浏览器中的手机端，未经过跨网中继。

「产品体验」包含六个功能入口，支持方向键切换和点击放大。默认展示门店对账。桌面可切换导入后和对账后，点「查看原图」才加载相应截图（`orders` 与 `results`），手机端用精简表格展示核对结果。工作台、AI 编排与定时任务截图来自 v3.6.0 的示例环境，AI 回复为预设示例。更换中英文截图时同时检查功能区裁切和分步演示的高亮位置。

桌面与手机共用 `index.html` 中的 `.quick-plans` 套餐表。桌面可切换月付与年付，年付折合月价由年价自动计算。手机端同时展示两行价格。改价时请分别核对中文与英文金额，以及展开后的权益说明。

「应用场景 → 订单日报 → 查看分步演示」用工作台截图展示每日订单汇总，支持暂停、前后切换和重播。开启系统的减少动态效果选项后，演示默认手动翻页。最后一步或「产品体验 → 远程桌面」可进入悬浮鼠标演示，只操作本地截图。拖动圆心或按方向键移动，点准星切换精细模式，滑动滚轮预览滚屏。演示不连接电脑。

## 下载与更新

Android 首选 APK，Windows 首选 EXE。iPhone 和 iPad 提供连接指南及复制电脑版下载页链接，复制权限不可用时显示可手动复制的地址。其他桌面平台可先查看支持平台。手机连接需使用自己的 Windows 工作台生成的二维码。

网站和客户端通过 `/api/latest` 查询当前版本。接口先读取 GitHub Release 的 `latest.json`，检查版本、标签、文件名、下载地址、文件大小与 SHA-256 格式。Windows 安装包命名为 `Runfold-Setup-X.Y.Z.exe`，Android 移动工作台命名为 `Runfold-Mobile-X.Y.Z.apk`。

若清单中的更新说明是自动生成的提交标题，接口会查询同一标签的正式说明。若清单缺失或内容不完整，则用 GitHub Releases API 的资源信息重建。两个来源都无法提供完整安装包时，页面保留 GitHub 下载入口。

## 开发与部署

使用 Node.js 20 或更高版本运行 `node --test tests/latest.test.js`。直接打开 `index.html` 可预览静态内容。完整功能使用 Vercel 部署，框架选择 Other，根目录为仓库根目录，无需构建命令。推送到 main 后检查生产站点的两种语言及版本接口。

可通过以下可选 Vercel 环境变量实现零客户端发版迁移 CDN（默认指向公开纯产物仓 `Wiatt1706/runfold-releases`）：

- `RELEASE_REPO`：覆盖默认 GitHub 纯产物仓库（如 `Wiatt1706/runfold-releases`）。
- `RELEASE_CDN_ORIGIN`：允许的 HTTPS 对象存储/CDN 源站（如 `https://dl.runfold.top`），校验规则仍严格核对文件名、大小与 SHA-256。
- `RELEASE_MANIFEST_URL`：可选的自定义 HTTPS 清单地址（如 `https://dl.runfold.top/latest.json`），优先于 GitHub Releases 读取。

## 服务范围

工作室提供自动化工具和官方云中继。用户自行搭建、测试、授权和运行流程。X 用于产品咨询及使用培训联络，培训采用示例数据，无需用户提供真实业务数据或设备控制权。官网价格表只列云中继套餐。

## 协议审阅与发布

`legal.html` 和 `legal-en.html` 为可直接阅读和打印的服务协议与隐私说明。同步维护章节锚点、发布日期和中英文内容，通过 Git 保留历史版本。公开联系统一指向 BoBoGe 的 X 账号。浏览、下载和咨询不作为同意或签约证明。客户端联网选择和订单确认需单独处理。变更经营者、接收方、留存、跨境处理或收费规则时复核相关披露。

运行 `node --test tests/latest.test.js tests/legal.test.js` 检查版本接口和静态协议入口。
