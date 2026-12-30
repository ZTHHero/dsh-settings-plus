# 设置增强（dsh-settings-plus）

给 DeepSeek Harness 补上一些原生设置里没有的能力：发送快捷键、默认工作区切换、永久删除会话、窗口位置/大小记忆、设置页拖动缩放与大小记忆、隐藏模型设置里的 DeepSeek 提供方卡片，以及停止后编辑并重发刚发送的消息。

插件以 **profile bundle** 安装。安装后，设置左侧会新增一个独立的 **设置增强** 分区，页面标题旁显示当前版本；左侧 **插件** 页里 `dsh-settings-plus` 的 **设置** Tab 也直接提供同一组设置，无需再点进组件配置页。

兼容 DSH 0.4 的工作区环境（workspace v3）；旧版 DSH 的 workspace v2 数据仍可继续使用。

> Settings Enhanced for DeepSeek Harness — send shortcut, deferred default-workspace switch, permanent session deletion, window position/size memory on Windows, a resizable settings dialog with size memory, a DeepSeek provider-card switch, and edit-and-resend for a just-stopped message.

版本变更见 [CHANGELOG.md](CHANGELOG.md)。

## 功能

### 1. 发送快捷键

在 **设置 → 设置增强** 中选择发送消息的按键：

- `Enter` 发送，`Shift+Enter` 换行（默认）；
- `Ctrl/Cmd+Enter` 发送，`Enter` 换行。

选择控件复刻 DSH 原生的选择按钮、右侧 chevron、菜单内选中打勾，不使用浏览器原生 `<select>`。

### 2. 默认工作区目录

选择一个目录作为默认工作区：

- 选择后会弹出确认框；
- 真正的目录切换在**退出应用时**执行；
- 下次启动时 Host 会把结果写回设置：成功显示新目录并清掉待重启提示，失败显示原因；
- DSH 0.4 中，默认工作区保留身份和自己的环境，只把该环境的**主目录**更新为所选目录；其它附加目录及顺序保留。已有会话仍属于该工作区，并按 DSH 的会话环境规则在下一轮使用新目录（不移动会话日志、不改写 `cwd` 或投影缓存）；新会话从新主目录开始。
- 旧版 DSH 的 workspace v2 数据仍按原方式在退出时重写目录并迁移会话、日志和投影缓存；旧默认工作区里没迁移完的会话会在下次退出时继续尝试。

### 3. 移动会话到工作区

会话行的「…」菜单里新增 **移动到工作区**，子菜单会列出当前会话所在工作区之外的其它工作区：

- 选择目标工作区后，只移动选中的这个会话，其它会话不动；
- 退出 DSH 时执行移动，重启后会话出现在目标工作区；
- 每个会话可以单独指定目标，不会简单地全部移动到默认工作区；
- 目标同时携带 `workspaceId`，所以多个工作区使用相同目录时也不会选错目标；
- DSH 0.4 中，移动只改变会话的工作区成员关系（`sessionIds`），不改写会话日志、起始目录或会话已跟随的环境（0.4 不支持让已有会话改跟另一个环境）；旧版 DSH 仍迁移日志、header `cwd`、projection cache 和 workspace 记录。

### 4. 永久删除会话

会话行的「…」菜单里新增「删除会话」：

- 先归档，再删除会话；
- DSH 0.4 起调用 Host 原生 `workspaceRegistry.deleteSession`：连同子代理/侧边对话，清理会话日志、投影缓存以及工作区成员、归档和置顶引用；原生接口不可用时回退到插件自己的存储删除；
- 选中的会话也能删：删完自动跳到它后面那个会话；如果它已经是最后一个，就在同一工作区新建一个会话；
- 归档和删除在同一组菜单页脚中，紧跟在原生「归档」后面。

### 5. 窗口位置和大小（Windows Desktop）

在 Windows 桌面端记住主窗口的位置、大小和最大化状态，默认开启：

- 启动时在 shell 显示窗口之前**同步恢复**，第一帧就是上次的大小，不会先出现默认大小再跳变；
- 运行期间常驻 watcher，移动、缩放、最大化/还原后立即写回（约 300ms 内落盘）；
- 关闭到托盘或正常退出时，由 watcher 负责最后一次写入；退出钩子不再启动 PowerShell，所以退出不会拖住单实例锁——退出后立刻双击图标也能正常打开；
- 保存的位置不在任何显示器上时，会居中到主显示器；
- 可在设置里用「记住窗口位置和大小」开关关闭；关闭后不记录、不恢复。

