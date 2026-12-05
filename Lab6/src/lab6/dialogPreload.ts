import { contextBridge, ipcRenderer } from 'electron';
import { VectorParams } from '../shared/types';

contextBridge.exposeInMainWorld('dialogApi', {
  submit: (params: VectorParams) => ipcRenderer.send('dialog-submit', params),
  cancel: () => ipcRenderer.send('dialog-cancel'),
});
