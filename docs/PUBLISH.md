# 第一次把项目发布到 GitHub

建议仓库名为 **mihomo-ros-zh**。可将以下文字作为仓库简介。

> 面向 mihomo-ros 内置 Web 面板的简体中文菜单补丁，采用 OpenClash 术语，支持微软雅黑、离线安装和一键还原。

建议 Topics 为 `mihomo`、`mikrotik`、`routeros`、`openclash`、`i18n`、`zh-cn`。

## 方式一 · 使用网页

1. 在本地解压项目，进入能直接看到 README.md、LICENSE 和 src 的文件夹。Windows 资源管理器可打开「查看 → 显示 → 隐藏的项目」。
2. 打开 [GitHub 新建仓库](https://github.com/new)，填写名称和简介。先选 Private 可在公开前试跑检查。不要另外生成 README、.gitignore 或 License。
3. 在空仓库点击 **uploading an existing file**。把解压后目录里面的文件和子文件夹一起拖入，不要只上传 ZIP，也不要把外层文件夹当作仓库的第一层。
4. 核对根目录中的 README.md、LICENSE、NOTICE、VERSION、SHA256SUMS、mihomo-ros-zh.sh、src、tools、tests、docs，以及 .github、.gitignore 和 .gitattributes。所有文件都应来自项目包。若浏览器跳过点号文件，建议改用下方 Git 方式，尤其要保留 .gitattributes 和 .github/workflows/check.yml。
5. 提交说明可用 `Initial release of mihomo-ros-zh`。提交后打开 **Actions**，确认 `Check and prepare release` 的 verify 任务成功。普通提交跳过 draft 是预期行为。

## 方式二 · Windows PowerShell 和 Git

先在 GitHub 创建空仓库。在解压后的项目根目录打开 PowerShell。不要在下载目录或路由器备份所在的文件夹运行。提交会使用当前 Git 作者信息，公开前检查是否要改用 GitHub 提供的隐私邮箱。

```powershell
git init -b main
git add -- .github .gitattributes .gitignore README.md LICENSE NOTICE VERSION CHANGELOG.md CONTRIBUTING.md SECURITY.md SHA256SUMS mihomo-ros-zh.sh src tests tools docs
git status --short
git diff --cached --stat
```

检查没有个人配置、截图、订阅地址、密钥和额外文件后，再执行。按提示粘贴 GitHub 仓库页面提供的 HTTPS 地址，地址中不要包含密码或令牌。

```powershell
git commit -m "Initial release of mihomo-ros-zh"
$repo = Read-Host "GitHub repository HTTPS URL"
git remote add origin $repo
git push -u origin main
```

## 发布首个正式版

**只选下面一种发布方式。** 请确认检查通过，再发布正式版。

### 网页手动发布

在 Releases 中创建新版本。标签为 `v1.0.0`，目标选择通过检查的提交，粘贴 [发布说明](release.md)。添加仓库根目录的 `mihomo-ros-zh.sh` 和 `SHA256SUMS` 两个附件，不要勾选 **Set as a pre-release**。核对后再发布。GitHub 会另外提供源码归档。

### 推送标签生成草稿

使用 Git 方式上传并通过检查后，可在本地项目根目录执行下面的命令。若改用网页手动发布，就不再执行这些命令。

```powershell
$tag = "v" + (Get-Content -LiteralPath .\VERSION -Raw).Trim()
git tag -a $tag -m "mihomo-ros-zh $tag"
git push origin $tag
```

推送匹配 VERSION 的标签会触发验证，成功后才创建带附件的 **草稿**。仅草稿任务需要仓库内容写权限。无需另填个人令牌。如果仓库策略禁止创建草稿，改用网页方式。草稿不会自动公开，需在 Releases 确认内容再点击发布。

## 发布前验收

- 先在隔离测试环境核对原始页面，保留可用的终端入口。
- 首次执行 check 应不写文件。执行 install 两次，第二次应提示 already active。
- 测试登录、配置文件编辑、策略组配置、代理集文件、规则集文件和备份提示。刷新前保存工作。
- 新版测试中文、英文和俄文互相切换。旧版重点检查按钮和确认框。
- 在维护窗口重启容器，使用 status 确认汉化仍生效。测试新版安装包覆盖升级和旧版回退。
- 执行 uninstall，确认页面恢复，原配置文件、订阅及其他启动脚本未受影响。
- 打开 [GitHub 文件上传说明](https://docs.github.com/en/repositories/working-with-files/managing-files/adding-a-file-to-a-repository) 或 [发布版本说明](https://docs.github.com/en/repositories/releasing-projects-on-github/managing-releases-in-a-repository) 查看平台帮助。