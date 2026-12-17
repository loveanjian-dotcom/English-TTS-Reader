# English TTS Reader

**A Local AI-Powered English Text-to-Speech Tool for Listening Practice**

English TTS Reader is a lightweight text-to-speech application designed for English learners. It converts written English into natural-sounding speech using AI-powered voices, making it easier to practice listening, improve pronunciation, and build an immersive English learning environment.

Whether you are studying for IELTS, improving your everyday English, or simply looking for a convenient way to listen to English articles, this tool can help turn your reading materials into audio.

---

# 中文介绍

**一个面向英语学习者的本地 AI 英语文本转语音工具。**

English TTS Reader 是一个专为英语学习者设计的文本转语音（Text-to-Speech）工具。

它可以将英文文本转换为自然流畅的语音，帮助用户将文章、学习材料、例句等文字内容转换成音频，从而更方便地进行英语听力练习。

项目集成了 Microsoft Neural TTS 和 Kokoro-82M AI 音色，支持美式和英式英语发音，提供不同的语音选择。

这个工具最初是我为了改善自己的英语听力学习体验而开发的。现在决定将它开源，希望也能帮助其他英语学习者。

---

## Features | 功能介绍

### 1. Multiple AI Voice Engines | 多种 AI 语音引擎

- Microsoft Neural TTS
- Kokoro-82M AI Voices

提供不同的 AI 语音选择，让英语朗读更加自然。

### 2. American & British English | 美式与英式英语

支持美式英语和英式英语音色，可以根据自己的学习需求选择不同的发音风格。

### 3. English Listening Practice | 英语听力练习

适用于多种英语学习场景：

- Listening to English articles（英语文章听力）
- Practicing example sentences（例句练习）
- Reviewing vocabulary and expressions（复习单词和表达）
- Listening to IELTS study materials（雅思学习材料）
- Creating personalized listening materials（制作个性化听力材料）

### 4. Local Application | 本地运行

- Runs locally on your computer.
- Access the application through your web browser.
- Supports access from other devices on the same local network when network settings allow it.

无需部署到公网服务器，可以在自己的电脑上启动并使用。

---

## Screenshots | 软件截图

### 1. Desktop Interface | 电脑端主界面

![Desktop Interface](screenshots/desktop-interface.png)

### 2. Voice Selection | 音色选择

![Voice Selection](screenshots/voice-selection.png)

### 3. Mobile Interface | 手机端界面

You can also access English TTS Reader from your smartphone through your local Wi-Fi network.

也可以通过手机连接电脑上的 TTS 服务，随时进行英语听力练习。

![Mobile Interface](screenshots/mobile-interface.jpeg)

---

## Getting Started | 使用教程

### 1. Download the Project | 下载项目

Download this repository to your computer.

You can either:

- Click the green **Code** button and select **Download ZIP**.
- Clone the repository using Git.

下载项目后，将压缩包解压到你希望存放的位置。

### 2. Install Node.js | 安装运行环境

Make sure Node.js and npm are installed on your computer.

You can download Node.js from:

https://nodejs.org/

安装完成后，可以在终端输入以下命令检查：

```bash
node -v
npm -v
```

如果能够正常显示版本号，说明运行环境已经准备就绪。

### 3. One-Click Start (Windows) | 一键启动（Windows 推荐）

Double-click **`start-voxflow.bat`** in the project folder. It will automatically install dependencies on the first run, start the local server, and open `http://localhost:3456` in your default browser.

直接双击项目文件夹里的 **`start-voxflow.bat`**，首次运行会自动安装依赖、在后台启动服务，并自动打开默认浏览器进入页面。

### 4. Start via Terminal | 命令行启动

Open a terminal (CMD or PowerShell) and navigate to the project folder.

打开终端，使用 `cd` 命令进入项目文件夹：

```bash
cd path/to/English-TTS
```

例如：

```bash
cd D:\English-TTS
```

然后运行：

```bash
npm start
```

### 5. Open in Your Browser | 浏览器访问

After the application starts successfully, you should see a message similar to:

```text
English TTS Reader running at:

http://localhost:3456

http://127.0.0.1:3456
```

Open either address in your browser to start using the application.

程序启动成功后，复制上述任意一个地址到浏览器，即可开始使用。

---

## Important: First-time Startup | 首次启动说明

