# 维护中文菜单

## 文件分工

| 文件 | 用途 |
| --- | --- |
| [src/zh-CN.json](src/zh-CN.json) | 菜单名称、解释、按钮、常见俄文及原生中文提示 |
| [src/panel.js](src/panel.js) | DOM 匹配、动态文本、语言切换及工具说明 |
| [src/panel.css](src/panel.css) | 中文字体和控件间距 |
| [src/installer.sh.in](src/installer.sh.in) | BusyBox 安装器模板，预检、挂载和清理逻辑 |
| [tools/build.py](tools/build.py) | 构建单文件安装包、离线预览代码和校验值 |
| [tests/browser.html](tests/browser.html) | 模拟面板，验证显示、按钮和编辑器隔离 |
| [tests/lifecycle.py](tests/lifecycle.py) | 在临时目录中模拟安装、升级、重启和卸载 |

## 翻译原则

1. 先检查 [OpenClash 简体中文词表](https://github.com/vernesong/OpenClash/blob/master/luci-app-openclash/po/zh-cn/openclash.zh-cn.po)。按功能语境选择对应的 msgstr，例如区分「策略组配置」与「策略组」、「代理集配置」与「代理集文件」。
2. mihomo-ros 独有功能尽量使用常见中文说法。消息涉及覆盖、删除、断开连接时保留风险说明。
3. 不翻译 YAML 键名、文件名、订阅、命令、用户输入或调试日志。不得对整页 HTML 做字符串替换。不要提交从个人面板抓取的页面或配置。
4. 简单文本优先修改词表。动态弹窗及混合标签由 panel.js 处理。确保切换语言后不留下中文控件，不修改原事件和输入值。
5. 仅编辑源文件。生成物也要随 PR 一并提交，避免源码和可执行文件不一致。

## 构建与测试

维护端使用 Python 3.9+，标准库即可。Node.js 仅用于语法检查。在 Windows 下可将以下命令中的 python3 换成 python。

```sh
python3 -B tools/build.py
python3 -B tools/build.py --check
python3 -B tests/check.py
node --check docs/menu.bundle.js
node --check docs/demo.js
```

在 Linux 下另运行以下命令，无需真实容器或管理员权限。测试脚本仅在临时目录中改写三处路径声明，并为测试副本重算完整性校验值。请勿直接在开发机运行安装器来代替测试。

```sh
sh -n mihomo-ros-zh.sh
busybox sh -n mihomo-ros-zh.sh
python3 -B tests/lifecycle.py
python3 -B tests/lifecycle.py --busybox
```

浏览器验证可在仓库根目录运行 `python3 -m http.server 8000 --bind 127.0.0.1`，打开下列页面。浏览器测试独立于 Actions 中的构建、脚本和生命周期测试。

- `http://127.0.0.1:8000/docs/` 可点击的菜单预览
- `http://127.0.0.1:8000/tests/browser.html` 俄文版，预期显示 PASS
- `http://127.0.0.1:8000/tests/browser.html?native=1` 多语言切换，预期显示 PASS

## 发布版本

修改 VERSION（不加 v）、CHANGELOG.md、README.md、docs/release.md 和维护说明中的版本示例，按上述流程重建并测试。版本号使用 x.y.z 或 x.y.z-rc.n。安装包第 3 行的校验覆盖除该行外的全部内容，SHA256SUMS 另行校验完整文件。发布流程见 [上传指南](docs/PUBLISH.md)。

提交贡献即表示你同意以本项目的 GPL-3.0-only 许可证提供所提交的改动。