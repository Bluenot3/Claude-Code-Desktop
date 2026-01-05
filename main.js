const { app, BrowserWindow, ipcMain, dialog, shell } = require('electron');
const path = require('path');
const fs = require('fs');
const { exec, spawn } = require('child_process');
const os = require('os');
const https = require('https');
const http = require('http');

let mainWindow;

const APP_PATH = __dirname;
const USER_HOME = os.homedir();
const DESKTOP_PATH = path.join(USER_HOME, 'OneDrive', 'Desktop');

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 900,
    minHeight: 700,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
    backgroundColor: '#050510',
    titleBarStyle: 'hidden',
    titleBarOverlay: {
      color: 'rgba(5, 5, 16, 0.95)',
      symbolColor: '#8b5cf6'
    },
    frame: false,
  });

  mainWindow.loadFile('index.html');
}

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow();
});

// ============================================
// ANTHROPIC API
// ============================================

ipcMain.handle('api:chat', async (event, { apiKey, messages, systemPrompt, model }) => {
  return new Promise((resolve) => {
    const requestBody = JSON.stringify({
      model: model || 'claude-sonnet-4-5-20250929',
      max_tokens: 8192,
      system: systemPrompt,
      messages: messages
    });

    const options = {
      hostname: 'api.anthropic.com',
      port: 443,
      path: '/v1/messages',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'anthropic-version': '2023-06-01',
        'x-api-key': apiKey,
        'Content-Length': Buffer.byteLength(requestBody)
      }
    };

    const req = https.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => data += chunk);
      res.on('end', () => {
        try {
          const parsed = JSON.parse(data);
          resolve(res.statusCode !== 200 
            ? { error: parsed.error?.message || `API Error: ${res.statusCode}` }
            : { success: true, data: parsed });
        } catch (e) {
          resolve({ error: 'Failed to parse API response' });
        }
      });
    });

    req.on('error', (error) => resolve({ error: error.message }));
    req.write(requestBody);
    req.end();
  });
});

// ============================================
// SYSTEM INFO
// ============================================

ipcMain.handle('system:getInfo', async () => {
  return {
    success: true,
    platform: os.platform(),
    arch: os.arch(),
    hostname: os.hostname(),
    username: os.userInfo().username,
    homedir: USER_HOME,
    desktopPath: DESKTOP_PATH,
    appPath: APP_PATH,
    cpus: os.cpus().length,
    cpuModel: os.cpus()[0]?.model || 'Unknown',
    totalMemory: (os.totalmem() / 1024 / 1024 / 1024).toFixed(2) + ' GB',
    freeMemory: (os.freemem() / 1024 / 1024 / 1024).toFixed(2) + ' GB',
    uptime: (os.uptime() / 3600).toFixed(2) + ' hours',
    nodeVersion: process.version,
    electronVersion: process.versions.electron
  };
});

// ============================================
// FILE SYSTEM
// ============================================

