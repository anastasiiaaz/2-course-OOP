import { contextBridge, ipcRenderer } from 'electron';
import { VectorParams } from '../shared/types';

contextBridge.exposeInMainWorld('object2Api', {
  onVectorGenerated: (callback: (data: { params: VectorParams; vector: number[] }) => void) => {
    ipcRenderer.on('vector-generated', (_event, data) => callback(data));
  },
});
