const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  getConfig: () => ipcRenderer.invoke('get-config'),
  saveConfig: (config) => ipcRenderer.invoke('save-config', config),
  testApi: () => ipcRenderer.invoke('test-api'),
  getRecommendation: (requirement, teachers, useEmbedding) => ipcRenderer.invoke('get-recommendation', requirement, teachers, useEmbedding),
  getTeachers: () => ipcRenderer.invoke('get-teachers'),
  saveTeachers: (teachers) => ipcRenderer.invoke('save-teachers', teachers),
});