ipcMain.handle('fs:listDir', async (event, dirPath) => {
  try {
    const resolvedPath = dirPath.replace(/^~/, USER_HOME);
    const items = await fs.promises.readdir(resolvedPath, { withFileTypes: true });
    return {
      success: true,
      path: resolvedPath,
      items: items.map(item => ({
        name: item.name,
        isDirectory: item.isDirectory(),
        isFile: item.isFile(),
        path: path.join(resolvedPath, item.name)
      }))
    };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle('fs:readFile', async (event, filePath) => {
  try {
    const resolvedPath = filePath.replace(/^~/, USER_HOME);
    const content = await fs.promises.readFile(resolvedPath, 'utf-8');
    return { success: true, content, path: resolvedPath };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle('fs:writeFile', async (event, filePath, content) => {
  try {
    const resolvedPath = filePath.replace(/^~/, USER_HOME);
    const dir = path.dirname(resolvedPath);
    await fs.promises.mkdir(dir, { recursive: true });
    await fs.promises.writeFile(resolvedPath, content, 'utf-8');
    return { success: true, path: resolvedPath };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle('fs:createDir', async (event, dirPath) => {
  try {
    const resolvedPath = dirPath.replace(/^~/, USER_HOME);
    await fs.promises.mkdir(resolvedPath, { recursive: true });
    return { success: true, path: resolvedPath };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle('fs:delete', async (event, targetPath) => {
  try {
    const resolvedPath = targetPath.replace(/^~/, USER_HOME);
    const stats = await fs.promises.stat(resolvedPath);
    if (stats.isDirectory()) {
      await fs.promises.rm(resolvedPath, { recursive: true });
    } else {
      await fs.promises.unlink(resolvedPath);
    }
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle('fs:exists', async (event, targetPath) => {
  try {
    const resolvedPath = targetPath.replace(/^~/, USER_HOME);
    await fs.promises.access(resolvedPath);
    return { success: true, exists: true };
  } catch {
    return { success: true, exists: false };
  }
});

ipcMain.handle('fs:stat', async (event, targetPath) => {
  try {
    const resolvedPath = targetPath.replace(/^~/, USER_HOME);
    const stats = await fs.promises.stat(resolvedPath);
    return {
      success: true,
      size: stats.size,
      sizeFormatted: formatBytes(stats.size),
      isFile: stats.isFile(),
      isDirectory: stats.isDirectory(),
      created: stats.birthtime,
      modified: stats.mtime,
      path: resolvedPath
    };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

function formatBytes(bytes) {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

// ============================================
// FILE SEARCH - Find files anywhere on laptop
// ============================================

ipcMain.handle('fs:search', async (event, searchPath, query, options = {}) => {
  return new Promise((resolve) => {
    const resolvedPath = searchPath.replace(/^~/, USER_HOME);
    const results = [];
    const maxResults = options.maxResults || 100;
    const searchContent = options.searchContent || false;
    const extension = options.extension || '';
    
    // Use PowerShell for fast searching
    let psCommand;
    
    if (searchContent) {
      // Search file contents
      psCommand = `Get-ChildItem -Path "${resolvedPath}" -Recurse -File -ErrorAction SilentlyContinue | Where-Object { $_.Name -like "*${query}*" -or (Select-String -Path $_.FullName -Pattern "${query}" -Quiet -ErrorAction SilentlyContinue) } | Select-Object -First ${maxResults} FullName, Length, LastWriteTime | ConvertTo-Json`;
    } else if (extension) {
      // Search by extension
      psCommand = `Get-ChildItem -Path "${resolvedPath}" -Recurse -File -Filter "*.${extension}" -ErrorAction SilentlyContinue | Select-Object -First ${maxResults} FullName, Length, LastWriteTime | ConvertTo-Json`;
    } else {
      // Search by name
      psCommand = `Get-ChildItem -Path "${resolvedPath}" -Recurse -ErrorAction SilentlyContinue | Where-Object { $_.Name -like "*${query}*" } | Select-Object -First ${maxResults} FullName, Length, LastWriteTime, PSIsContainer | ConvertTo-Json`;
    }
    
    exec(`powershell.exe -Command "${psCommand.replace(/"/g, '\\"')}"`, { maxBuffer: 10 * 1024 * 1024 }, (error, stdout, stderr) => {
      if (error) {
        resolve({ success: false, error: error.message });
        return;
      }
      
      try {
        let parsed = stdout.trim() ? JSON.parse(stdout) : [];
        if (!Array.isArray(parsed)) parsed = [parsed];
        
        resolve({
          success: true,
          query,
          searchPath: resolvedPath,
          count: parsed.length,
          results: parsed.map(f => ({
            path: f.FullName,
            name: path.basename(f.FullName),
            size: formatBytes(f.Length || 0),
            modified: f.LastWriteTime,
            isDirectory: f.PSIsContainer || false
          }))
        });
      } catch (e) {
        resolve({ success: true, query, results: [], count: 0 });
      }
    });
  });
});

// ============================================
// COMMAND EXECUTION
// ============================================

ipcMain.handle('cmd:execute', async (event, command, options = {}) => {
  return new Promise((resolve) => {
    const cwd = (options.cwd || USER_HOME).replace(/^~/, USER_HOME);
    exec(command, { cwd, timeout: options.timeout || 60000, maxBuffer: 5 * 1024 * 1024 }, (error, stdout, stderr) => {
      resolve({
        success: !error,
        stdout: stdout ? stdout.toString() : '',
        stderr: stderr ? stderr.toString() : '',
        error: error?.message,
        code: error?.code
      });
    });
  });
});

ipcMain.handle('cmd:powershell', async (event, command) => {
  return new Promise((resolve) => {
    const escapedCommand = command.replace(/"/g, '\\"');
    exec(`powershell.exe -Command "${escapedCommand}"`, { maxBuffer: 5 * 1024 * 1024 }, (error, stdout, stderr) => {
      resolve({
        success: !error,
        stdout: stdout ? stdout.toString() : '',
        stderr: stderr ? stderr.toString() : '',
        error: error?.message
      });
    });
  });
});

// ============================================
// WEB BROWSING - Fetch URLs and search the web
// ============================================

ipcMain.handle('web:fetch', async (event, url, options = {}) => {
  return new Promise((resolve) => {
    const protocol = url.startsWith('https') ? https : http;
    
    const req = protocol.get(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        ...options.headers
      },
      timeout: options.timeout || 30000
    }, (res) => {
      // Handle redirects
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        resolve({ success: true, redirect: true, location: res.headers.location, statusCode: res.statusCode });
        return;
      }
      
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        resolve({
          success: true,
          statusCode: res.statusCode,
          headers: res.headers,
          contentType: res.headers['content-type'],
          body: data.substring(0, options.maxLength || 50000) // Limit response size
        });
      });
    });
    
    req.on('error', (error) => resolve({ success: false, error: error.message }));
    req.on('timeout', () => {
      req.destroy();
      resolve({ success: false, error: 'Request timed out' });
    });
  });
});

ipcMain.handle('web:search', async (event, query) => {
  // Use DuckDuckGo's HTML search (no API key needed)
  const searchUrl = `https://html.duckduckgo.com/html/?q=${encodeURIComponent(query)}`;
  
  return new Promise((resolve) => {
    https.get(searchUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
      }
    }, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        // Parse search results from HTML
        const results = [];
        const resultRegex = /<a[^>]+class="result__a"[^>]*href="([^"]+)"[^>]*>([^<]+)<\/a>/g;
        const snippetRegex = /<a[^>]+class="result__snippet"[^>]*>([^<]+)<\/a>/g;
        
        let match;
        while ((match = resultRegex.exec(data)) !== null && results.length < 10) {
          results.push({
            url: match[1],
            title: match[2].replace(/&amp;/g, '&').replace(/&quot;/g, '"')
          });
        }
        
        // Try to get snippets
        let snippetIdx = 0;
        while ((match = snippetRegex.exec(data)) !== null && snippetIdx < results.length) {
          results[snippetIdx].snippet = match[1].replace(/&amp;/g, '&').replace(/&quot;/g, '"').substring(0, 200);
          snippetIdx++;
        }
        
        resolve({
          success: true,
          query,
          count: results.length,
          results
        });
      });
    }).on('error', (error) => resolve({ success: false, error: error.message }));
  });
});

// ============================================
// APP LAUNCHING
// ============================================

ipcMain.handle('app:launch', async (event, appName) => {
  return new Promise((resolve) => {
    // Common app paths
    const appPaths = {
      'notepad': 'notepad.exe',
      'calculator': 'calc.exe',
      'explorer': 'explorer.exe',
      'cmd': 'cmd.exe',
      'powershell': 'powershell.exe',
      'chrome': 'start chrome',
      'edge': 'start msedge',
      'firefox': 'start firefox',
      'vscode': 'code',
      'cursor': 'cursor',
      'word': 'start winword',
      'excel': 'start excel',
      'outlook': 'start outlook',
      'spotify': 'start spotify:',
      'discord': 'start discord:',
      'slack': 'start slack:',
      'teams': 'start msteams:',
    };
    
    const command = appPaths[appName.toLowerCase()] || `start ${appName}`;
    
    exec(command, (error) => {
      resolve({
        success: !error,
        app: appName,
        error: error?.message
      });
    });
  });
});

// ============================================
// PROCESS MANAGEMENT
// ============================================

ipcMain.handle('process:list', async () => {
  return new Promise((resolve) => {
    exec('powershell.exe -Command "Get-Process | Select-Object -First 50 Name, Id, CPU, WorkingSet | ConvertTo-Json"', (error, stdout) => {
      if (error) {
        resolve({ success: false, error: error.message });
        return;
      }
      
      try {
        let processes = JSON.parse(stdout);
        if (!Array.isArray(processes)) processes = [processes];
        
        resolve({
          success: true,
          count: processes.length,
          processes: processes.map(p => ({
            name: p.Name,
            pid: p.Id,
            cpu: p.CPU?.toFixed(2) || '0',
            memory: formatBytes(p.WorkingSet || 0)
          }))
        });
      } catch (e) {
        resolve({ success: false, error: 'Failed to parse process list' });
      }
    });
  });
});

ipcMain.handle('process:kill', async (event, pid) => {
  return new Promise((resolve) => {
    exec(`taskkill /PID ${pid} /F`, (error) => {
      resolve({
        success: !error,
        pid,
        error: error?.message
      });
    });
  });
});

// ============================================
// SCREENSHOTS
// ============================================

ipcMain.handle('screen:capture', async () => {
  return new Promise((resolve) => {
    const screenshotPath = path.join(DESKTOP_PATH, `screenshot-${Date.now()}.png`);
    
    exec(`powershell.exe -Command "Add-Type -AssemblyName System.Windows.Forms; [System.Windows.Forms.Screen]::PrimaryScreen | ForEach-Object { $bitmap = New-Object System.Drawing.Bitmap($_.Bounds.Width, $_.Bounds.Height); $graphics = [System.Drawing.Graphics]::FromImage($bitmap); $graphics.CopyFromScreen($_.Bounds.Location, [System.Drawing.Point]::Empty, $_.Bounds.Size); $bitmap.Save('${screenshotPath.replace(/\\/g, '\\\\')}'); }"`, (error) => {
      resolve({
        success: !error,
        path: screenshotPath,
        error: error?.message
      });
    });
  });
});

// ============================================
// SELF MODIFICATION (DISABLED FOR SAFETY)
// ============================================

ipcMain.handle('self:getSources', async () => {
  const files = ['index.html', 'styles.css', 'main.js', 'preload.js', 'package.json'];
  const sources = {};
  
  for (const file of files) {
    try {
      const content = await fs.promises.readFile(path.join(APP_PATH, file), 'utf-8');
      sources[file] = content.substring(0, 5000) + (content.length > 5000 ? '...(truncated)' : '');
    } catch (error) {
      sources[file] = { error: error.message };
    }
  }
  
  return { success: true, appPath: APP_PATH, sources };
});

ipcMain.handle('self:modifySource', async () => {
  return { success: false, error: 'Direct file modification disabled. Use safeTheme for colors.' };
});

ipcMain.handle('self:reload', async () => {
  mainWindow.reload();
  return { success: true };
});

// ============================================
// PROJECT GENERATION
// ============================================

ipcMain.handle('generate:project', async (event, projectName, files) => {
  try {
    const projectPath = path.join(DESKTOP_PATH, projectName);
    await fs.promises.mkdir(projectPath, { recursive: true });
    
    for (const [filename, content] of Object.entries(files)) {
      const filePath = path.join(projectPath, filename);
      const dir = path.dirname(filePath);
      await fs.promises.mkdir(dir, { recursive: true });
      await fs.promises.writeFile(filePath, content, 'utf-8');
    }
    
    return { success: true, path: projectPath };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

// ============================================
// SHELL OPERATIONS
// ============================================

ipcMain.handle('shell:openPath', async (event, targetPath) => {
  try {
    await shell.openPath(targetPath.replace(/^~/, USER_HOME));
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle('shell:openURL', async (event, url) => {
  try {
    await shell.openExternal(url);
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

// ============================================
// CLIPBOARD
// ============================================

const { clipboard } = require('electron');

ipcMain.handle('clipboard:read', async () => {
  try {
    return { success: true, text: clipboard.readText() || '' };
  } catch (error) {
    return { success: false, error: error.message, text: '' };
  }
});

ipcMain.handle('clipboard:write', async (event, text) => {
  try {
    clipboard.writeText(text || '');
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

// ============================================
// DIALOGS
// ============================================

ipcMain.handle('dialog:save', async (event, options) => {
  return { success: true, ...await dialog.showSaveDialog(mainWindow, options) };
});

ipcMain.handle('dialog:open', async (event, options) => {
  return { success: true, ...await dialog.showOpenDialog(mainWindow, options) };
});

// ============================================
// WINDOW CONTROLS
// ============================================

ipcMain.handle('window:minimize', () => { mainWindow.minimize(); return { success: true }; });
ipcMain.handle('window:maximize', () => { 
  mainWindow.isMaximized() ? mainWindow.unmaximize() : mainWindow.maximize(); 
  return { success: true }; 
});
ipcMain.handle('window:close', () => { mainWindow.close(); return { success: true }; });

// ============================================
// GITHUB INTEGRATION
// ============================================

// Fetch GitHub repo info from URL
ipcMain.handle('github:getRepo', async (event, repoUrl) => {
  return new Promise((resolve) => {
    // Parse GitHub URL: https://github.com/owner/repo or github.com/owner/repo
    const match = repoUrl.match(/github\.com\/([^\/]+)\/([^\/\?\#]+)/);
    if (!match) {
      resolve({ success: false, error: 'Invalid GitHub URL. Expected format: https://github.com/owner/repo' });
      return;
    }
    
    const owner = match[1];
    const repo = match[2].replace(/\.git$/, '');
    
    const options = {
      hostname: 'api.github.com',
      path: `/repos/${owner}/${repo}`,
      method: 'GET',
      headers: {
        'User-Agent': 'Claude-Code-Desktop/1.0',
        'Accept': 'application/vnd.github.v3+json'
      }
    };
    
    const req = https.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          const repoData = JSON.parse(data);
          if (res.statusCode !== 200) {
            resolve({ success: false, error: repoData.message || 'Repository not found' });
            return;
          }
          
          resolve({
            success: true,
            repo: {
              name: repoData.name,
              fullName: repoData.full_name,
              description: repoData.description,
              owner: repoData.owner?.login,
              ownerAvatar: repoData.owner?.avatar_url,
              stars: repoData.stargazers_count,
              forks: repoData.forks_count,
              watchers: repoData.watchers_count,
              language: repoData.language,
              topics: repoData.topics || [],
              defaultBranch: repoData.default_branch,
              htmlUrl: repoData.html_url,
              cloneUrl: repoData.clone_url,
              createdAt: repoData.created_at,
              updatedAt: repoData.updated_at,
              size: repoData.size,
              license: repoData.license?.name,
              openIssues: repoData.open_issues_count,
              isPrivate: repoData.private,
              homepage: repoData.homepage
            }
          });
        } catch (e) {
          resolve({ success: false, error: 'Failed to parse repository data' });
        }
      });
    });
    
    req.on('error', error => resolve({ success: false, error: error.message }));
    req.end();
  });
});

// Get repo README
ipcMain.handle('github:getReadme', async (event, owner, repo) => {
  return new Promise((resolve) => {
    const options = {
      hostname: 'api.github.com',
      path: `/repos/${owner}/${repo}/readme`,
      method: 'GET',
      headers: {
        'User-Agent': 'Claude-Code-Desktop/1.0',
        'Accept': 'application/vnd.github.v3+json'
      }
    };
    
    const req = https.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          const readme = JSON.parse(data);
          if (res.statusCode !== 200) {
            resolve({ success: false, error: 'README not found' });
            return;
          }
          
          // Decode base64 content
          const content = Buffer.from(readme.content, 'base64').toString('utf-8');
          resolve({ success: true, content, name: readme.name });
        } catch (e) {
          resolve({ success: false, error: 'Failed to parse README' });
        }
      });
    });
    
    req.on('error', error => resolve({ success: false, error: error.message }));
    req.end();
  });
});

// Get repo file tree
ipcMain.handle('github:getTree', async (event, owner, repo, branch = 'main') => {
  return new Promise((resolve) => {
    const options = {
      hostname: 'api.github.com',
      path: `/repos/${owner}/${repo}/git/trees/${branch}?recursive=1`,
      method: 'GET',
      headers: {
        'User-Agent': 'Claude-Code-Desktop/1.0',
        'Accept': 'application/vnd.github.v3+json'
      }
    };
    
    const req = https.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          const tree = JSON.parse(data);
          if (res.statusCode !== 200) {
            resolve({ success: false, error: tree.message || 'Tree not found' });
            return;
          }
          
          resolve({
            success: true,
            sha: tree.sha,
            truncated: tree.truncated,
            tree: tree.tree?.slice(0, 200).map(f => ({
              path: f.path,
              type: f.type,
              size: f.size
            })) || []
          });
        } catch (e) {
          resolve({ success: false, error: 'Failed to parse file tree' });
        }
      });
    });
    
    req.on('error', error => resolve({ success: false, error: error.message }));
    req.end();
  });
});

// Get file content from repo
ipcMain.handle('github:getFile', async (event, owner, repo, filePath, branch = 'main') => {
  return new Promise((resolve) => {
    const options = {
      hostname: 'api.github.com',
      path: `/repos/${owner}/${repo}/contents/${encodeURIComponent(filePath)}?ref=${branch}`,
      method: 'GET',
      headers: {
        'User-Agent': 'Claude-Code-Desktop/1.0',
        'Accept': 'application/vnd.github.v3+json'
      }
    };
    
    const req = https.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          const file = JSON.parse(data);
          if (res.statusCode !== 200) {
            resolve({ success: false, error: file.message || 'File not found' });
            return;
          }
          
          // Decode base64 content
          const content = Buffer.from(file.content, 'base64').toString('utf-8');
          resolve({ success: true, content, name: file.name, path: file.path, size: file.size });
        } catch (e) {
          resolve({ success: false, error: 'Failed to parse file' });
        }
      });
    });
    
    req.on('error', error => resolve({ success: false, error: error.message }));
    req.end();
  });
});

// Clone/download a repo to desktop
ipcMain.handle('github:clone', async (event, repoUrl, targetName) => {
  return new Promise((resolve) => {
    const match = repoUrl.match(/github\.com\/([^\/]+)\/([^\/\?\#]+)/);
    if (!match) {
      resolve({ success: false, error: 'Invalid GitHub URL' });
      return;
    }
    
    const owner = match[1];
    const repo = match[2].replace(/\.git$/, '');
    const projectPath = path.join(DESKTOP_PATH, targetName || repo);
    
    // Try git clone first, fall back to zip download
    exec(`git clone https://github.com/${owner}/${repo}.git "${projectPath}"`, { timeout: 120000 }, (error) => {
      if (!error) {
        resolve({ success: true, method: 'git', path: projectPath });
      } else {
        // Fallback: download as zip
        const zipUrl = `https://github.com/${owner}/${repo}/archive/refs/heads/main.zip`;
        const zipPath = path.join(DESKTOP_PATH, `${repo}-temp.zip`);
        
        exec(`powershell.exe -Command "Invoke-WebRequest -Uri '${zipUrl}' -OutFile '${zipPath}'; Expand-Archive -Path '${zipPath}' -DestinationPath '${DESKTOP_PATH}' -Force; Remove-Item '${zipPath}'; Rename-Item '${path.join(DESKTOP_PATH, repo + '-main')}' '${projectPath}'"`, { timeout: 120000 }, (zipError) => {
          if (zipError) {
            resolve({ success: false, error: 'Failed to clone repository: ' + zipError.message });
          } else {
            resolve({ success: true, method: 'zip', path: projectPath });
          }
        });
      }
    });
  });
});

// List user repos (requires token)
ipcMain.handle('github:listRepos', async (event, token, username) => {
  return new Promise((resolve) => {
    const path_url = username ? `/users/${username}/repos?sort=updated&per_page=30` : '/user/repos?sort=updated&per_page=30';
    
    const options = {
      hostname: 'api.github.com',
      path: path_url,
      method: 'GET',
      headers: {
        'User-Agent': 'Claude-Code-Desktop/1.0',
        'Accept': 'application/vnd.github.v3+json',
        ...(token ? { 'Authorization': `token ${token}` } : {})
      }
    };
    
    const req = https.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          const repos = JSON.parse(data);
          if (!Array.isArray(repos)) {
            resolve({ success: false, error: repos.message || 'Failed to fetch repos' });
            return;
          }
          
          resolve({
            success: true,
            count: repos.length,
            repos: repos.map(r => ({
              name: r.name,
              fullName: r.full_name,
              description: r.description,
              stars: r.stargazers_count,
              language: r.language,
              updatedAt: r.updated_at,
              htmlUrl: r.html_url,
              isPrivate: r.private
            }))
          });
        } catch (e) {
          resolve({ success: false, error: 'Failed to parse repos' });
        }
      });
    });
    
    req.on('error', error => resolve({ success: false, error: error.message }));
    req.end();
  });
});