**The first launch may take longer than usual.**

On the first launch, the application needs to download and/or load a local AI model of approximately **326 MB**.

Depending on your network speed and computer performance, this process may take some time.

Please be patient and wait for the model to finish loading.

Subsequent launches should be much faster because the model is already available locally.

**中文说明：**

第一次启动时，程序需要下载和加载一个约 **326 MB 的本地 AI 模型**。

因此，首次启动可能需要等待一段时间，具体取决于网络速度和电脑性能。

请耐心等待模型加载完成，不要误以为程序卡住了。

模型首次准备完成后，后续启动通常会快很多。

---

## Access from Your Phone | 手机访问教程

You can also access English TTS Reader from your phone or other devices connected to the same Wi-Fi network.

除了在电脑上使用，你也可以通过手机浏览器访问电脑上运行的 English TTS Reader。

### Step 1. Find Your Computer's Local IP Address

On Windows:

1. Press `Win + R`.
2. Type `cmd` and press Enter.
3. Run the following command:

```bash
ipconfig
```

Find the IPv4 address under your current Wi-Fi adapter.

For example:

```text
IPv4 Address: 192.168.0.247
```

### Step 2. Make Sure the Server Allows LAN Access

The application needs to listen on a network interface accessible to other devices.

The server should listen on:

```text
0.0.0.0:3456
```

If Windows Firewall blocks incoming connections, allow Node.js or create an inbound rule for TCP port `3456` on your private network.

### Step 3. Open It on Your Phone

Make sure your phone and computer are connected to the same Wi-Fi network.

Open your phone's browser and enter:

```text
http://YOUR-COMPUTER-IP:3456
```

For example:

```text
http://192.168.0.247:3456
```

Replace the example IP address with your computer's actual local IPv4 address.

### VPN Users | VPN 用户注意事项

If your computer is connected to a VPN but your phone is not, local network access may be blocked by the VPN.

For Hide.me VPN users:

- Open Hide.me settings.
- Find **Allow local network connections**.
- Enable this option.

If you still cannot access the application, check your Windows Firewall settings and make sure TCP port `3456` is allowed.

**注意：** 手机访问只适用于允许局域网通信的网络环境。这是同一局域网内的访问方式，并不代表可以通过互联网远程访问。

---

## Troubleshooting | 常见问题

### 1. The application takes a long time to start.

第一次启动需要准备约 326 MB 的本地 AI 模型，可能需要等待较长时间。

请等待模型加载完成。

### 2. The browser cannot open the application.

Check the following:

- Make sure the application is running.
- Check whether the terminal displays the local server address.
- Make sure port `3456` is not blocked by another application or firewall.

### 3. My phone cannot access the application.

Check the following:

- Both devices are connected to the same Wi-Fi.
- You are using the correct computer LAN IP address.
- The server is listening on `0.0.0.0:3456`.
- Windows Firewall allows incoming TCP connections on port `3456`.
- If you use a VPN, make sure local network connections are allowed.

### 4. Do I need to run `npm start` every time?

Yes. Start the application from the project folder using:

```bash
npm start
```

Keep the terminal window open while using the application.

---

## About This Project | 关于这个项目

This project started as a personal tool to improve my English listening skills.

I wanted a simple and convenient way to convert English reading materials into audio, experiment with different accents, and make daily listening practice easier.

Over time, it became a useful part of my English learning routine.

I decided to share it as an open-source project so that other English learners can benefit from it too.

这个项目最初只是我为自己制作的一个英语学习工具。

我希望能够方便地将英文阅读材料转换成语音，使用不同的音色和口音进行听力练习，让英语学习变得更加灵活。

现在，我希望把它分享给更多英语学习者。

**Hope you find it useful. Happy learning!**

---

## Contributing | 参与贡献

Suggestions, bug reports, and contributions are welcome!

If you encounter any problems or have ideas for improvement, feel free to open an Issue or submit a Pull Request.

欢迎提出建议、反馈问题或参与项目改进。

---

## License | 开源协议

This project is licensed under the MIT License.

本项目采用 MIT 开源许可证。你可以自由使用、修改和分发本项目，但需要保留原始版权声明和许可证文本。

See the [LICENSE](LICENSE) file for details.

Note: Third-party libraries, AI models, and external services remain subject to their respective licenses and terms of service.