普通 `dsh web` 浏览器、macOS 和 Linux 会自动跳过这个功能。

### 6. 设置页大小与记忆

设置弹窗的右下角提供拖动柄，按住鼠标拖动即可放大或缩小设置页：

- 面板始终居中，拖动时右下角跟随鼠标；大小限制在当前窗口范围内，最小为 640 × 480；
- 也可以在焦点位于拖动柄时用方向键微调，按住 `Shift` 使用更大的步长；
- 在 **设置 → 设置增强** 中新增「记录设置页大小」开关，默认开启：
  - 开启：拖动结束后保存大小，下次打开设置或刷新页面时恢复；
  - 关闭：当前设置页仍可拖动缩放，但不再保存，重新打开会恢复默认的 824 × 800；重新开启时记录当前页面大小并继续记忆；
  - 窗口尺寸变小时会临时收拢到可视范围，窗口恢复后回到保存的大小；
- 窄屏网页布局（宽度小于 768px，设置页本身占满视口）下不显示拖动柄。

### 7. 隐藏模型设置中的 DeepSeek 选项

在 **设置 → 模型** 中隐藏显示名为 `DeepSeek` 的提供方卡片，保留 `DeepSeek账号`：

- 默认关闭；
- 打开「隐藏设置中的 DeepSeek 选项」后卡片立即隐藏；
- 隐藏通过预先不可见 + 同步扫描实现，切换模型页时不会先闪出 DeepSeek 再消失；
- 只影响 UI 可见性，不会删除提供方，也不影响模型调用。

### 8. 停止后编辑并重发

手动停止最新一轮回复后，这条用户消息的操作行中会出现一个铅笔图标按钮（使用与复制图标相同的原生 Tooltip，悬停提示为「编辑」）：

- 点击后，在原用户消息所在位置打开与**原生输入框同款样式的编辑卡片**：沿用原生 composer 的表面、圆角、描边/阴影、字体、左下角圆形「+」按钮、圆形发送按钮和发送快捷键；不显示权限和模型选择。输入框会随文本自动换行并增高（超过上限后内部滚动），不会截断长文本；点击「+」按钮会在光标处打开引用候选，以**独立悬浮弹窗**显示在卡片外，选择后插入引用，不选择则不会改动文本；
- 编辑输入框支持与原生输入框一致的 `@` 引用：输入 `@` 或 `@"` 后同样以悬浮弹窗按分组显示**文件与文件夹、对话、子智能体、插件**候选，可用上下键选择、Enter/Tab 插入。文件目录可继续补全，含空格的文件路径自动使用引号；对话和插件分别插入原生可识别的 canonical mention，并随编辑后的消息一起发送；
- 关闭按钮为悬浮在卡片右上角（位置向左下微调）的紧凑圆形图标按钮（24px），带有默认灰色圆形背景，悬停时背景加深；点击即可退出编辑并恢复原消息，`Esc` 同样可退出（候选列表打开时先关闭候选列表）。原文本自动填入并获得焦点，点击发送按钮或按当前发送快捷键即可提交；
- 重发后**仍停留在同一个会话、同一条消息上**：原消息气泡直接显示编辑后的文本，被停止的回复及其上下文会被隐藏，助手按新文本继续生成；不会新建会话，也不会追加一条新的用户消息气泡；
- 实现上，Host 把编辑后的文本作为一条 surface replacement 消息追加到会话日志，替换掉被停止回合的模型可见输入（`surfaceOp: { op: 'replace', ... }`），再通过空 continuation 唤醒同一 Agent 生成新回合。原始日志仍然只追加、不删除历史事件；浏览器依据本地映射把原来那条用户消息显示为新文本并隐藏被替换的旧行；
- 仅对**最新一轮**中由**用户手动停止**的回合的**主用户消息**显示；只支持纯文本消息。带图片或文件附件的消息、运行中、有排队消息或子智能体/侧栏分支中时不显示；
- 编辑并重发后如果新回复再次被手动停止，可继续点击同一消息上的铅笔图标再次编辑。

