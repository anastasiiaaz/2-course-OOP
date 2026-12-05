import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('lab6Api', {
  openDialog: () => ipcRenderer.send('open-dialog'),
  onStatusUpdate: (callback: (text: string) => void) => {
    ipcRenderer.on('status-update', (_event, text: string) => callback(text));
  },
});
