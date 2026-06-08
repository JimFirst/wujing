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

  // Student handlers
  ipcMain.handle('db:getStudents', async (_, classId) => {
    return db.getStudents(classId);
  });

  ipcMain.handle('db:addStudent', async (_, name, classId) => {
    return db.addStudent(name, classId);
  });

  ipcMain.handle('db:addStudents', async (_, students) => {
    return db.addStudents(students);
  });

  ipcMain.handle('db:updateStudent', async (_, id, name) => {
    db.updateStudent(id, name);
  });

  ipcMain.handle('db:deleteStudent', async (_, id) => {
    db.deleteStudent(id);
  });

  ipcMain.handle('db:getStudentByName', async (_, name, classId) => {
    return db.getStudentByName(name, classId);
  });

  ipcMain.handle('db:clearAllStudents', async () => {
    db.clearAllStudents();
  });

  // Exam handlers
  ipcMain.handle('db:getExams', async (_, classId) => {
    return db.getExams(classId);
  });

  ipcMain.handle(
    'db:addExam',
    async (_, name, classId, date, aThreshold, bThreshold, cThreshold) => {
      return db.addExam(name, classId, date, aThreshold, bThreshold, cThreshold);
    }
  );

  ipcMain.handle('db:updateExam', async (_, id, name, date, aThreshold, bThreshold, cThreshold) => {
    db.updateExam(id, name, date, aThreshold, bThreshold, cThreshold);
  });

  ipcMain.handle('db:deleteExam', async (_, id) => {
    db.deleteExam(id);
  });

  ipcMain.handle('db:getExamById', async (_, id) => {
    return db.getExamById(id);
  });

  // Score handlers
  ipcMain.handle('db:addScores', async (_, scores) => {
    return db.addScores(scores);
  });

  ipcMain.handle('db:updateScore', async (_, id, score, examId) => {
    db.updateScore(id, score, examId);
  });

  ipcMain.handle('db:deleteScore', async (_, id) => {
    db.deleteScore(id);
  });

  ipcMain.handle('db:getScoresByExam', async (_, examId) => {
    return db.getScoresByExam(examId);
  });

  ipcMain.handle('db:getScoresByStudent', async (_, studentId) => {
    return db.getScoresByStudent(studentId);
  });

  ipcMain.handle('db:getGradeStats', async (_, examId) => {
    return db.getGradeStats(examId);
  });

  ipcMain.handle('db:getPreviousExamStats', async (_, classId, currentExamId) => {
    return db.getPreviousExamStats(classId, currentExamId);
  });

  ipcMain.handle('db:getAllScoresByClass', async (_, classId) => {
    return db.getAllScoresByClass(classId);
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
