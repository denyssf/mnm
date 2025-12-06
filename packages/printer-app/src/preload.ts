import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('electronAPI', {
  onSocketStatus: (callback: (status: string) => void) => 
    ipcRenderer.on('socket:status', (_event, value) => callback(value)),
  onPrintOrder: (callback: (order: any) => void) => 
    ipcRenderer.on('socket:print_order', (_event, value) => callback(value)),
});