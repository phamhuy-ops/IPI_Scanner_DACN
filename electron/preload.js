const { contextBridge, ipcRenderer, webUtils } = require('electron');

contextBridge.exposeInMainWorld('owaspWorkbench', {
  controlWindow: (action) => ipcRenderer.invoke('window:control', action),
  scanIpiDoc: (filePaths, scanProfile) => ipcRenderer.invoke('ipi:scanDoc', { filePaths, scanProfile }),
  scanIpiDocFolder: (folderPath, scanProfile) => ipcRenderer.invoke('ipi:scanDocFolder', { folderPath, scanProfile }),
  pickFolder: () => ipcRenderer.invoke('dialog:pickFolder'),
  getPathForFile: (file) => webUtils.getPathForFile(file),
  pickFiles: () => ipcRenderer.invoke('dialog:pickFiles'),
  expandFolder: (folderPath) => ipcRenderer.invoke('ipi:expandFolder', folderPath),
  fileStamps: (paths) => ipcRenderer.invoke('ipi:fileStamps', paths),
  agentScan: (target) => ipcRenderer.invoke('ipi:agentScan', target),
  onAgentEvent: (callback) => {
    const channels = ['agent:files', 'agent:step', 'agent:file', 'agent:progress'];
    const listeners = channels.map((channel) => {
      const listener = (_event, data) => callback(channel, data);
      ipcRenderer.on(channel, listener);
      return [channel, listener];
    });
    return () => listeners.forEach(([channel, listener]) => ipcRenderer.removeListener(channel, listener));
  },
  docPreview: (filePath) => ipcRenderer.invoke('ipi:docPreview', filePath),
  stopScan: () => ipcRenderer.invoke('scan:stop'),
  checkOllama: () => ipcRenderer.invoke('ai:ollama:check'),
  pullModel: () => ipcRenderer.invoke('model:pull'),
  stopPull: () => ipcRenderer.invoke('model:stopPull'),
  onModelProgress: (callback) => {
    const listener = (_event, state) => callback(state);
    ipcRenderer.on('model:progress', listener);
    return () => ipcRenderer.removeListener('model:progress', listener);
  },
  aiFetch: (payload) => ipcRenderer.invoke('ai:fetch', payload),
  aiAbort: (requestId) => ipcRenderer.invoke('ai:abort', requestId),
  saveCleanFile: (payload) => ipcRenderer.invoke('file:saveClean', payload),
  saveReport: (payload) => ipcRenderer.invoke('report:save', payload),
  onScanProgress: (callback) => {
    const listener = (_event, message) => callback(message);
    ipcRenderer.on('scan:progress', listener);
    return listener;
  },
  offScanProgress: (listener) => {
    if (listener) ipcRenderer.removeListener('scan:progress', listener);
  },
});
