## mihomo-ros-zh v1.0.0

首个正式版。为 mihomo-ros 内置 Web 面板提供简体中文菜单，沿用 OpenClash 常用术语。

- 在配置编辑器中逐条生成或批量粘贴自定义规则，预览插入位置，保留已有优先规则。
- 每次打开添加规则窗口或点击「刷新策略组」时，通过面板同源接口读取运行中的策略组，支持中文组名。
- rc.8 已在 RB5009 的旧版俄文面板验证中文菜单和策略组刷新。正式版沿用相同实现。其他环境请先备份并检查兼容性。
- 旧版俄文界面可使用中文菜单。新版请选择原生「中文」后使用 OpenClash 术语。
- Windows 优先采用微软雅黑，代码编辑区保留等宽字体。
- 下载附件中的 mihomo-ros-zh.sh 和 SHA256SUMS，核对后将脚本上传到容器的 /etc/mihomo/ 目录。

在容器 Shell 中逐行运行，仅在看到 ZH CHECK OK 后安装。

```sh
sh /etc/mihomo/mihomo-ros-zh.sh check
sh /etc/mihomo/mihomo-ros-zh.sh install
sh /etc/mihomo/mihomo-ros-zh.sh status
```

保存浏览器中未提交的修改后按 Ctrl + F5。卸载时执行以下命令。

```sh
sh /etc/mihomo/mihomo-ros-zh.sh uninstall
```

仅适用于 mihomo-ros 内置的配置管理页面。部分后端报错和脚本输出可能保留原文。项目采用 GPL-3.0-only。