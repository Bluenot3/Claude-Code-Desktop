# Claude Code Desktop

<p align="center">
  <img src="build/icon.svg" width="80" height="80" alt="ZEN AI">
</p>

<p align="center">
  <strong>AI-powered desktop assistant with full system access</strong><br>
  Built by <a href="https://zenai.world">ZEN AI Co</a>
</p>

![Version](https://img.shields.io/badge/version-1.0.0-purple)
![Platform](https://img.shields.io/badge/platform-Windows%20%7C%20macOS%20%7C%20Linux-blue)
![License](https://img.shields.io/badge/license-MIT-green)

## ✨ Features

- 🔍 **File Search** — Find any file on your computer
- 🌐 **Web Browsing** — Search the web, fetch URLs
- 🚀 **App Launching** — Open any application
- 💻 **Command Execution** — Run terminal/PowerShell commands
- 🎨 **Live Artifacts** — Preview HTML and code
- 📷 **Screenshots** — Capture your screen
- 📋 **Clipboard** — Read and write clipboard
- 📊 **Process Management** — View and manage running apps

## 📥 Download

Download the latest version from [zenai.world/claude-code](https://zenai.world/claude-code)

| Platform | Download |
|----------|----------|
| Windows | [Claude-Code-Desktop-Setup-1.0.0.exe](https://zenai.world/claude-code/releases/Claude-Code-Desktop-Setup-1.0.0.exe) |
| macOS | [Claude-Code-Desktop-1.0.0-mac.dmg](https://zenai.world/claude-code/releases/Claude-Code-Desktop-1.0.0-mac.dmg) |
| Linux | [Claude-Code-Desktop-1.0.0-linux.AppImage](https://zenai.world/claude-code/releases/Claude-Code-Desktop-1.0.0-linux.AppImage) |

## 🔧 Requirements

- Windows 10/11, macOS 10.15+, or Linux
- [Anthropic API Key](https://console.anthropic.com) (free to get)
- 200 MB disk space
- Internet connection

## 🚀 Quick Start

1. Download the installer for your platform
2. Run the installer (no admin rights needed)
3. Launch Claude Code Desktop
4. Enter your Anthropic API key when prompted
5. Start chatting!

## 🛠️ Building from Source

### Prerequisites

- Node.js 18+ 
- npm or yarn

### Development

```bash
# Clone the repository
git clone https://github.com/zenai-world/claude-code-desktop.git
cd claude-code-desktop

# Install dependencies
npm install

# Run in development mode
npm start
```

### Building Installers

```bash
# Build for Windows
npm run build:win

# Build for macOS
npm run build:mac

# Build for Linux
npm run build:linux

# Build for all platforms
npm run build:all
```

The installers will be created in the `dist/` folder.

### Creating an Icon

Before building, add your icon files to the `build/` folder:

- `build/icon.ico` — Windows icon (256x256)
- `build/icon.icns` — macOS icon
- `build/icons/` — Linux icons (various sizes)

You can use tools like:
- [icoconvert.com](https://icoconvert.com) for .ico
- [cloudconvert.com](https://cloudconvert.com) for .icns

## 📁 Project Structure

```
claude-code-desktop/
├── main.js          # Electron main process
├── preload.js       # Secure bridge to renderer
├── index.html       # React app & UI
├── styles.css       # Styles
├── package.json     # Dependencies & build config
├── build/           # Icons for installers
│   └── icon.ico
├── dist/            # Built installers (generated)
└── website/         # Download page for zenai.world
    └── index.html
```

## 🔐 Security

- API key stored locally in browser localStorage
- All system operations require explicit user prompts to Claude
- No data sent to ZEN AI servers — only to Anthropic API
- Open source for full transparency

## 📝 License

MIT License — see [LICENSE](LICENSE) for details.

## 🌐 Links

- Website: [zenai.world/claude-code](https://zenai.world/claude-code)
- ZEN AI: [zenai.world](https://zenai.world)
- Anthropic: [anthropic.com](https://anthropic.com)

---

Made with ⚡ by [ZEN AI Co](https://zenai.world)
