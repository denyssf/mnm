import { app, BrowserWindow, ipcMain } from 'electron';
import path from 'path';

function createWindow() {
  const mainWindow = new BrowserWindow({
    width: 800,
    height: 600,
    show: true, // Mantenha visível para depuração
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false,
    },
  });

  mainWindow.loadFile(path.join(__dirname, '../src/index.html'));
  mainWindow.webContents.openDevTools();
}

// Lógica para lidar com a impressão
ipcMain.handle('print-receipt', async (event, receiptHtml: string) => {
  const printWindow = new BrowserWindow({ show: false });
  printWindow.loadURL("data:text/html;charset=utf-8," + encodeURI(receiptHtml));

  printWindow.webContents.on('did-finish-load', () => {
    printWindow.webContents.print({ silent: false, printBackground: false }, (success, errorType) => {
      if (!success) console.log(`Erro ao imprimir: ${errorType}`);
      printWindow.close();
    });
  });
  return 'printing';
});

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});