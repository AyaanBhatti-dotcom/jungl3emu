const { app, BrowserWindow, ipcMain, dialog } = require('electron');
const path = require('path');
const fs = require('fs').promises;

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false
    },
    backgroundColor: '#1a1a2e',
    titleBarStyle: process.platform === 'darwin' ? 'hiddenInset' : 'default'
  });

  mainWindow.loadFile('index.html');
  
  // Open DevTools in development
  if (process.argv.includes('--dev')) {
    mainWindow.webContents.openDevTools();
  }
}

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

// Handle folder selection
ipcMain.handle('select-folder', async () => {
  const result = await dialog.showOpenDialog(mainWindow, {
    properties: ['openDirectory']
  });
  
  if (!result.canceled && result.filePaths.length > 0) {
    return result.filePaths[0];
  }
  return null;
});

// Scan folder for files
ipcMain.handle('scan-folder', async (event, folderPath) => {
  try {
    if (!folderPath) return [];
    
    const files = await fs.readdir(folderPath, { withFileTypes: true });
    const fileList = [];
    
    for (const file of files) {
      if (file.isFile()) {
        const filePath = path.join(folderPath, file.name);
        const stats = await fs.stat(filePath);
        fileList.push({
          name: file.name,
          path: filePath,
          size: stats.size,
          extension: path.extname(file.name).toLowerCase()
        });
      }
    }
    
    return fileList;
  } catch (error) {
    console.error('Error scanning folder:', error);
    return [];
  }
});

// Launch game with emulator
ipcMain.handle('launch-game', async (event, emulatorPath, gamePath) => {
  const { spawn } = require('child_process');
  const os = require('os');
  
  try {
    let child;
    
    if (os.platform() === 'win32') {
      // Windows: Use cmd.exe to properly handle paths with spaces
      const escapedEmulatorPath = `"${emulatorPath}"`;
      const escapedGamePath = `"${gamePath}"`;
      child = spawn('cmd.exe', ['/c', 'start', '', escapedEmulatorPath, escapedGamePath], {
        detached: true,
        stdio: 'ignore',
        shell: false
      });
    } else {
      // macOS/Linux: Direct spawn
      child = spawn(emulatorPath, [gamePath], {
        detached: true,
        stdio: 'ignore'
      });
    }
    
    child.unref();
    return { success: true };
  } catch (error) {
    console.error('Error launching game:', error);
    return { success: false, error: error.message };
  }
});

