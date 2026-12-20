# mihomo-ros-zh

> **上游主项目 · [Medium1992/mihomo-ros](https://github.com/Medium1992/mihomo-ros)**
>
> **原作者 · [Medium1992](https://github.com/Medium1992)**

感谢 **Medium1992** 开发并公开分享 mihomo-ros，也感谢所有为主项目作出贡献的开发者。我们在 RouterOS 上使用的 Mihomo 容器、内置 Web 配置面板和启动脚本机制都来自上游。**没有 Medium1992 的工作，就不会有这个中文翻译项目。**

本仓库是独立维护的非官方中文扩展，负责简体中文翻译、界面适配和自定义规则编辑功能。补丁依赖上游面板，无法单独运行。

- **首次部署**请先阅读 [主项目安装说明](https://github.com/Medium1992/mihomo-ros#readme)。如果这个面板对你有帮助，欢迎为[原项目](https://github.com/Medium1992/mihomo-ros)点亮 Star。
- **已安装 mihomo-ros** 可直接查看[中文补丁安装步骤](#安装)。翻译和补丁问题请在[本仓库反馈](https://github.com/UnsleepingCat/mihomo-ros-zh/issues)。

## 中文补丁功能

**为 mihomo-ros 内置配置面板提供简体中文菜单，沿用 OpenClash 的中文术语。**

如果你习惯在 OpenClash 里找「策略组配置」「代理集配置」和「规则设置」，这份补丁会把它们放回熟悉的位置。界面优先使用微软雅黑，YAML 和 Shell 编辑器保留等宽字体。

[安装](#安装) · [更新与卸载](#更新与卸载) · [参与翻译](CONTRIBUTING.md) · [版本记录](CHANGELOG.md)

![中文配置管理菜单示意，选中策略组配置](docs/preview.svg)

> **正式版 · v1.0.0**
> 在 RB5009 上使用 rc.8 验证了旧版俄文面板的中文菜单和策略组刷新。正式版沿用该实现。首次使用建议先运行 `check`，留好 WinBox 终端作为还原入口。

## 添加规则

桌面弹窗为 1130 × 1130 CSS 像素，宽高不超过视口减 32 像素。文本框默认 266 像素高。右侧序号按完整编辑器草稿中 rules 列表从 1 开始计算，不代表内核实时索引。示例为虚构数据。保留 RB5009-PRIORITY-V1 段时，新批次放到该段之后，否则置顶。同批维持原序，后加的批次优先于先加的批次。MATCH 始终单独处理。

按 [Mihomo 路由规则](https://wiki.metacubex.one/en/config/rules/) 排列匹配类型。选择类型、填写条件与策略，再点「生成并追加到下方」。策略支持手写已有组名。SUB-RULE 需填写括号条件及已有子规则名。附加参数只在目标 IP 类型显示。未使用下框时可直接提交上方一条。

也可直接粘贴完整规则，每行一条，可带列表短横线。忽略空行、整行注释、rules: 标题，普通规则顺序不变。下框非空时以其内容为准。MATCH 必须放在输入末尾，写入原列表末端，已有兜底需要勾选替换。不要粘贴整份配置。只做常见格式、重复及顺序检查，复杂表达式、策略名、引用与版本兼容性以实际内核校验为准。请先备份。

先备份。在「配置管理 → 配置文件」打开「添加规则」。每次打开或刷新都通过登录会话请求同源 /cgi-bin/oczh-groups。该临时 CGI 调用原版 _lib.sh 的 api GET /group，在容器内读取当前内核策略组。浏览器不再从编辑器提取令牌或直连 9090。使用原面板的认证设置。请保留登录保护。

status 输出 GROUPS_CGI=installed 只代表文件已部署。401 时重新登录；404 检查安装状态；502 检查控制端口、密钥和内核；503 检查镜像兼容性。若旧安装包覆盖本版，旧资源没有启用标记，接口将停止提供数据。使用本版 uninstall 移除接口。

运行组与 DIRECT、REJECT 分列。若存在 PROXY 则首次优先选择，否则请手动选择。刷新会清空旧列表，原组仍存在才保留选择。已生成的文本不会自动改写。SUB-RULE 单独填写子规则名称。原有 Telegram 规则及已有 rule-providers 不会被删除。新增规则需要确认校验通过后应用。工具只处理常规块式 rules 列表。

## 备份与还原

在「实用工具 → 备份与还原」下载 JSON 备份，日志应显示「备份完成，共 9 个文件。」（数量取决于实际内容）。下载 TAR 备份时显示备份大小。只有备份日志框会转换已知的运行提示，未知报错保留原文。备份可能含有密钥和订阅地址，请勿将备份上传至公开仓库。

## 适用范围

| 使用环境 | 安装效果 |
| --- | --- |
| 只有俄文的旧版配置面板 | 将匹配到的导航、17 个配置入口、常用按钮、工具和部分反馈显示为中文 |
| 自带语言切换的新版面板 | 先在登录页或侧栏选择「中文」，再使用 OpenClash 术语和中文样式。切换回英文或俄文时停止汉化 |
| 控制面板、其他内核镜像 | 仅面向 [Medium1992/mihomo-ros](https://github.com/Medium1992/mihomo-ros) 的内置 Web 配置面板。MetaCubeXD、Yacd、WinBox 和 RouterOS 命令行不受影响 |

如果新版自带的中文已经够用，直接选择「中文」即可。这个项目额外提供 OpenClash 译名、配置段说明和字体调整。面板默认使用 HTTP 80 端口，实际地址以部署为准。

**先试用**　下载并解压完整仓库，双击 [docs/index.html](docs/index.html)，在浏览器里切换菜单。页面只含示例，应用和保存按钮不可用。若本机对本地脚本有限制，可在仓库根目录运行 `python -m http.server 8000 --bind 127.0.0.1`，打开 `http://127.0.0.1:8000/docs/`。

## 安装

要求容器有可写的 `/etc/mihomo/scripts/`，且 `/dev/shm/web/assets` 是上游创建的符号链接。要在重建容器后保留汉化，请持久挂载 `/etc/mihomo`。无需在路由器上安装 Python、Node.js 或浏览器扩展。

### 1. 下载并上传

从同一个 Release 下载 [mihomo-ros-zh.sh](mihomo-ros-zh.sh) 和 [SHA256SUMS](SHA256SUMS)。也可以直接从同一版本的源码包取这两个文件。请保留 UTF-8 和 LF 换行，避免把 GitHub 文件预览页另存为脚本。

在 Windows PowerShell 中核对下载文件，两个哈希值应一致。

```powershell
(Get-FileHash -LiteralPath .\mihomo-ros-zh.sh -Algorithm SHA256).Hash
Get-Content -LiteralPath .\SHA256SUMS
```

在 WinBox 的 Files 中，只把脚本上传至映射到 `/etc/mihomo/` 的目录。不要放到 `scripts/`，安装命令会管理启动副本。请勿上传整个仓库至设备。

### 2. 进入容器并预检

在 RouterOS 终端执行下面的命令。容器名有别时请替换最后一个参数。

```routeros
/container/shell mihomo
```

看到容器 Shell 提示符后执行以下命令。预检只读，不切换界面。

```sh
cd /etc/mihomo && sh -n ./mihomo-ros-zh.sh && sh ./mihomo-ros-zh.sh check
```

只有出现 `ZH CHECK OK` 才继续。若提示 `ZH STOP`，先看下方排查表，切勿强制覆盖。

### 3. 安装并验证

```sh
sh /etc/mihomo/mihomo-ros-zh.sh install
sh /etc/mihomo/mihomo-ros-zh.sh status
```

正常结果包含 `ZH READY`、`ACTIVE=yes`、`STARTUP=yes` 和 `CURRENT_BUILD=yes`。先保存浏览器内未提交的编辑，再按 **Ctrl + F5** 强制刷新配置面板。若输出包含 `UI=native-i18n`，在原生语言菜单选择「中文」。

进入「配置管理 → 策略组配置」检查标题和说明。无需点击「应用配置」，无需重启内核。若出现白屏，请直接在容器终端执行卸载命令。

## 更新与卸载

**同版本重复安装**　资源正常时直接返回 `already active`。不反复拼接代码，也不重复写入启动脚本。

**升级或回退**　保留已知可用的安装包。从目标版本重新下载并核对哈希，只替换 `/etc/mihomo/mihomo-ros-zh.sh`，依次执行 `check`、`install`、`status`。启动副本安装成功后可独立运行。保留安装包便于后续管理。

**卸载**　执行以下命令，恢复原始静态资源链接，并删除经识别的项目启动副本。安装包仍在原位置，可再次安装。

```sh
sh /etc/mihomo/mihomo-ros-zh.sh uninstall
```

若安装包已删除，且启动副本是本项目生成的正式格式，可以执行 `sh /etc/mihomo/scripts/99-oc-zh.sh uninstall`。刷新浏览器即可。卸载后若无需保留安装包，可在 Files 手动删除它。

**早期试用版**　安装器只识别特定原始试用脚本的完整校验值及本项目带校验标记的副本。若已有自己修改过的同名脚本，先在本地备份并移出启动目录。保留有意停用的文件时，安装器会暂停安装。

## 常见问题

| 现象 | 处理方法 |
|---|---|
| 页面仍是俄文 | 确认进的是配置面板，检查 `status`，强制刷新。新版需选择「中文」 |
| 仍有少量俄文 | 后端原始报错、脚本输出及未识别的新词条可能保留原文。可提交脱敏后的单条提示 |
| 字体不是微软雅黑 | 字体来自浏览器所在设备。本项目不分发字体。缺少微软雅黑时会使用苹方、思源黑体或系统字体 |
| `Installer changed` | 重新下载发布附件，确认文件完整、无 BOM 且使用 LF。不要直接修改生成文件 |
| `Unsupported`、`Other web overlay` | 当前面板结构或资源链接与预期不符，保留原状，检查镜像版本和其他插件 |
| `Unmanaged`、`Disabled` | 已有同名脚本或停用副本，先确认其用途。不得直接覆盖自己的启动脚本 |
| `Busy` | 等待先前任务结束。意外中断后可在维护窗口重启容器清理内存中的锁 |
| 镜像升级后失效 | 先运行 `status` 和 `check`。新面板结构未适配时停止安装，反馈镜像标签和报错 |

## 工作原理与边界

启动前脚本从 `/www/assets` 读取原版界面，将需要修改的 JS 和 CSS 复制到内存目录，其余资源使用链接。检测通过后，切换 `/dev/shm/web/assets` 的指向。登录页存在单独的 `login.js` 时一并处理。重启后从当前镜像重新生成。

点击「加入编辑器」时会在浏览器本地处理当前配置草稿。安装器不读取运行配置或订阅，增加一个内存 CGI，不改变身份认证、DNS、分流、节点更新或 GEO 更新。策略组查询的网络行为见上文。校验值用于发现损坏或误编辑，不能替代对下载来源的信任。请仅使用可信的发布包。

## 开发与许可

- [维护与测试](CONTRIBUTING.md) · [首次上传与版本发布](docs/PUBLISH.md) · [安全反馈](SECURITY.md)
- [mihomo-ros](https://github.com/Medium1992/mihomo-ros) 提供容器和面板，结构依据其 [启动脚本](https://github.com/Medium1992/mihomo-ros/blob/main/entrypoint.sh)。
- 中文术语优先采用 [OpenClash 简体中文词表](https://github.com/vernesong/OpenClash/blob/master/luci-app-openclash/po/zh-cn/openclash.zh-cn.po)。上游未覆盖的项目功能单独补译，详见 [NOTICE](NOTICE)。
- 独立社区项目，与上述项目无官方隶属关系。项目按 [GPL-3.0-only](LICENSE) 发布。