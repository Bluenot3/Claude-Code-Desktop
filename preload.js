const { contextBridge, ipcRenderer } = require('electron');

// ============================================
// CLAUDE CODE DESKTOP - FULL SYSTEM BRIDGE
// Complete laptop control capabilities
// ============================================

contextBridge.exposeInMainWorld('claudeSystem', {
  
  // ========== ANTHROPIC API ==========
  api: {
    chat: (apiKey, messages, systemPrompt, model) => 
      ipcRenderer.invoke('api:chat', { apiKey, messages, systemPrompt, model }),
  },
  
  // ========== SYSTEM INFO ==========
  getSystemInfo: () => ipcRenderer.invoke('system:getInfo'),
  
  // ========== FILE SYSTEM ==========
  fs: {
    listDir: (path) => ipcRenderer.invoke('fs:listDir', path),
    readFile: (path) => ipcRenderer.invoke('fs:readFile', path),
    writeFile: (path, content) => ipcRenderer.invoke('fs:writeFile', path, content),
    createDir: (path) => ipcRenderer.invoke('fs:createDir', path),
    delete: (path) => ipcRenderer.invoke('fs:delete', path),
    exists: (path) => ipcRenderer.invoke('fs:exists', path),
    stat: (path) => ipcRenderer.invoke('fs:stat', path),
    search: (searchPath, query, options) => ipcRenderer.invoke('fs:search', searchPath, query, options),
  },
  
  // ========== COMMAND EXECUTION ==========
  cmd: {
    execute: (command, options) => ipcRenderer.invoke('cmd:execute', command, options),
    powershell: (command) => ipcRenderer.invoke('cmd:powershell', command),
  },
  
  // ========== WEB BROWSING ==========
  web: {
    fetch: (url, options) => ipcRenderer.invoke('web:fetch', url, options),
    search: (query) => ipcRenderer.invoke('web:search', query),
  },
  
  // ========== APP LAUNCHING ==========
  app: {
    launch: (appName) => ipcRenderer.invoke('app:launch', appName),
  },
  
  // ========== PROCESS MANAGEMENT ==========
  process: {
    list: () => ipcRenderer.invoke('process:list'),
    kill: (pid) => ipcRenderer.invoke('process:kill', pid),
  },
  
  // ========== SCREENSHOTS ==========
  screen: {
    capture: () => ipcRenderer.invoke('screen:capture'),
  },
  
  // ========== SELF-MODIFICATION ==========
  self: {
    getSources: () => ipcRenderer.invoke('self:getSources'),
    modifySource: (filename, content) => ipcRenderer.invoke('self:modifySource', filename, content),
    reload: () => ipcRenderer.invoke('self:reload'),
  },
  
  // ========== PROJECT GENERATION ==========
  generate: {
    project: (name, files) => ipcRenderer.invoke('generate:project', name, files),
  },
  
  // ========== SHELL OPERATIONS ==========
  shell: {
    openPath: (path) => ipcRenderer.invoke('shell:openPath', path),
    openURL: (url) => ipcRenderer.invoke('shell:openURL', url),
  },
  
  // ========== DIALOGS ==========
  dialog: {
    save: (options) => ipcRenderer.invoke('dialog:save', options),
    open: (options) => ipcRenderer.invoke('dialog:open', options),
  },
  
  // ========== CLIPBOARD ==========
  clipboard: {
    read: () => ipcRenderer.invoke('clipboard:read'),
    write: (text) => ipcRenderer.invoke('clipboard:write', text),
  },
  
  // ========== WINDOW CONTROLS ==========
  window: {
    minimize: () => ipcRenderer.invoke('window:minimize'),
    maximize: () => ipcRenderer.invoke('window:maximize'),
    close: () => ipcRenderer.invoke('window:close'),
  },
  
  // ========== GITHUB INTEGRATION ==========
  github: {
    getRepo: (repoUrl) => ipcRenderer.invoke('github:getRepo', repoUrl),
    getReadme: (owner, repo) => ipcRenderer.invoke('github:getReadme', owner, repo),
    getTree: (owner, repo, branch) => ipcRenderer.invoke('github:getTree', owner, repo, branch),
    getFile: (owner, repo, filePath, branch) => ipcRenderer.invoke('github:getFile', owner, repo, filePath, branch),
    getAllFiles: (owner, repo, branch, maxFiles) => ipcRenderer.invoke('github:getAllFiles', owner, repo, branch, maxFiles),
    clone: (repoUrl, targetName, branch) => ipcRenderer.invoke('github:clone', repoUrl, targetName, branch),
    listRepos: (token, username) => ipcRenderer.invoke('github:listRepos', token, username),
  }
});
