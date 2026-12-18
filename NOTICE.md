# Attribution and modifications

DSH Swarm is an independent adaptation by LoveStudyXin. It is not an official distribution from DeepSeek, Chimney or the tool vendors.

- [DSH Go by Chimney](https://github.com/ccch1mneyyy/dsh-Go/tree/605d8742fd3441e8242e39ae1f65b8e4abe0f572), v2.1.0, AGPL-3.0-only. The corresponding license is in LICENSE and vendor/agent-host/LICENSE. This project incorporates runtime/agent-host and the room-stage fixture. The React interface and timeline adapt the Flutter Hive views.
- [DSH TUI by Chimney](https://github.com/ccch1mneyyy/dsh-TUI/tree/ede33a9878c0a011468fdf54b2f699169f7e8ecf), v0.21.2, [MIT](licenses/dsh-TUI.txt). The bundled agent backend in vendor/agent-host/lib/vendor/agent-backends includes [ws](licenses/ws.txt) and [yaml](licenses/yaml.txt). The manifest records the upstream and locally modified hashes.
- [QRCode for JavaScript by Kazuhiko Arase](https://github.com/kazuhikoarase/qrcode-generator), [MIT notice](licenses/qrcode.txt). The accompanying license supplied with the QR module is retained in vendor/qr/LICENSE.

- [Marked](https://github.com/markedjs/marked), v18.0.11, [MIT license](licenses/marked.txt), is compiled into the desktop client.

Changes on 2026-12-18 include the DSH desktop plugin entry point, frontend port, local peer bridge, optional pairing controls, empty projects, per-member model selection, historical model labels, CLI adapters, Markdown rendering, selectable reviewers and per-round task summaries. Version 0.5.1 adapts the upstream recipient dial, live activity panel, chronicle and second-look prompt, reuses RoomLog in timeline playback and connects summary requests with board entries. See [the comparison](HIVE-AUDIT.md). Local edits to the upstream runtime affect agents/hub.js, agents/rooms.js, hive/room.js and agent-backends.mjs. The public interface uses text badges in place of vendor application icons.

[Source and build instructions](https://github.com/LoveStudyXin/DSH-Swarm). No vendor CLI or user runtime is redistributed.
