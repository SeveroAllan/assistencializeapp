const { app, BrowserWindow, ipcMain, session, shell } = require('electron');
const { autoUpdater } = require('electron-updater');
const path = require('path');
const isDev = require('electron-is-dev');

// ===== AUTO-UPDATER CONFIGURATION =====
// Configurar o autoUpdater
autoUpdater.autoDownload = true; // Baixar automaticamente
autoUpdater.autoInstallOnAppQuit = true; // Instalar ao fechar o app

// Desabilitar auto-updater em desenvolvimento
if (isDev) {
  autoUpdater.updateConfigPath = path.join(__dirname, 'dev-app-update.yml');
}

// Log de eventos do autoUpdater
autoUpdater.logger = require('electron-log');
autoUpdater.logger.transports.file.level = 'info';

// Eventos do AutoUpdater
autoUpdater.on('checking-for-update', () => {
  console.log('Verificando atualizações...');
  if (mainWindow) {
    mainWindow.webContents.send('update-status', {
      status: 'checking',
      message: 'Verificando atualizações...'
    });
  }
});

autoUpdater.on('update-available', (info) => {
  console.log('Atualização disponível:', info.version);
  if (mainWindow) {
    mainWindow.webContents.send('update-status', {
      status: 'available',
      message: `Nova versão ${info.version} disponível!`,
      version: info.version
    });
  }
});

autoUpdater.on('update-not-available', (info) => {
  console.log('Nenhuma atualização disponível');
  if (mainWindow) {
    mainWindow.webContents.send('update-status', {
      status: 'not-available',
      message: 'Você está usando a versão mais recente.'
    });
  }
});

autoUpdater.on('error', (err) => {
  console.error('Erro no auto-updater:', err);
  if (mainWindow) {
    mainWindow.webContents.send('update-status', {
      status: 'error',
      message: 'Erro ao verificar atualizações.',
      error: err.message
    });
  }
});

autoUpdater.on('download-progress', (progressObj) => {
  const message = `Baixando: ${Math.round(progressObj.percent)}%`;
  console.log(message);
  if (mainWindow) {
    mainWindow.webContents.send('update-status', {
      status: 'downloading',
      message,
      progress: progressObj.percent,
      bytesPerSecond: progressObj.bytesPerSecond,
      transferred: progressObj.transferred,
      total: progressObj.total
    });
  }
});

autoUpdater.on('update-downloaded', (info) => {
  console.log('Atualização baixada:', info.version);
  if (mainWindow) {
    mainWindow.webContents.send('update-status', {
      status: 'downloaded',
      message: `Versão ${info.version} baixada. Será instalada ao reiniciar.`,
      version: info.version
    });
  }
});

let mainWindow;

// Register Custom Protocol
if (process.defaultApp) {
  if (process.argv.length >= 2) {
    app.setAsDefaultProtocolClient('assistencialize', process.execPath, [path.resolve(process.argv[1])]);
  }
} else {
  app.setAsDefaultProtocolClient('assistencialize');
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 800,
    minHeight: 600,
    frame: false, // Remove native window frame
    titleBarStyle: 'hidden', // Required for Traffic Lights on macOS
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      webviewTag: true,
    },
  });

  mainWindow.loadURL(
    isDev
      ? 'http://localhost:3000'
      : `file://${path.join(__dirname, '../build/index.html')}`
  );

  // Remove the default menu
  mainWindow.setMenu(null);

  // Verificar atualizações quando a janela estiver pronta
  mainWindow.webContents.on('did-finish-load', () => {
    if (!isDev) {
      // Verificar atualizações apenas em produção
      setTimeout(() => {
        autoUpdater.checkForUpdates();
      }, 3000); // Aguardar 3 segundos após o carregamento
    }
  });

  // DevTools disabled
  // if (isDev) {
  //   mainWindow.webContents.openDevTools();
  // }
}

const gotTheLock = app.requestSingleInstanceLock();

if (!gotTheLock) {
  app.quit();
} else {
  app.on('second-instance', (event, commandLine, workingDirectory) => {
    // Someone tried to run a second instance, we should focus our window.
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.focus();

      // Handle Deep Link on Windows
      const deepLinkUrl = commandLine.find((arg) => arg.startsWith('assistencialize://'));
      if (deepLinkUrl) {
        mainWindow.webContents.send('deep-link', deepLinkUrl);
      }
    }
  });

  app.whenReady().then(() => {
    createWindow();
  });

  // Handle Deep Link on macOS
  app.on('open-url', (event, url) => {
    event.preventDefault();
    if (mainWindow) {
      mainWindow.webContents.send('deep-link', url);
    }
  });
}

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

// Handle external URL opening via IPC to avoid preload shell issues
ipcMain.handle('open-external-url', async (event, url) => {
  await shell.openExternal(url);
});

ipcMain.on('open-whatsapp', (event, { instanceName }) => {
  const whatsappSession = session.fromPartition(`persist:${instanceName}`);

  const whatsappWindow = new BrowserWindow({
    width: 1024,
    height: 768,
    webPreferences: {
      session: whatsappSession, // Just pass the session object directly if possible, or omit if partition is enough
      partition: `persist:${instanceName}` // Electron usually handles this via partition in webPreferences
    },
  });

  whatsappWindow.loadURL('https://web.whatsapp.com/', {
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
  });
});

// ===== AUTO-UPDATER IPC HANDLERS =====
// Verificar atualizações manualmente
ipcMain.handle('check-for-updates', async () => {
  if (!isDev) {
    try {
      const result = await autoUpdater.checkForUpdates();
      return { success: true, updateInfo: result };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }
  return { success: false, error: 'Updates disabled in development mode' };
});

// Baixar atualização manualmente
ipcMain.handle('download-update', async () => {
  if (!isDev) {
    try {
      await autoUpdater.downloadUpdate();
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }
  return { success: false, error: 'Updates disabled in development mode' };
});

// Instalar atualização e reiniciar
ipcMain.handle('install-update', () => {
  if (!isDev) {
    autoUpdater.quitAndInstall(false, true);
    return { success: true };
  }
  return { success: false, error: 'Updates disabled in development mode' };
});

// Obter versão atual
ipcMain.handle('get-app-version', () => {
  return app.getVersion();
});
