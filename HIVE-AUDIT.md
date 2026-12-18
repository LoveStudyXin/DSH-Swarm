# DSH Go 蜂巢与 DSH Swarm 0.5.1 对照

对照基线为 [Chimney 的 DSH Go 2.1.0](https://github.com/ccch1mneyyy/dsh-Go/tree/605d8742fd3441e8242e39ae1f65b8e4abe0f572)。范围包含[设计说明](https://github.com/ccch1mneyyy/dsh-Go/blob/605d8742fd3441e8242e39ae1f65b8e4abe0f572/docs/design/agent-hive.md)、[界面目录](https://github.com/ccch1mneyyy/dsh-Go/tree/605d8742fd3441e8242e39ae1f65b8e4abe0f572/app/lib/ui/hive)全部 25 个 Dart 文件、[状态计算](https://github.com/ccch1mneyyy/dsh-Go/blob/605d8742fd3441e8242e39ae1f65b8e4abe0f572/app/lib/state/hive_state.dart)、相关测试和 [Agent Host](https://github.com/ccch1mneyyy/dsh-Go/tree/605d8742fd3441e8242e39ae1f65b8e4abe0f572/runtime/agent-host)。以下界面文件省略 .dart 后缀。

## 为什么看板做完了，还有人在工作

上游分别显示任务进度与成员当下的动作。任务由 work 记录，成员还可以聊天、请求确认、复核。Swarm 增加了指定汇总人和另选回复汇总。旧面板只展示任务计数，用户看不到追加请求与答复的对应关系。

现在「独立作答 3/3」表示三份作答已经提交。第一轮汇总和之后每次追加汇总各有一行，收起看板保留本轮最新一条。追加汇总按请求 ID 匹配，早期记录用汇总人、问题和所选回复匹配。重启后没有完成记录且没有在执行的请求标为已中断，查看不会重发。普通群聊不会增加任务数。

- 点汇总行查看原问题、所选回复和汇总正文。点任务行展开步骤与提交，再点「处理详情」。详情可定位看板或消息。
- 点群名或「处理详情 → 全群」看本地统计、待决定、受阻、附件与时间脉络。切换成员时可在本轮作答和汇总之间切换。
- 工具活动和原生会话预览是成员会话级信息，可能包含其他轮次。任务结果和汇总引用按记录关联。详情不会推断工具内部思考。

## 逐项对照

| 上游文件 | Swarm 中的落点和差异 |
| --- | --- |
| hive_page、hive_entry、hive_front | panel.jsx 在 DSH 侧栏提供蜂巢、群、动态、设备以及未读状态。已打开的群随新记录标为已读。未挂接手机前台和通知系统。 |
| hive_key、hive_panel | 点击地图成员看所在群和近期活动，再次点击进入关联群。可从处理详情打开 DSH 已收录的原会话，其他工具按各自接口预览。未接管宿主全局对话顶栏或返回栈。 |
| hive_layout、hive_map、hive_motion | geometry.js、model.js、motion.js 与 hive-map.jsx 移植六边形网格、设备光晕与连线、进度水波、忙碌光环、消息沿蜂窝间隙飞行拖尾、抵达涟漪、跨设备连线加热、同群协作虚线与浮动消息气泡。同一工具在不同群并发时分格。动态可定位工作中的成员。保留 `prefers-reduced-motion` 静默降级。 |
| hive_timeline、hive_bits、hive_doing | 最近一小时可拖动回放。model.js 直接用上游 RoomLog 按当时已发生的变更重建各轮看板。合并同任务的认领和完成动态。忙碌时显示工具状态或主机报告的无动静时长。未记录的历史工具现场无法还原。 |
| new_room_sheet、hive_mode_badge | 支持分工、各自作答、指定先开始的成员、选择已连接设备的成员及可用权限。Swarm 另有只建项目、模型及推理等级。受支持的工具和授权模式取决于本机适配器。 |
| room_page、room_dock、room_live | 桌面常驻看板与输入区上方的工作条并列。展开可看耗时、步骤、在本页观察到的前两次动作并进入成员详情。可暂停全群。窄窗上下排列，未照搬移动版双卡滑动。 |
| room_board、room_side、room_chronicle | 看板可展开、分派、补充及定位。群概览按记录计算完成、受阻、待决定。连续同类事件五分钟内聚合，间隔三十分钟以上标注空档。点事件跳转，早期任务从群消息查看。桌面用群名进入概览。 |
| hive_ask | 群页和实时总览都显示待处理请求。保留单次允许、拒绝和可用的选项，逐项提交。没有引入批量授权或永久放行。回放不提供审批。 |
| hive_files、room_made | 复用主机附件存储、图片读取和产物接口。首条任务与新一轮保留附件，在群聊可单发附件。支持本机常见图片、文本及 Markdown 预览和下载。远端文件不自动复制到本机。 |
| hive_recipient | 单击 @ 打开菜单，长按滑选，松手选中。切换群保留本次面板内的草稿、附件和收件人，退出面板后不持久化。 |
| second_look_sheet | 处理详情中可选择其他群成员并写复核重点。按上游中文模板填入发给当前成员的草稿，由用户发送。实际转请与采纳取决于成员执行。 |
| hive_how | 按本插件使用场景保留两种协作方式的说明，未恢复示例设备、演示群或模拟数据。 |

## 复用与验证边界

- vendor/agent-host 继续承担成员唤醒、任务流、依赖、冲突归并、文件和设备通信。Swarm 在此基础上增加分轮、明确汇总人、追加请求关联和桌面工具适配。原版默认文本上限保持不变，插件对长回复使用 24,000 字符上限。
- network.js 的可选连接默认关闭。没有接管移动端扫码、后台保活、语音伙伴、系统通知及所有远程中继。跨电脑和手机实机互通仍需单独验证。
- 仓库内 npm test 覆盖模拟成员、临时文件、本机回环、汇总关联和时间回放。另在隔离目录使用上述版本 runtime/tests 的 agent-neighbours、agent-peers、agent-rooms、hive-accidents、hive-asks、hive-conformance、hive-edges、hive-network、room-conformance 九组测试校验内核。没有运行移动端 Flutter 或 phone-bridge 测试。