### 9. 设置分区与版本

所有插件设置集中在 **设置 → 设置增强**，页面顶部标明「以下设置由 dsh-settings-plus 插件提供」，并显示当前插件版本。

## 实现要点

- **Bundle 安装**：`package.json` 声明 `dsh.bundle.patch`，包内 `cordis.patch.yml` 插入 `dsh-settings-plus` 行；profile 通过 `dsh.profile.bundles` 选中它。客户端通过 `dsh.client` 提供 Web UI。
- **Host 半侧**（`lib/index.js`、`switch.js`、`profile-state.js`、`window-state.js`）：
  - 声明设置 schema；
  - 处理会话删除请求；
  - 在退出时处理移动会话请求和默认工作区切换；
  - 管理窗口记忆和跨进程状态。
- **Client 半侧**（源码位于 `src/client/`，由 `npm run build:client` 打包为单文件 `lib/client.js`）：
  - 注册 `settings.section` 设置分区；设置页沿用 DSH「通用设置」的标题、分组、圆角卡片与行分隔样式，选择器和开关复用原生视觉规范；
  - 注册 `plugins.bundle.config`（key 为 `dsh-settings-plus`），把同一组设置行显示在 DSH 0.4 插件页的 **设置** Tab；设置页和插件页共用 `SettingsGroups`，不会出现两套实现不同步；
  - 注册会话右键菜单的子菜单（移动、删除）；
  - 在 `conversation.chat.user-actions` 注册仅显示铅笔图标的「编辑并重发」按钮：只在最新回合因用户停止后出现，在原消息所在行打开与原生输入框同款的编辑卡片（不含权限、模型选择，右上角关闭图标按钮），并通过插件的 volatile config 请求队列交给 Host 应用；
  - 通过 `configForms` 读写插件设置；
  - 在原生设置弹窗挂载时附加右下角拖动柄，处理指针拖动 / 方向键缩放并记忆大小；
  - 在模型设置页做 DeepSeek 卡片的可见性处理。
- **设置页大小**：保存在插件配置的 `settingsSize`（`{ width, height }`，CSS 像素）和 `rememberSettingsSize` 开关中；不占用 `state.json`。已保存的大小在视口变化时会重新限制到可视范围，不会覆盖原始记录。
- **唯一状态文件**：`<profile>/.dsh-settings-plus/state.json`。里面包含默认工作区切换记账、`rememberWindow`、`hideDeepSeekModel` 和上次窗口 `window`。Host 与 PowerShell watcher 通过 `state.json.lock` 目录串行化写入。
- **移动会话**：Client 通过子菜单把 `{sessionId, targetWorkspaceId, targetPath}` 加入 config 的 `moveRequests`；Host 退出钩子调用 `moveSessionToWorkspace` 更新 workspace 记录（旧版 v2 还会迁移会话存储），成功的请求从队列清除，失败的请求保留到下次退出重试。
- **DSH 0.4 工作区环境（workspace v3）**：`switch.js` 同时识别 v2 与 v3 注册表。v3 下，默认工作区切换改写该工作区 `defaultEnvironmentId` 所指环境的 `resources`（新目录作为主目录，附加目录保留）；移动会话通过 `targetWorkspaceId` 定位目标、只改两个工作区的 `sessionIds`，不搬运会话日志。Client 优先使用 0.4 新增的公开 `workspaces` 服务，并兼容 `create()` 直接返回 `WorkspaceView` 的新签名。
- **窗口记忆**：profile 插件没有 Electron BrowserWindow API，因此通过包内 PowerShell 脚本调用 Win32 窗口 API。Host 启动时同步恢复（代价是一次 PowerShell 冷启动，约 1.5 秒），之后由 watcher 持续保存；Windows 专用。退出时**不再**同步调用 PowerShell：桌面 shell 会一直等到 Host 退出才 `app.quit()`，而单实例锁要到 Electron 主进程退出才释放，退出钩子里的 `spawnSync` 会让这段时间变成 1.5 秒以上，期间双击图标启动的新实例会静默退出。placement 由 watcher 负责落盘，`window.log` 里能看到 `saved` / `final save`、`exit hook ...ms` 记录。
- **DeepSeek 隐藏**：原生模型设置把 provider 渲染成带 `rowName` 的 `li`；账号卡片额外带 `accountStatus`。插件先用样式把 provider 卡片设为不可见，MutationObserver 同步扫描后只显示非目标卡片，从而保留 `DeepSeek账号` 并消除闪烁。
- **编辑并重发**：Client 把原用户消息所在的 Chat 行标记为编辑态并隐藏原有内容，用 React portal 把编辑卡片挂到该行的独立 host（复用原生 composer 的 `--dsw-specific-input-major`、圆角面板、soft elevation、`--dsh-content-font-size` 和 32px 圆形发送按钮 token，不渲染权限和模型选择，右上角关闭图标按钮调用取消逻辑）。卡片文本经 `editResendRequests` / `editResendResults` 配置队列交给 Host；Host 用 `session.append('user/message', …, { surfaceOp: { op: 'replace', startSeq, endSeq }, sourceEventSeqs })` 替换停止回合的模型可见输入，随后 `agent.followup()` 发送空 continuation 消息唤醒同一会话。编辑后的展示映射保存在浏览器 `localStorage` 的 `dsh-settings-plus.edit-resends.v1`，用于刷新后继续把原气泡显示为新文本并隐藏旧行；原始日志保留审计记录，不删除旧回合事件。再次停止后可基于记录的 `replacementSeq` 继续编辑。
- **无网络请求**：插件不向外部发送数据；状态只保存在本地 profile。

