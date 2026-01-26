// Importar módulos do Electron de forma mais robusta
const electron = require('electron');
const { app, BrowserWindow, ipcMain, session, shell } = electron;
const path = require('path');
const url = require('url');

// Detecção de ambiente de desenvolvimento
const isDev = process.env.NODE_ENV !== 'production';

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 800,
    minHeight: 600,
    frame: false,
    titleBarStyle: 'hidden',
    icon: path.join(__dirname, 'logo.ico'),
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      webviewTag: true,
    },
  });

  // Carregar a URL correta dependendo do ambiente
  if (isDev) {
    mainWindow.loadURL('http://localhost:3000');
  } else {
    const indexPath = path.join(__dirname, 'index.html');
    const fileUrl = url.format({
      pathname: indexPath,
      protocol: 'file:',
      slashes: true
    });
    mainWindow.loadURL(fileUrl);
  }

  mainWindow.setMenu(null);

  // DevTools apenas em desenvolvimento
  if (isDev) {
    mainWindow.webContents.openDevTools();
  }

  // Log de erros
  mainWindow.webContents.on('did-fail-load', (event, errorCode, errorDescription) => {
    console.error('[Electron] Failed to load:', errorCode, errorDescription);
  });
}

// Aguardar o app estar pronto antes de criar a janela
app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

// IPC listeners for Custom Window Controls
ipcMain.on('window-minimize', (event) => {
  const win = BrowserWindow.fromWebContents(event.sender);
  if (win) win.minimize();
});

ipcMain.on('window-maximize', (event) => {
  const win = BrowserWindow.fromWebContents(event.sender);
  if (win) {
    if (win.isMaximized()) {
      win.unmaximize();
    } else {
      win.maximize();
    }
  }
});

ipcMain.on('window-close', (event) => {
  const win = BrowserWindow.fromWebContents(event.sender);
  if (win) win.close();
});

ipcMain.on('open-downloads', async () => {
  const downloadsPath = app.getPath('downloads');
  await shell.openPath(downloadsPath);
});

ipcMain.handle('open-external-url', async (event, url) => {
  await shell.openExternal(url);
});

ipcMain.handle('get-app-version', () => {
  return app.getVersion();
});

// Global Download Tracking
app.on('web-contents-created', (event, contents) => {
  contents.session.on('will-download', (event, item, webContents) => {
    const downloadId = Date.now() + Math.random().toString();
    const fileName = item.getFilename();

    if (mainWindow) {
      mainWindow.webContents.send('download-started', {
        id: downloadId,
        fileName: fileName,
        totalBytes: item.getTotalBytes()
      });
    }

    item.on('updated', (event, state) => {
      if (state === 'progressing' && !item.isPaused()) {
        if (mainWindow) {
          mainWindow.webContents.send('download-progress', {
            id: downloadId,
            receivedBytes: item.getReceivedBytes(),
            totalBytes: item.getTotalBytes(),
            state: 'progressing'
          });
        }
      }
    });

    item.on('done', (event, state) => {
      if (mainWindow) {
        mainWindow.webContents.send('download-done', {
          id: downloadId,
          state: state,
          path: item.getSavePath()
        });
      }
    });
  });
});
