# VoxFlow · 自然英文朗读工作室 (English TTS Reader)

一款专注于**自然音色**与**沉浸式听读**的英文朗读工具，支持两种高质量语音引擎与全文统一预加载：

- **🎙️ AI 本地模型（Kokoro-82M）**：在浏览器 Web Worker 中以 WASM 纯净模式运行，内置 25ms 余弦淡入淡出与峰值限幅降噪，支持 `fp32` 无损纯净精度，全部句子生成完毕后一气呵成连贯朗读。
- **✨ 微软 Neural 在线音色**：通过本地 Node.js 服务转发，支持 Emma、Andrew、Ava、Sonia、Ryan 等 12 款高自然度英/美/澳音色，并发预加载全文语音。
- **实用功能**：语速/音调/句间停顿调节、单篇循环、点击任意句子跳转、浅色/深色主题、支持拖拽 `.txt` / `.md` 文件导入。
- **⟳ 一键更新**：点页面右上角「检查更新」，有新版会自动下载、覆盖并重启刷新，不用重新解压；设置和文章不受影响。
- **⚡ 多线程并行生成：Kokoro 本地生成时自动用 2-3 个线程同时生成不同句子（按句长均衡分配），fp32 音质不变，全文等待时间大幅缩短。
- **⬇ 下载全文音频**：点击播放区下方的「下载全文音频 (MP3)」按钮，会把全文语音按句拼接（句间停顿与当前设置一致）导出为一个 MP3 文件，方便存到手机离线精听。还没生成的句子会自动先生成再拼接；已播放过的文章直接用缓存拼接，几乎秒下。

## 界面预览

![VoxFlow 桌面界面](screenshots/desktop-interface.png)

| 音色选择 | 手机端界面 |
| --- | --- |
| ![音色选择](screenshots/voice-selection.png) | ![手机端界面](screenshots/mobile-interface.jpeg) |

## 一键启动（Windows）

1. 确保电脑已安装 [Node.js](https://nodejs.org/)（LTS 版本即可）。
2. 点击本页面右上角 **Code → Download ZIP** 下载并解压（或 `git clone`）。
3. 双击目录里的 **`start-voxflow.bat`**：
   - 首次运行会自动执行 `npm install` 安装依赖；
   - 自动在后台启动服务，并在默认浏览器中打开 `http://localhost:3456`。

## 一键启动（macOS）

1. 确保电脑已安装 [Node.js](https://nodejs.org/)（LTS 版本即可）。
2. 点击本页面右上角 **Code → Download ZIP** 下载并解压（或 `git clone`）。
3. 双击目录里的 **`start-voxflow.command`**：
   - 首次运行会自动执行 `npm install` 安装依赖；
   - 自动在后台启动服务，并在默认浏览器中打开 `http://localhost:3456`。
4. 如果双击提示没有权限或无法打开，打开「终端」，进入解压目录后执行一次：

   ```bash
   chmod +x start-voxflow.command
   ```

   之后再双击即可。也可以直接在终端运行 `./start-voxflow.command`。

## 命令行启动

```bash
npm install
npm start
```

然后在浏览器访问 `http://localhost:3456`。

## 手机端访问（同一 Wi-Fi 局域网）

除了在电脑上使用，也可以通过手机浏览器直接访问电脑上运行的 VoxFlow：

1. 确保手机和电脑连接在**同一个 Wi-Fi** 下，并保持电脑端服务运行（监听 `3456` 端口）。
2. 在电脑上按 `Win + R` → 输入 `cmd` 回车 → 运行 `ipconfig`，找到当前 Wi-Fi 的 **IPv4 地址**（例如 `192.168.0.247`）。
3. 在手机浏览器中访问 `http://<你的电脑IP>:3456`（例如 `http://192.168.0.247:3456`）。
4. **注意事项**：
   - 若无法访问，请检查 Windows 防火墙是否放行了 TCP `3456` 端口（或 Node.js）。
   - 若电脑开启了 VPN，请在 VPN 设置中开启 **允许局域网连接（Allow local network connections）**。

## 开源协议 (License)

本项目采用 **MIT License** 开源，你可以自由使用、修改和分发本项目，但需保留原始版权声明和许可证文本。详见 [LICENSE](LICENSE) 文件。

