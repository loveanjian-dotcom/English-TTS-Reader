# VoxFlow · 自然英文朗读工作室 (English TTS Reader)

一款专注于**自然音色**与**沉浸式听读**的英文朗读工具，支持两种高质量语音引擎与全文统一预加载：

- **🎙️ AI 本地模型（Kokoro-82M）**：在浏览器 Web Worker 中以 WASM 纯净模式运行，内置 25ms 余弦淡入淡出与峰值限幅降噪，支持 `fp32` 无损纯净精度，全部句子生成完毕后一气呵成连贯朗读。
- **✨ 微软 Neural 在线音色**：通过本地 Node.js 服务转发，支持 Emma、Andrew、Ava、Sonia、Ryan 等 12 款高自然度英/美/澳音色，并发预加载全文语音。
- **实用功能**：语速/音调/句间停顿调节、单篇循环、点击任意句子跳转、浅色/深色主题、支持拖拽 `.txt` / `.md` 文件导入。

## 一键启动（Windows）

1. 确保电脑已安装 [Node.js](https://nodejs.org/)（LTS 版本即可）。
2. 点击本页面右上角 **Code → Download ZIP** 下载并解压（或 `git clone`）。
3. 双击目录里的 **`start-voxflow.bat`**：
   - 首次运行会自动执行 `npm install` 安装依赖；
   - 自动在后台启动服务，并在默认浏览器中打开 `http://localhost:3456`。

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
