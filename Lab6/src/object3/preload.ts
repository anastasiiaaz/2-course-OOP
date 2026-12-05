import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('object3Api', {
  onDrawVector: (callback: (vector: number[]) => void) => {
    ipcRenderer.on('draw-vector', (_event, vector: number[]) => callback(vector));
  },
});
