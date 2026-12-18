# DSH Swarm · 蜂巢

在 DeepSeek Harness 桌面端把多个本机智能体放进同一个群。可以请它们各自作答并复核，也可以让一位成员先拆任务，其他成员分头完成。侧栏的「蜂巢」展示成员、对话、任务看板和事件时间轴。

本项目是基于 [Chimney 的 DSH Go 2.1.0](https://github.com/ccch1mneyyy/dsh-Go/tree/v2.1.0) 的第三方桌面插件，沿用上游协作内核，将 Flutter 操作界面改写为 DSH 面板。新增空项目、分成员模型与推理设置、WorkBuddy 和 Pi 接入。授权及修改说明见 [NOTICE.md](NOTICE.md)。

## 安装到桌面版

在 macOS 上验证过。需要已登录的 DSH 桌面版、Git 和 Node.js 22 或更高版本，推荐 Node 24。插件声明的 DSH 版本范围是 `^0.3.0-rc.4`。其他系统尚未验证。仓库已包含前端构建文件，安装主插件无需执行 npm install。

1. 在终端执行以下命令。最后一行会打印插件目录的绝对路径。

   ```sh
   git clone https://github.com/LoveStudyXin/DSH-Swarm.git "$HOME/DSH-Swarm"
   cd "$HOME/DSH-Swarm"
   pwd
   ```

2. 打开 DSH 的「插件 → 添加」，选择本地目录，粘贴上一步打印的路径，启用 `dsh-local-hive`。保留这个目录。如果已装同 ID 的本地版，先备份数据并核对加载路径，避免添加两个副本。
3. 重启 DSH，点左侧「蜂巢」。可以先切到「示例」看模拟群。使用真实工具时，在「本机 → Agent」点「重新检测」，读取当前账号可用的模型菜单。检测会在空目录打开工具会话，不提交提示词。

## 更新

先结束运行中的任务、保存未发草稿并退出 DSH。在终端执行以下命令，然后重新打开 DSH。

```sh
git -C "$HOME/DSH-Swarm" pull --ff-only
```

本地目录安装会建立链接。更新需要主动拉取，重新启动后才会加载新代码。如果 Git 提示本地有更改，请先保留自己的修改。市场安装的副本不跟随这个目录更新。

## 开始协作

- 只想分类时，点「拉一个群」，只填项目名称，选择成员并点「只创建项目」。第一次发送需求或者添加任务才会唤醒成员。首条需求直接发给全群时，会沿用建群选的协作方式。
- 真正开始时，填入首条任务，选择「各想各的」或「分工做」，核对成员、目录和权限，再点「确认并开始」。单个工具也可以从 Agent 详情里「单独对话」。
- 在 Agent 设置新会话默认值，或在建群时为各成员指定模型和推理等级。点击群右上角的成员，在空闲时更改本群设置。部分模型不提供独立推理档位。会话模型以工具实际报告为准。工具菜单不保证账户额度或调用权限。
- 模型调用可能产生费用。多个成员可能互相唤醒并多轮调用。先用测试目录和一件小任务验证，按需批准工具操作。

## 本机工具

每台电脑都需要自己的账号和工具。只安装要用的成员。初次组群至少需要两位可用成员。插件不会附送账号、第三方 CLI、模型额度或本机聊天数据。

| 成员 | 本机准备 |
| --- | --- |
| DSH | 登录桌面版，确保可用 DSH 的 ACP 配置。macOS 会尝试桌面端自带的 CLI。 |
| Codex | 安装并登录 Codex CLI，确保可以运行 `codex`。 |
| Claude Code | 使用下方命令安装可选的 Claude Agent SDK，并在本机完成 Claude Code 登录。 |
| Antigravity | 安装支持 `agy acp` 的 Antigravity CLI，完成授权。 |
| WorkBuddy | 安装并登录支持 `codebuddy --acp` 的 [WorkBuddy Code CLI](https://www.codebuddy.cn/docs/cli/acp)。桌面登录不一定会同步。 |
| Pi | 安装并登录 Pi CLI，另安装 `pi-acp`。请在菜单中选择自己已授权的服务商。 |

可选组件可以安装到插件专用目录。以下命令按需选用，会从 npm 下载相应第三方软件。

```sh
root="$HOME/.dsh/local-plugins/dsh-local-hive/runtime"
npm install --prefix "$root/claude-sdk" @anthropic-ai/claude-agent-sdk@0.3.346
npm install --prefix "$root/pi-adapter" pi-acp@0.0.36
npm install --prefix "$root/workbuddy-cli" @tencent-ai/codebuddy-code@2.191.3
"$root/workbuddy-cli/node_modules/.bin/codebuddy"
```

工具在终端可用但检测不到时，请检查桌面应用的 PATH。插件也查找 /usr/local/bin、/opt/homebrew/bin 和用户的 ~/.local/bin。安装可选组件后重启 DSH，再点「重新检测」。

## 数据和边界

插件启动本机 Node 子进程，通过需要桌面端登录的接口和本机回环通信。配置、会话记录、附件及可选运行组件在 `~/.dsh/local-plugins/dsh-local-hive/runtime`，默认工作目录在 `~/DSH-蜂巢`。上游会在重新加载时清理超过 30 天无活动的群，重要内容请另存。各工具还可能保留自己的历史。

成员会按对应工具的账号和权限运行，可以把任务内容、附件或文件内容发给模型服务商。工作目录不提供文件系统隔离。只在信任的项目中使用，避免输入敏感数据。局域网配对默认关闭。开启后受信设备可以调用本机工具，限在可信网络中使用，完成后请撤销配对并关闭连接。已做本机回环测试，跨电脑和手机配对尚未做真机验收。

## 开发与验证

```sh
npm test
npm install --ignore-scripts
npm run build
```

测试使用临时目录、模拟成员和本机回环。前端源码在 panel.jsx、controls.jsx 和 panel.css，client.js 由 esbuild 生成。变更前端后请同步提交构建文件。项目按 [AGPL-3.0-only](LICENSE) 提供，第三方组件保留各自的授权声明。
