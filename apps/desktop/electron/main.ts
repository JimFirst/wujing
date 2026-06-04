import { app, BrowserWindow, ipcMain } from 'electron';
import path from 'path';
import * as db from './services';

let mainWindow: BrowserWindow | null = null;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 1000,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js'),
    },
  });

  if (!app.isPackaged) {
    mainWindow.loadURL(`http://localhost:${process.env.VITE_DEV_PORT || 5300}`);
    mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

app.whenReady().then(async () => {
  await db.initDatabase();
  createWindow();

  // IPC handlers
  ipcMain.handle('db:getClasses', async () => {
    return db.getClasses();
  });

  ipcMain.handle('db:addClass', async (_, name, startDate, endDate) => {
    return db.addClass(name, startDate, endDate);
  });

  ipcMain.handle('db:updateClass', async (_, id, name, startDate, endDate) => {
    db.updateClass(id, name, startDate, endDate);
  });

  ipcMain.handle('db:deleteClass', async (_, id) => {
    db.deleteClass(id);
  });

  ipcMain.handle('db:getTutoringRecords', async (_, filters) => {
    return db.getTutoringRecords(filters);
  });

  ipcMain.handle('db:addTutoringRecords', async (_, classId, types, date, remark) => {
    db.addTutoringRecords(classId, types, date, remark);
  });

  ipcMain.handle('db:deleteTutoringRecord', async (_, id) => {
    db.deleteTutoringRecord(id);
  });

  ipcMain.handle('db:deleteTutoringRecordsByClassId', async (_, classId) => {
    db.deleteTutoringRecordsByClassId(classId);
  });

  ipcMain.handle('db:getSummary', async (_, filters) => {
    return db.getSummary(filters);
  });

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
