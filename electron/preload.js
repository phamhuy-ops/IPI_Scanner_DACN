const { contextBridge, ipcRenderer, webUtils } = require('electron');

contextBridge.exposeInMainWorld('owaspWorkbench', {
  controlWindow: (action) => ipcRenderer.invoke('window:control', action),
  scanIpiDoc: (filePaths, scanProfile) => ipcRenderer.invoke('ipi:scanDoc', { filePaths, scanProfile }),
  scanIpiDocFolder: (folderPath, scanProfile) => ipcRenderer.invoke('ipi:scanDocFolder', { folderPath, scanProfile }),
  pickFolder: () => ipcRenderer.invoke('dialog:pickFolder'),
  getPathForFile: (file) => webUtils.getPathForFile(file),
  pickFiles: () => ipcRenderer.invoke('dialog:pickFiles'),
  agentInvestigate: (filePath) => ipcRenderer.invoke('ipi:agentInvestigate', { filePath }),
  onAgentStep: (callback) => {
    const listener = (_event, step) => callback(step);
    ipcRenderer.on('agent:step', listener);
    return () => ipcRenderer.removeListener('agent:step', listener);
  },
  stopScan: () => ipcRenderer.invoke('scan:stop'),
  checkOllama: () => ipcRenderer.invoke('ai:ollama:check'),
  aiFetch: (payload) => ipcRenderer.invoke('ai:fetch', payload),
  saveCleanFile: (payload) => ipcRenderer.invoke('file:saveClean', payload),
  onScanProgress: (callback) => {
    const listener = (_event, message) => callback(message);
    ipcRenderer.on('scan:progress', listener);
    return listener;
  },
  offScanProgress: (listener) => {
    if (listener) ipcRenderer.removeListener('scan:progress', listener);
  },
});