## 开发与构建

- 客户端源码按功能拆分为 `src/client/core.js`、`services.js`、`edit-resend.js`、`workspace.js`、`settings-ui.js`、`settings-resize.js`、`interactions.js`、`styles.js`、`index.js`。
- 安装开发依赖后运行 `npm run build:client` 生成 `lib/client.js`；`npm test` 和 `npm pack` 会先自动构建。
- 浏览器插件仍以单个 `lib/client.js` 作为运行时入口，`src/` 与构建脚本不会打进安装包。

## 安装

### 从 GitHub 安装

在 DSH 的 **Add plugin** 向导中填写：

```text
https://github.com/ZTHHero/dsh-settings-plus
```

点击 Install，安装完成后重启 DSH 或刷新页面：设置左侧会出现 **设置增强**。插件按 profile 安装，切换 profile 后需要在该 profile 里重新安装。

## 使用

- **设置 → 设置增强**（或 **插件 → dsh-settings-plus → 设置**）：发送快捷键、默认工作区、窗口记忆开关、设置页大小记忆开关、DeepSeek 隐藏开关。
- **默认值**：
  - 发送快捷键：`Enter` 发送；
  - 记住窗口位置和大小：开启；
  - 记录设置页大小：开启；
  - 隐藏设置中的 DeepSeek 选项：关闭。
- **窗口记忆开关**：关闭后立即停止记录/恢复；重新打开时先记录当前窗口，再继续跟踪。
- **设置页大小记忆开关**：关闭后仍可在当前设置页拖动缩放，但不再保存；重新打开设置会回到默认大小，重新开启时记录当前大小。
- **DeepSeek 隐藏开关**：默认关闭；打开后 `DeepSeek` 卡片隐藏，`DeepSeek账号` 始终保留。
- **默认工作区**：选择目录后需退出应用再启动，目录切换才会执行（DSH 0.4 下会更新默认工作区环境的主目录）。
- **编辑并重发**：先手动停止正在生成的回复，再点该条用户消息旁的铅笔图标；直接在原消息气泡里修改后点「重发」（或按当前发送快捷键）。仅纯文本消息、仅最新一轮用户停止的回复可用；同一会话、原消息位置直接更新。
- **状态文件**：`<profile>/.dsh-settings-plus/state.json`；删除它可以清除窗口记忆和默认工作区记账。

## 卸载

1. 打开 DSH 的 **插件 → 已安装**；
2. 找到 **设置增强 / dsh-settings-plus**，选择 **卸载 / 移除**；
3. 重启 DSH。

卸载后：

- 插件不再出现在设置里；
- 窗口记忆 watcher 会随应用退出停止；
- 如需彻底清除本地数据，删除 `<profile>/.dsh-settings-plus/` 目录。
