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
