# GitHub Setup Instructions

## Quick Setup

Run the automated setup script:

```powershell
.\setup-github.ps1
```

This script will:
1. Check/configure your Git user settings
2. Create an initial commit (if needed)
3. Guide you through creating the GitHub repository
4. Push your code to GitHub

---

## Manual Setup

If you prefer to do it manually:

### 1. Configure Git (if not already done)

```powershell
git config --global user.name "Your Name"
git config --global user.email "your.email@example.com"
```

### 2. Create Initial Commit (if needed)

```powershell
git add .
git commit -m "Initial commit: Claude Code Desktop - AI-powered desktop assistant by ZEN AI Co"
```

### 3. Create Repository on GitHub

1. Go to: https://github.com/new
2. Repository name: `claude-code-desktop`
3. Description: `AI-powered desktop assistant with full system access, GitHub integration, and web browsing. Built by ZEN AI Co.`
4. Visibility: **Public** (recommended) or Private
5. **DO NOT** initialize with README, .gitignore, or license
6. Click "Create repository"

### 4. Push to GitHub

```powershell
git remote add origin https://github.com/YOUR-USERNAME/claude-code-desktop.git
git branch -M main
git push -u origin main
```

**Note:** You'll need to authenticate. Use either:
- **Personal Access Token** (recommended): https://github.com/settings/tokens
- **SSH** (if configured): Change `https://` to `git@github.com:`

---

## Repository Details

- **Name:** `claude-code-desktop`
- **Description:** AI-powered desktop assistant with full system access, GitHub integration, and web browsing. Built by ZEN AI Co.
- **License:** MIT (add LICENSE file if needed)
- **Topics:** `electron`, `claude`, `ai`, `desktop-app`, `zen-ai`, `anthropic`

---

## After Pushing

1. Update the clone URL in README.md (line 63) to your repo URL
2. Add topics to your repository on GitHub
3. Enable GitHub Pages if you want to host the website (website/ folder)
4. Create releases when you build installers

---

Made with ⚡ by ZEN AI Co


